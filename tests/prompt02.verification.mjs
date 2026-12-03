/**
 * NAVIS EIMS V3 — PROMPT 02 FRONTEND AUTHORIZATION & NAVIGATION TEST SUITE
 *
 * SCOPE NOTICE:
 * This suite verifies FRONTEND navigation configuration, UI route guards,
 * command-search filtering, and domain-service action guards only.
 * It does NOT verify PostgreSQL / Supabase Row-Level Security (RLS) policies,
 * which are tested against an isolated database in Prompt 03.
 */

import fs from 'node:fs';
import assert from 'node:assert/strict';
import {
  PAGE_REGISTRY,
  ROLE_PERMISSION_MATRIX,
  getPageByKey,
} from '../src/navigation/NavigationRegistry.js';
import {
  validateNavigationConfig,
  filterNavigationItems,
  collectAuthorizedPages,
  canRoleAccessTab,
} from '../src/navigation/NavigationPermissionFilter.js';
import {
  isDemoRoleSwitchAllowed,
  getSubjectLoadAuthority,
  guardedRecommendSubjectLoad,
  guardedConfirmSubjectLoad,
  getLegacyMigrationMode,
  getStudentPortalProjection,
} from '../src/services/portalDomainService.js';
import { SYSTEM_ROLES, STAFF_ROLES } from '../src/data/examMockData.js';

const EXPECTED_BASELINE_ROLES = [
  'registrar',
  'evaluator',
  'accounting_officer',
  'cashier',
  'student',
  'applicant',
  'guidance',
  'faculty',
  'executive_vp',
];

const navConfig = JSON.parse(fs.readFileSync('./navigation-config.json', 'utf8'));
const v3PortalSpec = JSON.parse(
  fs.readFileSync('./NAVIS_V3_Screen_Architecture/02-portal-navigation.json', 'utf8')
);

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`  PASS: ${name}`);
}

console.log('=== NAVIS V3 Prompt 02 Frontend Verification Suite ===');

// 1. Nine baseline roles active & Cadet renamed to Student (classification preserved)
test('D-01: Exactly 9 approved baseline roles configured (no general cadet RBAC role)', () => {
  const configRoles = Object.keys(navConfig.roles).sort();
  const matrixRoles = Object.keys(ROLE_PERMISSION_MATRIX).sort();
  const systemRoleIds = SYSTEM_ROLES.map((r) => r.id).sort();
  const expected = [...EXPECTED_BASELINE_ROLES].sort();

  assert.deepEqual(configRoles, expected, 'navigation-config.json roles mismatch');
  assert.deepEqual(matrixRoles, expected, 'ROLE_PERMISSION_MATRIX roles mismatch');
  assert.deepEqual(systemRoleIds, expected, 'SYSTEM_ROLES mismatch');
  assert.equal('cadet' in navConfig.roles, false, 'Legacy cadet role key must not exist');
  assert.equal('CADET' in STAFF_ROLES, false, 'Legacy STAFF_ROLES.CADET must be renamed to STUDENT');

  const studentRole = SYSTEM_ROLES.find((r) => r.id === 'student');
  assert.equal(studentRole.user.classification, 'Maritime Cadet', 'Maritime Cadet must be retained as classification');
});

// 2. Nine-role navigation coverage, limits, zero duplicates, zero unauthorized, zero missing
test('All 9 roles pass schema validation, <=7 items/level (including Back), 0 duplicates, 0 unauthorized, 0 missing', () => {
  for (const role of EXPECTED_BASELINE_ROLES) {
    const cfg = navConfig.roles[role];
    const validation = validateNavigationConfig(cfg);
    assert.equal(validation.valid, true, `${role} errors: ${validation.errors.join('; ')}`);
    assert.equal(validation.warnings.length, 0, `${role} warnings: ${validation.warnings.join('; ')}`);

    const maxVisible = cfg.navigation_settings?.max_visible_items || 7;
    const rootItems = filterNavigationItems(cfg.items, role, maxVisible, 1);
    assert.ok(rootItems.length <= maxVisible, `${role} root count ${rootItems.length} > ${maxVisible}`);

    for (const item of rootItems) {
      if (item.type === 'group') {
        assert.ok(
          item.children.length + 1 <= maxVisible,
          `${role}/${item.id} visible submenu count ${item.children.length + 1} > ${maxVisible}`
        );
      }
    }

    const pages = collectAuthorizedPages(rootItems);
    const seenKeys = new Set();
    for (const p of pages) {
      assert.equal(seenKeys.has(p.page_key), false, `${role} duplicate page ${p.page_key}`);
      seenKeys.add(p.page_key);
      assert.equal(canRoleAccessTab(role, p.tab_id), true, `${role} unauthorized page ${p.page_key}`);
    }

    const perms = new Set(ROLE_PERMISSION_MATRIX[role]);
    for (const [pk, meta] of Object.entries(PAGE_REGISTRY)) {
      if (pk === 'system.settings') continue; // TopBar utility
      if (perms.has(meta.screen_permission)) {
        assert.equal(seenKeys.has(pk), true, `${role} missing authorized page ${pk}`);
      }
    }
  }
});

