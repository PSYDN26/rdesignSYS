/**
 * NAVIS EIMS V3 — PROMPT-03A, CR-001 & CR-002 AUTOMATED VERIFICATION SUITE
 *
 * SCOPE NOTICE (Honest Evidence Discipline):
 * - Tests frontend navigation, role separation (CR-002), CR-001 domain service
 *   validation (Facilities/Rooms, Eligible Faculty, Multi-Row Schedules, Conflicts,
 *   Room Capacity, Dynamic Charge Catalog, Snapshot Immutability, Targeted Charges),
 *   production bundle security, and static SQL migration integrity (0001–0016).
 * - Does NOT claim live Supabase/PostgreSQL RLS execution (remote migrations & live
 *   DB verification remain blocked pending D-08 Supabase MCP connection).
 */

import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

import { PAGE_REGISTRY, ROLE_PERMISSION_MATRIX } from '../src/navigation/NavigationRegistry.js';
import { canRoleAccessTab } from '../src/navigation/NavigationPermissionFilter.js';
import {
  guardedRecommendSubjectLoad,
  guardedConfirmSubjectLoad,
} from '../src/services/portalDomainService.js';
import {
  getFacilities,
  createFacility,
  createFacilityRoom,
  toggleFacilityRoomStatus,
  deleteFacilityRoom,
  getEligibleInstructors,
  getNormalizedSections,
  validateSectionDraft,
  saveManagedSection,
  getChargeCatalog,
  createChargeCatalogItem,
  deleteChargeCatalogItem,
  getDynamicOtherCharges,
  validateOtherChargeRows,
  saveDynamicTuitionConfiguration,
  resolveTargetedRecipients,
  previewTargetedChargeBatch,
  postTargetedChargeBatch,
  getTargetedChargesForStudent,
  reverseTargetedChargeEntry,
  issueAccountingFinancialAssessment,
  getIssuedAssessmentSnapshots,
} from '../src/services/cr001DomainService.js';
import { invokeSupabaseRpc } from '../src/services/supabaseClient.js';

const navConfig = JSON.parse(fs.readFileSync('./navigation-config.json', 'utf8'));

let passed = 0;
async function test(name, fn) {
  await fn();
  passed += 1;
  console.log(`  PASS: ${name}`);
}

console.log('=== NAVIS V3 Prompt-03A + CR-001 + CR-002 Verification Suite ===');

// ---------------------------------------------------------------------------
// CR-002: Accounting Officer > Assessment Separation & Academic Guardrails
// ---------------------------------------------------------------------------
await test('CR-002: Accounting Officer Assessment routes to accounting.assessment (not InterimEvaluationHub)', () => {
  const acctItems = navConfig.roles.accounting_officer.items;
  const assessmentEntry = acctItems.find((i) => i.id === 'accounting_assessment');
  assert.ok(assessmentEntry, 'accounting_assessment menu item must exist');
  assert.equal(assessmentEntry.page_key, 'accounting.assessment');
  assert.equal(PAGE_REGISTRY['accounting.assessment'].tab_id, 'accounting-assessment');

  assert.equal(canRoleAccessTab('accounting_officer', 'accounting-assessment'), true);
  assert.equal(
    canRoleAccessTab('accounting_officer', 'gate-13'),
    false,
    'Accounting Officer must NOT access Evaluator/Registrar academic screen (gate-13)'
  );
  assert.equal(
    ROLE_PERMISSION_MATRIX.accounting_officer.includes('screen:evaluation:view'),
    false
  );
});

await test('CR-002: Accounting Officer is blocked from academic subject recommendation & enrollment confirmation', () => {
  assert.throws(
    () => guardedRecommendSubjectLoad('accounting_officer', { subjects: [] }),
    /Authorization denied/,
    'Accounting Officer must NOT recommend academic subjects'
  );
  assert.throws(
    () => guardedConfirmSubjectLoad('accounting_officer', 'rec-2024-0891'),
    /Authorization denied/,
    'Accounting Officer must NOT confirm academic enrollment'
  );
  assert.throws(
    () => issueAccountingFinancialAssessment('cashier', { studentNumber: 'SCMBT-2024-0891' }),
    /Authorization denied/,
    'Cashier must NOT issue or mutate financial assessments'
  );
});

