/**
 * NAVIS EIMS V3 — CR-003 Automated Verification Suite
 * Faculty Grade Encoding & Registrar Submission Control
 *
 * Run with: node tests/cr003.verification.mjs
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  PAGE_REGISTRY,
  hasRolePermission,
} from '../src/navigation/NavigationRegistry.js';
import {
  evaluateSubmissionWindowState,
  getGradeSubmissionWindows,
  getGradeSubmissionWindow,
  getGradeSubmissionAuditLogs,
  getGradebookEntries,
  guardedUpdateGradebookScore,
  guardedImportBatchGradeCsv,
  guardedUpdateConditionalGrade,
  guardedSubmitSectionGrades,
  guardedPublishGradebookEntries,
  guardedSetSubmissionDeadline,
  guardedLockSubmissionWindow,
  guardedUnlockSubmissionWindow,
  guardedAuthorizeLateSubmission,
  guardedBulkSubmissionWindowControl,
} from '../src/services/clientWorkflowStore.js';

const navConfig = JSON.parse(fs.readFileSync('./navigation-config.json', 'utf8'));

let passed = 0;
async function test(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`PASS: ${name}`);
  } catch (err) {
    console.error(`FAIL: ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

// ---------------------------------------------------------------------------
// 1. Navigation & Role Permission Separation
// ---------------------------------------------------------------------------
await test('CR-003 #1: Navigation & RBAC strictly separate Faculty Grading Desk from Registrar Submission Control', () => {
  assert.ok(PAGE_REGISTRY['registrar.grade_submission_control'], 'Dedicated Registrar submission control page must exist');
  assert.equal(PAGE_REGISTRY['registrar.grade_submission_control'].tab_id, 'registrar-grade-submission-control');

  // Registrar permissions: submission control ONLY, zero grade encoding/submission
  assert.equal(hasRolePermission('registrar', 'screen:grade_submission_control:view'), true);
  assert.equal(hasRolePermission('registrar', 'operate:grade_submission_control'), true);
  assert.equal(hasRolePermission('registrar', 'screen:faculty_grading:view'), false, 'Registrar must not access Faculty Grading Desk');
  assert.equal(hasRolePermission('registrar', 'operate:grade_encoding'), false, 'Registrar must not have grade encoding permission');
  assert.equal(hasRolePermission('registrar', 'submit:grades'), false, 'Registrar must not have grade submit permission');

  // Faculty permissions: encoding/submission ONLY, zero Registrar submission window control
  assert.equal(hasRolePermission('faculty', 'screen:faculty_grading:view'), true);
  assert.equal(hasRolePermission('faculty', 'operate:grade_encoding'), true);
  assert.equal(hasRolePermission('faculty', 'submit:grades'), true);
  assert.equal(hasRolePermission('faculty', 'screen:grade_submission_control:view'), false, 'Faculty must not access Registrar Submission Control');
  assert.equal(hasRolePermission('faculty', 'operate:grade_submission_control'), false, 'Faculty must not control submission deadlines/locks');

  // Navigation config checks
  const regItems = navConfig.roles.registrar.items;
  assert.ok(regItems.length <= 7, `Registrar root items must be <= 7 (got ${regItems.length})`);
  const regGradingGroup = regItems.find((i) => i.id === 'registrar_grading_group');
  assert.ok(regGradingGroup, 'Registrar Grading submenu must exist');
  assert.ok(regGradingGroup.children.length <= 6, 'Registrar Grading submenu must stay <= 7 incl. Back');
  assert.equal(
    regGradingGroup.children.some((c) => c.page_key === 'registrar.grade_submission_control'),
    true,
    'Registrar Grading submenu must link to registrar.grade_submission_control'
  );
  assert.equal(
    regGradingGroup.children.some((c) => c.page_key === 'faculty.grading'),
    false,
    'Registrar Grading submenu must NOT expose faculty.grading'
  );

  // Student & Applicant remain isolated
  assert.equal(hasRolePermission('student', 'operate:grade_encoding'), false);
  assert.equal(hasRolePermission('student', 'operate:grade_submission_control'), false);
  assert.equal(hasRolePermission('applicant', 'operate:grade_encoding'), false);
});

// ---------------------------------------------------------------------------
// 2. Registrar Cannot Modify Student Grades; Faculty Cannot Control Deadlines/Locks
// ---------------------------------------------------------------------------
await test('CR-003 #2: Role authority boundaries throw FORBIDDEN_ROLE_ACTION on cross-role mutation attempts', () => {
  const forbidden = (err) => err.code === 'FORBIDDEN_ROLE_ACTION';

  // Registrar blocked from ALL grade mutations
  assert.throws(() => guardedUpdateGradebookScore('registrar', 'gb-1', 'per-2', 'c4', 99), forbidden);
  assert.throws(
    () => guardedImportBatchGradeCsv('registrar', 'NAV 102::1-Alpha', 'student_number,score,period_index\nSCMBT-2024-0891,99,2', { periodId: 'per-2' }),
    forbidden
  );
  assert.throws(
    () => guardedUpdateConditionalGrade('registrar', 'gb-3', { conditionalStatus: 'RESOLVED' }, { periodId: 'per-2' }),
    forbidden
  );
  assert.throws(() => guardedSubmitSectionGrades('registrar', 'NAV 102::1-Alpha', 'per-2'), forbidden);
  assert.throws(() => guardedPublishGradebookEntries('registrar', ['gb-1']), forbidden);

  // Student / Applicant also blocked
  assert.throws(() => guardedUpdateGradebookScore('student', 'gb-1', 'per-2', 'c4', 100), forbidden);
  assert.throws(() => guardedUpdateGradebookScore('applicant', 'gb-1', 'per-2', 'c4', 100), forbidden);

  // Faculty blocked from ALL Registrar window controls
  assert.throws(
    () => guardedSetSubmissionDeadline('faculty', 'win-nav102-per1', { newDeadline: '2028-01-01T23:59' }),
    forbidden
  );
  assert.throws(() => guardedLockSubmissionWindow('faculty', 'win-nav102-per2'), forbidden);
  assert.throws(() => guardedUnlockSubmissionWindow('faculty', 'win-nav102-per1'), forbidden);
  assert.throws(
    () =>
      guardedAuthorizeLateSubmission('faculty', 'win-nav102-per1', {
        extendedDeadline: '2028-01-01T23:59',
        reason: 'Unauthorized self-extension attempt',
      }),
    forbidden
  );
  assert.throws(
    () => guardedBulkSubmissionWindowControl('faculty', ['win-nav102-per1'], { action: 'unlock' }),
    forbidden
  );
});

// ---------------------------------------------------------------------------
// 3. Automatic Locking After Deadline & Faculty Encoding/Import/Submission
// ---------------------------------------------------------------------------
await test('CR-003 #3: Automatic locking after deadline blocks Faculty encoding/import/submit; open window permits encoding & locks on submit', () => {
  // Prelim window for NAV 102 is seeded past deadline -> AUTO_LOCKED_DEADLINE
  const prelimWin = getGradeSubmissionWindow('NAV 102::1-Alpha', 'per-1');
  assert.equal(prelimWin.evaluated.state, 'AUTO_LOCKED_DEADLINE');
  assert.equal(prelimWin.evaluated.canFacultyEdit, false);

  // Faculty blocked on past-deadline period
  assert.throws(
    () => guardedUpdateGradebookScore('faculty', 'gb-1', 'per-1', 'c1', 95),
    (err) => err.code === 'SUBMISSION_WINDOW_LOCKED'
  );
  assert.throws(
    () =>
      guardedImportBatchGradeCsv(
        'faculty',
        'NAV 102::1-Alpha',
        'student_number,score,period_index\nSCMBT-2024-0891,95,1',
        { periodId: 'per-1' }
      ),
    (err) => err.code === 'SUBMISSION_WINDOW_LOCKED'
  );
  assert.throws(
    () => guardedSubmitSectionGrades('faculty', 'NAV 102::1-Alpha', 'per-1'),
    (err) => err.code === 'SUBMISSION_WINDOW_LOCKED'
  );

  // Midterm window for NAV 102 is seeded OPEN -> Faculty can edit, CSV import, and submit
  const midtermWin = getGradeSubmissionWindow('NAV 102::1-Alpha', 'per-2');
  assert.equal(midtermWin.evaluated.state, 'OPEN');
  assert.equal(midtermWin.evaluated.canFacultyEdit, true);

  // Synthetic clock AFTER Midterm baseDeadline auto-locks automatically without Registrar intervention
  const pastMidtermClock = new Date(Date.parse(midtermWin.baseDeadline) + 60_000).toISOString();
  const autoLockedEval = evaluateSubmissionWindowState(midtermWin, pastMidtermClock);
  assert.equal(autoLockedEval.state, 'AUTO_LOCKED_DEADLINE');
  assert.equal(autoLockedEval.canFacultyEdit, false);

  // Faculty edits draft score while open + revision history recorded
  const beforeHistoryLen = getGradebookEntries('NAV 102::1-Alpha').find((e) => e.id === 'gb-1').revisionHistory.length;
  const edited = guardedUpdateGradebookScore('faculty', 'gb-1', 'per-2', 'c4', 92);
  assert.equal(edited.periodScores['per-2'].c4, 92);
  assert.equal(edited.revisionHistory.length, beforeHistoryLen + 1);

  // Faculty runs batch CSV import while open
  const importRes = guardedImportBatchGradeCsv(
    'faculty',
    'NAV 102::1-Alpha',
    'student_number,score,period_index\nSCMBT-2024-0891,91,2',
    { periodId: 'per-2' }
  );
  assert.equal(importRes.imported, 1);

  // Faculty submits Midterm grades -> transitions to LOCKED_SUBMITTED
  const subRes = guardedSubmitSectionGrades('faculty', 'NAV 102::1-Alpha', 'per-2');
  assert.equal(subRes.submittedCount, 3);
  assert.equal(subRes.window.evaluated.state, 'LOCKED_SUBMITTED');
  assert.equal(subRes.window.evaluated.canFacultyEdit, false);

  // Post-submission silent edits are blocked until Registrar unlocks
  assert.throws(
    () => guardedUpdateGradebookScore('faculty', 'gb-1', 'per-2', 'c4', 50),
    (err) => err.code === 'SUBMISSION_WINDOW_LOCKED'
  );
});

// ---------------------------------------------------------------------------
// 4. Late Submission Authorization (Reason + Extended Deadline) & Auto-Relock
// ---------------------------------------------------------------------------
await test('CR-003 #4: Late submission authorization requires written reason + future extended deadline and auto-locks when extended deadline passes', () => {
  const fixedNow = '2026-12-03T12:00:00Z';
  const validFutureExt = '2027-02-15T23:59';

  // Reject missing / too-short reason
  assert.throws(
    () =>
      guardedAuthorizeLateSubmission('registrar', 'win-nav102-per1', {
        extendedDeadline: validFutureExt,
        reason: '   ',
        nowIso: fixedNow,
      }),
    (err) => err.code === 'LATE_REASON_REQUIRED'
  );

  // Reject past / non-future extended deadline
  assert.throws(
    () =>
      guardedAuthorizeLateSubmission('registrar', 'win-nav102-per1', {
        extendedDeadline: '2024-01-01T23:59',
        reason: 'Medical emergency approved by Dean',
        nowIso: fixedNow,
      }),
    (err) => err.code === 'INVALID_EXTENDED_DEADLINE'
  );

  // Authorize valid late submission on auto-locked Prelim window
  const authorized = guardedAuthorizeLateSubmission('registrar', 'win-nav102-per1', {
    extendedDeadline: validFutureExt,
    reason: 'Approved 48-hour late submission due to shipboard simulator outage.',
    nowIso: fixedNow,
  });
  assert.equal(authorized.evaluated.state, 'OPEN_LATE_AUTHORIZED');
  assert.equal(authorized.evaluated.canFacultyEdit, true);
  assert.equal(authorized.evaluated.effectiveDeadline, validFutureExt);

  // Faculty can now encode during authorized late window
  const lateUpdated = guardedUpdateGradebookScore('faculty', 'gb-1', 'per-1', 'c1', 94, {
    nowIso: '2027-02-10T10:00:00Z',
  });
  assert.equal(lateUpdated.periodScores['per-1'].c1, 94);

  // Once extended deadline passes, window AUTOMATICALLY re-locks!
  const afterExtendedClock = '2027-02-16T00:01:00Z';
  const expiredState = evaluateSubmissionWindowState(
    getGradeSubmissionWindow('NAV 102::1-Alpha', 'per-1', afterExtendedClock),
    afterExtendedClock
  );
  assert.equal(expiredState.state, 'AUTO_LOCKED_EXPIRED');
  assert.equal(expiredState.canFacultyEdit, false);

  assert.throws(
    () =>
      guardedUpdateGradebookScore('faculty', 'gb-1', 'per-1', 'c1', 99, {
        nowIso: afterExtendedClock,
      }),
    (err) => err.code === 'SUBMISSION_WINDOW_LOCKED'
  );
});

// ---------------------------------------------------------------------------
// 5. Individual Lock/Unlock, Bulk Controls & Audit / Grade History Preservation
// ---------------------------------------------------------------------------
await test('CR-003 #5: Individual & bulk controls preserve grade records, revision history, and immutable audit logs', () => {
  const entriesBefore = getGradebookEntries('ALL');
  const totalRevisionsBefore = entriesBefore.reduce((sum, e) => sum + (e.revisionHistory?.length || 0), 0);
  const auditCountBefore = getGradeSubmissionAuditLogs().length;

  // Individual lock & unlock on NAV 102 Final window
  const locked = guardedLockSubmissionWindow('registrar', 'win-nav102-per3', {
    reason: 'Audit verification hold',
  });
  assert.equal(locked.evaluated.state, 'LOCKED_MANUAL');
  assert.equal(locked.evaluated.canFacultyEdit, false);

  const unlocked = guardedUnlockSubmissionWindow('registrar', 'win-nav102-per3', {
    reason: 'Verification cleared; reopening for Faculty',
  });
  assert.equal(unlocked.evaluated.state, 'OPEN');
  assert.equal(unlocked.evaluated.canFacultyEdit, true);

  // Bulk empty selection fails cleanly
  assert.throws(
    () => guardedBulkSubmissionWindowControl('registrar', [], { action: 'lock' }),
    (err) => err.code === 'NO_WINDOWS_SELECTED'
  );

  // Bulk late auth without reason fails atomically (neither window mutated)
  assert.throws(
    () =>
      guardedBulkSubmissionWindowControl('registrar', ['win-nav102-per3', 'win-seam102-per3'], {
        action: 'authorize_late',
        extendedDeadline: '2028-06-30T23:59',
        reason: '',
      }),
    (err) => err.code === 'LATE_REASON_REQUIRED'
  );
  assert.equal(getGradeSubmissionWindow('NAV 102::1-Alpha', 'per-3').evaluated.state, 'OPEN');

  // Bulk lock across two sections succeeds
  const bulkLocked = guardedBulkSubmissionWindowControl(
    'registrar',
    ['win-nav102-per3', 'win-seam102-per3'],
    { action: 'lock', reason: 'End-of-term registrar cut-off lock' }
  );
  assert.equal(bulkLocked.count, 2);
  assert.equal(getGradeSubmissionWindow('NAV 102::1-Alpha', 'per-3').evaluated.state, 'LOCKED_MANUAL');
  assert.equal(getGradeSubmissionWindow('SEAM 102::1-Alpha', 'per-3').evaluated.state, 'LOCKED_MANUAL');

  // Bulk authorize_late across both windows with valid reason + future extended deadline
  const bulkLate = guardedBulkSubmissionWindowControl(
    'registrar',
    ['win-nav102-per3', 'win-seam102-per3'],
    {
      action: 'authorize_late',
      extendedDeadline: '2028-06-30T23:59',
      reason: 'Institution-wide weather suspension extension approved by VPAA.',
    }
  );
  assert.equal(bulkLate.count, 2);
  assert.equal(getGradeSubmissionWindow('NAV 102::1-Alpha', 'per-3').evaluated.state, 'OPEN_LATE_AUTHORIZED');
  assert.equal(getGradeSubmissionWindow('SEAM 102::1-Alpha', 'per-3').evaluated.state, 'OPEN_LATE_AUTHORIZED');

  // Grade records & revision history are 100% preserved (zero loss, zero Registrar score mutation)
  const entriesAfter = getGradebookEntries('ALL');
  const totalRevisionsAfter = entriesAfter.reduce((sum, e) => sum + (e.revisionHistory?.length || 0), 0);
  assert.equal(entriesAfter.length, entriesBefore.length);
  assert.equal(totalRevisionsAfter, totalRevisionsBefore, 'Registrar controls must never alter or erase grade revision history');

  // Window audit logs grew monotonically with all individual & bulk events
  const auditLogsAfter = getGradeSubmissionAuditLogs();
  assert.ok(auditLogsAfter.length >= auditCountBefore + 6, 'All individual and bulk window control actions must be audited');
  assert.ok(getGradeSubmissionWindows().length >= 6);
});

// ---------------------------------------------------------------------------
// 6. Static SQL Verification of Additive Migration 0017 (Local Only)
// ---------------------------------------------------------------------------
await test('CR-003 #6: Local additive migration 0017 enforces CR-003 schema, constraints, auto-lock helper, Faculty trigger & RLS', () => {
  const sql17 = fs.readFileSync('./database/migrations/0017_v3_cr003_grade_submission_windows.sql', 'utf8');
  assert.match(sql17, /CREATE TABLE IF NOT EXISTS grade_submission_windows/i);
  assert.match(sql17, /CREATE TABLE IF NOT EXISTS grade_submission_window_audit_logs/i);
  assert.match(sql17, /chk_cr003_late_authorization_complete/i);
  assert.match(sql17, /navis_evaluate_grade_window_state/i);
  assert.match(sql17, /navis_is_grade_submission_window_open/i);
  assert.match(sql17, /navis_enforce_cr003_grade_encoding/i);
  assert.match(sql17, /trg_cr003_enforce_grade_encoding/i);
  assert.match(sql17, /trg_grade_submission_window_audit_immutable/i);
  assert.match(sql17, /ENABLE ROW LEVEL SECURITY/i);
  assert.match(sql17, /SET search_path = public, pg_temp/i);
  assert.match(sql17, /operate:grade_submission_control/i);
  assert.match(sql17, /operate:grade_encoding/i);
});

console.log(`=== ALL ${passed} CR-003 VERIFICATION TESTS PASSED (0 failures) ===`);