// 3. Exact 1:1 structural match with 02-portal-navigation.json
test('Student and Applicant navigation trees match NAVIS_V3_Screen_Architecture/02-portal-navigation.json', () => {
  const verifyTreeMatchesSpec = (roleKey, specObj) => {
    const rootItems = filterNavigationItems(navConfig.roles[roleKey].items, roleKey, 7, 1);
    const actualRoots = rootItems.map((i) => i.label);
    const expectedRoots = Object.keys(specObj);
    assert.deepEqual(actualRoots, expectedRoots, `${roleKey} root labels mismatch`);

    for (const item of rootItems) {
      const expectedChildren = specObj[item.label];
      if (expectedChildren.length === 0) {
        assert.equal(item.type, 'page', `${roleKey}/${item.label} should be a direct page`);
      } else {
        assert.equal(item.type, 'group', `${roleKey}/${item.label} should be a group`);
        assert.deepEqual(
          item.children.map((c) => c.label),
          expectedChildren,
          `${roleKey}/${item.label} children mismatch`
        );
      }
    }
  };

  verifyTreeMatchesSpec('student', v3PortalSpec.Student);
  verifyTreeMatchesSpec('applicant', v3PortalSpec.Applicant);
});

// 4. Static Back rejection & empty-group pruning
test('Static Back items are rejected and empty groups are pruned', () => {
  const bad = validateNavigationConfig({
    role_key: 'test',
    navigation_settings: { max_visible_items: 7, recommended_max_depth: 3 },
    items: [{ id: 'bad_back', label: 'Back', icon_key: 'arrow-left', type: 'back', order: 1, enabled: true }],
  });
  assert.equal(bad.valid, false, 'Static Back item must be rejected');

  const pruned = filterNavigationItems(
    [
      {
        id: 'empty_grp',
        label: 'Empty',
        icon_key: 'layers',
        type: 'group',
        order: 1,
        enabled: true,
        children: [
          {
            id: 'unauth',
            label: 'Staff Only',
            icon_key: 'layers',
            type: 'page',
            page_key: 'cashier.pos',
            required_permissions: ['screen:cashier_pos:view'],
            order: 1,
            enabled: true,
          },
        ],
      },
    ],
    'student',
    7,
    1
  );
  assert.equal(pruned.length, 0, 'Empty unauthorized group must be pruned');
});

// 5. Strict Student & Applicant portal isolation
test('Student and Applicant portal isolation: 0 staff page keys and cross-portal access denied', () => {
  const staffPages = Object.values(PAGE_REGISTRY).filter((p) => p.audience === 'staff');
  const studentPages = Object.values(PAGE_REGISTRY).filter((p) => p.audience === 'student');
  const applicantPages = Object.values(PAGE_REGISTRY).filter((p) => p.audience === 'applicant');

  for (const portalRole of ['student', 'applicant']) {
    const rootItems = filterNavigationItems(navConfig.roles[portalRole].items, portalRole, 7, 1);
    const reachable = collectAuthorizedPages(rootItems);
    for (const p of reachable) {
      assert.equal(
        getPageByKey(p.page_key)?.audience,
        portalRole,
        `${portalRole} tree contains non-${portalRole} page: ${p.page_key}`
      );
    }
    for (const staffPage of staffPages) {
      assert.equal(
        canRoleAccessTab(portalRole, staffPage.tab_id),
        false,
        `${portalRole} must NOT access staff tab ${staffPage.tab_id}`
      );
    }
  }

  for (const ap of applicantPages) {
    assert.equal(canRoleAccessTab('student', ap.tab_id), false, `student must NOT access ${ap.tab_id}`);
  }
  for (const sp of studentPages) {
    assert.equal(canRoleAccessTab('applicant', sp.tab_id), false, `applicant must NOT access ${sp.tab_id}`);
  }
});