// ---------------------------------------------------------------------------
// CR-001: Facilities & Bookable Rooms Master Data
// ---------------------------------------------------------------------------
await test('CR-001 #1: Facilities & Rooms creation, referenced deletion block, and historical deactivation warning', () => {
  const fac = createFacility({
    campusId: 'cmp-main',
    code: 'TEST-WING',
    name: 'Test Maritime Wing',
    facilityType: 'Academic Building',
  });
  assert.ok(getFacilities('cmp-main').some((f) => f.id === fac.id));

  const unusedRoom = createFacilityRoom({
    campusId: 'cmp-main',
    facilityId: fac.id,
    roomCode: 'TW-101',
    roomName: 'Temp Room 101',
    roomType: 'Lecture Room',
    capacity: 30,
  });
  assert.equal(unusedRoom.capacity, 30);

  // Unused room can be deleted cleanly
  const delRes = deleteFacilityRoom(unusedRoom.id);
  assert.equal(delRes.deleted, true);

  // Referenced room CANNOT be deleted
  assert.throws(
    () => deleteFacilityRoom('room-sim-b'),
    (err) => err.code === 'ROOM_REFERENCED_DELETE_BLOCKED',
    'Referenced room must reject deletion'
  );

  // Deactivating referenced room requires explicit confirmation warning first
  const warnRes = toggleFacilityRoomStatus('room-sim-b', { confirmDeactivation: false });
  assert.equal(warnRes.requiresConfirmation, true);
  assert.match(warnRes.warning, /referenced/i);

  // Confirm deactivation -> room becomes inactive, then reactivate for subsequent tests
  const deact = toggleFacilityRoomStatus('room-sim-b', { confirmDeactivation: true });
  assert.equal(deact.room.status, 'inactive');
  const react = toggleFacilityRoomStatus('room-sim-b');
  assert.equal(react.room.status, 'active');
});

// ---------------------------------------------------------------------------
// CR-001: Registered Eligible Instructors Master Data
// ---------------------------------------------------------------------------
await test('CR-001 #2: Eligible instructors come strictly from active faculty users (non-faculty & inactive excluded)', () => {
  const eligible = getEligibleInstructors();
  assert.ok(eligible.length >= 4);
  assert.equal(eligible.every((u) => u.role === 'faculty' && u.status === 'active'), true);
  assert.equal(eligible.some((u) => u.id === 'usr-fac-inactive'), false);
  assert.equal(eligible.some((u) => u.id === 'usr-cashier-01'), false);

  const invalidInstCheck = validateSectionDraft({
    sectionName: 'Test-Bad-Inst',
    subjectCode: 'NAV 102',
    campusId: 'cmp-main',
    totalCapacity: 25,
    schedules: [
      {
        weekdays: ['Thu'],
        startTime: '14:00',
        endTime: '16:00',
        roomId: 'room-lec-301',
        instructorUserId: 'usr-cashier-01', // Non-faculty user!
      },
    ],
  });
  assert.equal(invalidInstCheck.valid, false);
  assert.equal(invalidInstCheck.errors.some((e) => e.code === 'INVALID_INSTRUCTOR'), true);
});