// 6. Prohibited subject modification & Evaluator-vs-Registrar authority split
test('Subject modification guards: Portal=none, Evaluator=recommend only, Registrar=confirm', () => {
  assert.equal(getSubjectLoadAuthority('student'), 'none');
  assert.equal(getSubjectLoadAuthority('applicant'), 'none');
  assert.equal(getSubjectLoadAuthority('evaluator'), 'recommend');
  assert.equal(getSubjectLoadAuthority('registrar'), 'confirm');

  assert.throws(
    () => guardedRecommendSubjectLoad('student', { subjects: [] }),
    /Authorization denied/,
    'Student must not recommend subjects'
  );
  assert.throws(
    () => guardedRecommendSubjectLoad('applicant', { subjects: [] }),
    /Authorization denied/,
    'Applicant must not recommend subjects'
  );
  assert.throws(
    () => guardedConfirmSubjectLoad('student', 'rec-2024-0891'),
    /Authorization denied/,
    'Student must not confirm subjects'
  );
  assert.throws(
    () => guardedConfirmSubjectLoad('applicant', 'rec-2024-0891'),
    /Authorization denied/,
    'Applicant must not confirm subjects'
  );
  assert.throws(
    () => guardedConfirmSubjectLoad('evaluator', 'rec-2024-0891'),
    /Authorization denied/,
    'Evaluator must not confirm subjects directly'
  );

  const rec = guardedRecommendSubjectLoad('evaluator', {
    studentNumber: 'SCMBT-2024-0891',
    totalUnits: 7.0,
    subjects: [{ code: 'NAV 102', title: 'Terrestrial Navigation 2', sectionCode: '1-Alpha', units: 4.0 }],
  });
  assert.equal(rec.status, 'recommended');

  const confirmed = guardedConfirmSubjectLoad('registrar', rec.id, 'Atty. F. Morales');
  assert.equal(confirmed.status, 'confirmed');
});

// 7. Owner Decision D-07: Legacy Migration permissions
test('D-07 Legacy Migration: Guidance=operate, Executive VP=approve, Registrar=status_readonly, Portal=denied', () => {
  assert.equal(getLegacyMigrationMode('guidance'), 'operate');
  assert.equal(getLegacyMigrationMode('executive_vp'), 'approve');
  assert.equal(getLegacyMigrationMode('registrar'), 'status_readonly');
  assert.equal(getLegacyMigrationMode('student'), 'denied');
  assert.equal(getLegacyMigrationMode('applicant'), 'denied');
  assert.equal(getLegacyMigrationMode('cashier'), 'denied');
});

// 8. Production role-switch lock (Conflict C-03)
test('Production role-switch restriction: disabled in production builds by default', () => {
  assert.equal(isDemoRoleSwitchAllowed({ DEV: false, PROD: true }), false);
  assert.equal(isDemoRoleSwitchAllowed({ DEV: false, PROD: true, VITE_ALLOW_DEMO_ROLE_SWITCH: 'true' }), false);
  assert.equal(isDemoRoleSwitchAllowed({ DEV: true, VITE_ALLOW_DEMO_ROLE_SWITCH: 'false' }), false);
  assert.equal(isDemoRoleSwitchAllowed({ DEV: true }), true);
});

// 9. Command Search permission filtering
test('Command Search filters out all unauthorized staff pages for Student and Applicant', () => {
  const forbiddenQueries = ['cashier', 'tuition setup', 'exam bank', 'receipt series', 'legacy', 'settings'];
  for (const portalRole of ['student', 'applicant']) {
    const rootItems = filterNavigationItems(navConfig.roles[portalRole].items, portalRole, 7, 1);
    const searchable = collectAuthorizedPages(rootItems);
    for (const q of forbiddenQueries) {
      const matches = searchable.filter((entry) => {
        const meta = entry.page_meta || {};
        const haystack = `${entry.label} ${meta.title || ''} ${meta.keywords || ''}`.toLowerCase();
        return haystack.includes(q);
      });
      for (const m of matches) {
        assert.equal(
          m.page_meta.audience,
          portalRole,
          `Command search leaked non-${portalRole} page "${m.page_key}" on query "${q}"`
        );
      }
    }
    assert.equal(canRoleAccessTab(portalRole, 'settings'), false, `${portalRole} must not search/open system settings`);
  }
});

// 10. Published-only grade projection
test('Student portal projection excludes unpublished draft grades', () => {
  const proj = getStudentPortalProjection();
  const hasDraft = proj.publishedGradesFlat.some((g) => g.published !== true || g.gradeStatus === 'Draft');
  assert.equal(hasDraft, false, 'Student projection must never expose unpublished draft grades');
  assert.equal(proj.student.studentTrackClassification, 'Maritime Cadet');
});

console.log(`=== ALL ${passed} FRONTEND VERIFICATION TESTS PASSED (0 failures) ===`);