// ---------------------------------------------------------------------------
// CR-001: Multi-Row Section Scheduling, Conflicts, Adjacent Meetings & Capacity
// ---------------------------------------------------------------------------
await test('CR-001 #3-#5: Weekday/time validation, room/instructor/section conflicts, adjacent slots allowed, room capacity guard', () => {
  // End time before start time rejected
  const badTime = validateSectionDraft({
    sectionName: 'Test-Time',
    subjectCode: 'NAV 102',
    campusId: 'cmp-main',
    totalCapacity: 25,
    schedules: [
      {
        weekdays: ['Mon'],
        startTime: '11:00',
        endTime: '10:00',
        roomId: 'room-lec-301',
        instructorUserId: 'usr-fac-004',
      },
    ],
  });
  assert.equal(badTime.valid, false);
  assert.equal(badTime.errors.some((e) => e.code === 'END_BEFORE_START'), true);

  // Room capacity exceeded rejected (room-comp-204 capacity = 25)
  const capExceeded = validateSectionDraft({
    sectionName: 'Test-Cap',
    subjectCode: 'NAV 102',
    campusId: 'cmp-main',
    totalCapacity: 40,
    schedules: [
      {
        weekdays: ['Fri'],
        startTime: '15:00',
        endTime: '17:00',
        roomId: 'room-comp-204',
        instructorUserId: 'usr-fac-004',
      },
    ],
  });
  assert.equal(capExceeded.valid, false);
  assert.equal(capExceeded.errors.some((e) => e.code === 'ROOM_CAPACITY_EXCEEDED'), true);

  // Cross-campus room rejected
  const wrongCampus = validateSectionDraft({
    sectionName: 'Test-Campus',
    subjectCode: 'NAV 102',
    campusId: 'cmp-main',
    totalCapacity: 20,
    schedules: [
      {
        weekdays: ['Sat'],
        startTime: '08:00',
        endTime: '10:00',
        roomId: 'room-subic-bridge',
        instructorUserId: 'usr-fac-004',
      },
    ],
  });
  assert.equal(wrongCampus.valid, false);
  assert.equal(wrongCampus.errors.some((e) => e.code === 'ROOM_CAMPUS_MISMATCH'), true);

  // Save a valid multi-row section with adjacent intervals (09:00-10:00 & 10:00-11:00) -> MUST PASS!
  const saved = saveManagedSection({
    sectionName: '2-Delta-Test',
    subjectCode: 'NAV 102',
    campusId: 'cmp-main',
    totalCapacity: 25,
    preferentialSlots: 3,
    schedules: [
      {
        weekdays: ['Tue', 'Thu'],
        startTime: '09:00',
        endTime: '10:00',
        roomId: 'room-comp-204',
        instructorUserId: 'usr-fac-004',
      },
      {
        weekdays: ['Tue', 'Thu'],
        startTime: '10:00',
        endTime: '11:00',
        roomId: 'room-comp-204',
        instructorUserId: 'usr-fac-004',
      },
    ],
  });
  assert.ok(saved.id);
  assert.ok(getNormalizedSections().some((s) => s.id === saved.id));

  // Overlapping room & instructor against 2-Delta-Test (09:30-10:30) -> MUST DETECT BOTH CONFLICTS!
  const conflictCheck = validateSectionDraft({
    sectionName: '2-Echo-Conflict',
    subjectCode: 'SEAM 102',
    campusId: 'cmp-main',
    totalCapacity: 20,
    schedules: [
      {
        weekdays: ['Tue'],
        startTime: '09:30',
        endTime: '10:30',
        roomId: 'room-comp-204',
        instructorUserId: 'usr-fac-004',
      },
    ],
  });
  assert.equal(conflictCheck.valid, false);
  assert.equal(conflictCheck.errors.some((e) => e.code === 'ROOM_CONFLICT'), true);
  assert.equal(conflictCheck.errors.some((e) => e.code === 'INSTRUCTOR_CONFLICT'), true);
});

// ---------------------------------------------------------------------------
// CR-001: Dynamic Charge Catalog, Repeatable Rows & Issued Assessment Snapshots
// ---------------------------------------------------------------------------
await test('CR-001 #6-#7: Dynamic charge catalog, duplicate/negative guards, referenced delete block, and snapshot immutability', () => {
  const createdCat = createChargeCatalogItem({
    code: 'TEST-INS',
    name: 'Test Maritime Insurance',
    category: 'Special',
    defaultBasis: 'flat',
    defaultAmount: 400,
  });
  assert.ok(getChargeCatalog().some((c) => c.id === createdCat.id));

  // Duplicate charge item validation
  const dupCheck = validateOtherChargeRows([
    { chargeItemId: 'chg-reg', basis: 'flat', amount: 1500 },
    { chargeItemId: 'chg-reg', basis: 'flat', amount: 1500 },
  ]);
  assert.equal(dupCheck.valid, false);
  assert.equal(dupCheck.errors.some((e) => e.code === 'DUPLICATE_CHARGE_ITEM'), true);

  // Negative amount validation
  const negCheck = validateOtherChargeRows([
    { chargeItemId: 'chg-reg', basis: 'flat', amount: -50 },
  ]);
  assert.equal(negCheck.valid, false);
  assert.equal(negCheck.errors.some((e) => e.code === 'NEGATIVE_CHARGE_AMOUNT'), true);

  // Referenced catalog item CANNOT be deleted
  assert.throws(
    () => deleteChargeCatalogItem('chg-reg'),
    (err) => err.code === 'CHARGE_ITEM_REFERENCED_DELETE_BLOCKED'
  );

  // Unused catalog item CAN be deleted
  assert.equal(deleteChargeCatalogItem(createdCat.id).deleted, true);

  // Issue financial assessment snapshot BEFORE changing tuition/other charges
  const issuedBefore = issueAccountingFinancialAssessment('accounting_officer', {
    studentNumber: 'SCMBT-2024-0891',
    paymentPlan: 'Installment',
  });
  const frozenGross = issuedBefore.snapshot.grossTotal;
  const frozenOtherCount = issuedBefore.snapshot.otherChargesSnapshot.length;

  // Modify dynamic other charges for BSMT (double Registration Fee)
  const bsmtRows = getDynamicOtherCharges('tr-bsmt-2024');
  const updatedRows = bsmtRows.map((r) =>
    r.chargeItemId === 'chg-reg' ? { ...r, amount: 3000 } : r
  );
  saveDynamicTuitionConfiguration(
    'accounting_officer',
    { id: 'tr-bsmt-2024', program: 'BS Marine Transportation (BSMT)', tuitionPerUnit: 650, labFeePerUnit: 1200, installmentCharge: 500 },
    updatedRows
  );

  // Verify ALREADY ISSUED snapshot was NOT mutated!
  const storedSnap = getIssuedAssessmentSnapshots('SCMBT-2024-0891').find(
    (s) => s.id === issuedBefore.snapshot.id
  );
  assert.equal(storedSnap.grossTotal, frozenGross, 'Issued assessment snapshot total must remain immutable');
  assert.equal(storedSnap.otherChargesSnapshot.length, frozenOtherCount);
});

// ---------------------------------------------------------------------------
// CR-001: Targeted Charges (Empty-Filter Safety, Deduplication, Idempotency, Student Isolation)
// ---------------------------------------------------------------------------
await test('CR-001 #8: Targeted charges never auto-select empty filters, deduplicate, enforce idempotency, isolate balances, and reverse without deleting', () => {
  // Empty section/program/selection MUST return 0 recipients
  assert.equal(resolveTargetedRecipients({ mode: 'section_group', sectionName: '' }).length, 0);
  assert.equal(resolveTargetedRecipients({ mode: 'program', program: '' }).length, 0);
  assert.equal(resolveTargetedRecipients({ mode: 'multi_select', selectedStudentNumbers: [] }).length, 0);

  // Deduplication on multi_select
  const deduped = resolveTargetedRecipients({
    mode: 'multi_select',
    selectedStudentNumbers: ['SCMBT-2024-0891', 'SCMBT-2024-0891', 'SCMBT-2024-0902'],
  });
  assert.equal(deduped.length, 2);

  const idemKey = 'test-tc-idem-001';
  const draft = {
    mode: 'multi_select',
    chargeItemId: 'chg-id-rep',
    amountPerStudent: 350,
    termLabel: 'AY 2024–2025 • 2nd Semester',
    dueDate: '2025-01-25',
    remarks: 'ID Replacement Batch',
    selectedStudentNumbers: ['SCMBT-2024-0891', 'SCMBT-2024-0902'],
    idempotencyKey: idemKey,
  };

  const preview = previewTargetedChargeBatch(draft);
  assert.equal(preview.valid, true);
  assert.equal(preview.recipientCount, 2);
  assert.equal(preview.totalBatchAmount, 700);

  // Post batch + idempotent replay
  const firstPost = postTargetedChargeBatch('accounting_officer', draft);
  assert.equal(firstPost.idempotentReplay, false);
  const replayPost = postTargetedChargeBatch('accounting_officer', draft);
  assert.equal(replayPost.idempotentReplay, true);
  assert.equal(replayPost.batch.id, firstPost.batch.id);

  // Assigned students have charge; UNASSIGNED student (SCMBT-2024-0955) has ZERO charges!
  const juanCharges = getTargetedChargesForStudent('SCMBT-2024-0891');
  const unassignedCharges = getTargetedChargesForStudent('SCMBT-2024-0955');
  assert.equal(juanCharges.length, 1);
  assert.equal(juanCharges[0].amount, 350);
  assert.equal(unassignedCharges.length, 0, 'Unassigned student must NOT receive targeted charge');

  // Reversal preserves history without deleting entry
  const reversed = reverseTargetedChargeEntry('accounting_officer', juanCharges[0].id, 'Issued to wrong cohort');
  assert.equal(reversed.status, 'reversed');
  assert.equal(getTargetedChargesForStudent('SCMBT-2024-0891').length, 0);
  assert.equal(getTargetedChargesForStudent('SCMBT-2024-0891', { includeReversed: true }).length, 1);
});

// ---------------------------------------------------------------------------
// PROMPT-03A: Static Migration Chain (0001–0016), Client Security & Fail-Closed Client
// ---------------------------------------------------------------------------
await test('PROMPT-03A: Ordered migrations 0001–0016+ present with hardened security invariants & zero active unapproved policies', () => {
  const migDir = './database/migrations';
  const files = fs.readdirSync(migDir).filter((f) => f.endsWith('.sql')).sort();
  assert.ok(files.length >= 16, `Expected at least 16 ordered migration files, found ${files.length}`);
  const f11 = files.find((f) => f.startsWith('0011_'));
  const f12 = files.find((f) => f.startsWith('0012_'));
  const f13 = files.find((f) => f.startsWith('0013_'));
  const f15 = files.find((f) => f.startsWith('0015_'));
  const f16 = files.find((f) => f.startsWith('0016_'));
  assert.ok(f11 && f12 && f13 && f15 && f16, 'Migrations 0011–0016 must all be present');

  const sql12 = fs.readFileSync(path.join(migDir, f12), 'utf8');
  const sql13 = fs.readFileSync(path.join(migDir, f13), 'utf8');
  const sql15 = fs.readFileSync(path.join(migDir, f15), 'utf8');
  const sql16 = fs.readFileSync(path.join(migDir, f16), 'utf8');

  assert.match(sql12, /CREATE TABLE IF NOT EXISTS facilities/i);
  assert.match(sql12, /CREATE TABLE IF NOT EXISTS facility_rooms/i);
  assert.match(sql12, /publication_status/i);

  assert.match(sql13, /CREATE TABLE IF NOT EXISTS charge_catalog_items/i);
  assert.match(sql13, /CREATE TABLE IF NOT EXISTS targeted_charge_recipients/i);
  assert.match(sql13, /UNIQUE \(batch_id, student_id\)/i);
  assert.match(sql13, /requester_user_id <> approver_user_id/i);

  assert.match(sql15, /TUITION_POLICY/);
  assert.match(sql15, /PROMISSORY_NOTE_POLICY/);
  assert.match(sql15, /PAYMENT_GATEWAY_SETTINGS/);
  // Migration 0015 must NOT activate policy values in system_configurations
  assert.equal(/INSERT INTO system_configurations/i.test(sql15), false, 'Migration 0015 must not insert active unapproved policies');

  assert.match(sql16, /SET search_path = public, pg_temp/i);
  assert.match(sql16, /security_invoker = true/i);
  assert.match(sql16, /publication_status = 'published'/i);
  assert.match(sql16, /navis_score_exam_attempt/i);
  assert.match(sql16, /navis_confirm_enrollment_and_convert_applicant/i);
});

await test('PROMPT-03A: Supabase client fails closed when unconfigured & prod bundle contains zero answer keys / service-role keys', async () => {
  await assert.rejects(
    () => invokeSupabaseRpc('navis_score_exam_attempt', {}, { env: { PROD: true } }),
    (err) => err.code === 'SUPABASE_NOT_CONFIGURED'
  );

  const envExample = fs.readFileSync('./.env.example', 'utf8');
  assert.match(envExample, /VITE_SUPABASE_URL=/);
  assert.match(envExample, /VITE_SUPABASE_PUBLISHABLE_KEY=/);
  assert.equal(/SERVICE_ROLE/i.test(envExample), false, '.env.example must not advertise client service-role keys');

  const distAssets = fs.readdirSync('./dist/assets').filter((f) => f.endsWith('.js'));
  assert.ok(distAssets.length >= 1, 'Production JS bundle must exist');
  for (const asset of distAssets) {
    const content = fs.readFileSync(path.join('./dist/assets', asset), 'utf8');
    assert.equal(content.includes('EXAM_ANSWER_KEYS'), false, `${asset} must not contain EXAM_ANSWER_KEYS`);
    assert.equal(content.includes('Simulate Passing Answers'), false, `${asset} must not contain dev quick-fill`);
    assert.equal(content.includes('SUPABASE_SERVICE_ROLE_KEY'), false, `${asset} must not contain service-role key`);
  }
});

console.log(`=== ALL ${passed} PROMPT-03A / CR-001 / CR-002 VERIFICATION TESTS PASSED (0 failures) ===`);
