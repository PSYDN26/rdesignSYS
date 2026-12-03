/**
 * NAVIS EIMS V3 — CLIENT WORKFLOW CONFIRMATION SHARED STORE (BATCHES 1–5)
 *
 * Provides consistent synthetic cross-screen state for client workflow confirmation:
 * - Batch 1: Configurable Grading Periods, Dynamic Grade Composition, Deadlines,
 *            Gradebook, CSV Export/Import, Conditional Grades, Publishing & QR Permit Verification
 * - Batch 2: Applicant Review & Document Accept/Reject, Physical Exam/BMI (CLN Preview),
 *            Continuing Enrollment Requests, LMS Provisioning (IT Preview), School ID (SA Preview)
 * - Batch 3: Statement of Dues (SOA), Promissory Note Evaluation/Approval, Exam Permit
 *            Criteria & Issuance, Receipt Release Status & Dual-Control Financial Corrections
 * - Batch 4: Pass/Fail Criteria, Curriculum Approval, Academic Records & Official Transcripts
 * - Batch 5: Institution Profile, Campuses, Departments, Users, Policy Configuration Hub
 *            (Illustrative / Inactive Pending Client Confirmation), Approval Inbox & Audit Trail
 *
 * NOTE: Strictly synthetic local development store. Does NOT activate unapproved production
 * policies and does NOT represent live Supabase persistence.
 */

import {
  CAMPUSES,
  STUDENTS_DIRECTORY,
  REGISTERED_USERS_DIRECTORY,
  getTargetedChargesForStudent,
} from './cr001DomainService.js';
import { assertRolePermission } from './portalDomainService.js';
import {
  getEnrollmentRequests,
  getPromissoryNoteRequests,
  getTranscriptRequests,
  getOfficialReceipts,
  getAssessments,
  PUBLISHED_CURRICULA_CATALOG,
} from '../data/examMockData.js';

const listeners = new Set();
function notify() {
  listeners.forEach((cb) => cb());
}

export function subscribeClientWorkflowStore(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function daysFromNowDeadline(deltaDays, timeSuffix = '23:59') {
  const dt = new Date(Date.now() + deltaDays * 86400_000);
  const yyyy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T${timeSuffix}`;
}

function formatAuditStamp(isoString = new Date().toISOString()) {
  return String(isoString).slice(0, 16).replace('T', ' ');
}

function parseDeadlineMs(value) {
  if (!value || typeof value !== 'string') return Number.NaN;
  const trimmed = value.trim();
  if (!trimmed) return Number.NaN;
  // Treat date-only values (YYYY-MM-DD) as end of day UTC
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? `${trimmed}T23:59:59Z` : trimmed;
  const parsed = Date.parse(normalized);
  return Number.isNaN(parsed) ? Number.NaN : parsed;
}

// ============================================================================
// BATCH 1 & CR-003: DYNAMIC GRADING ENGINE, SUBMISSION WINDOWS & PERMITS
// ============================================================================

const SEED_PRELIM_DEADLINE = daysFromNowDeadline(-12);
const SEED_MIDTERM_DEADLINE = daysFromNowDeadline(14);
const SEED_FINAL_DEADLINE = daysFromNowDeadline(30);
const SEED_SEAM_MIDTERM_BASE = daysFromNowDeadline(-3);
const SEED_SEAM_MIDTERM_EXTENDED = daysFromNowDeadline(5);

let gradingPolicyStore = {
  id: 'gp-2025-v1',
  name: 'SCMBT Maritime Collegiate Grading Policy (Illustrative)',
  status: 'draft_illustrative', // Pending client confirmation — not active in production
  passingNumericGrade: 75.0,
  passingGradePoint: 3.0,
  conditionalCompletionDays: 30,
  roundingMode: 'HALF_UP_2DEC',
  periods: [
    {
      id: 'per-1',
      code: 'PRELIM',
      label: 'Preliminary Period',
      weightPercent: 30,
      submissionDeadline: SEED_PRELIM_DEADLINE.slice(0, 10),
      components: [
        { id: 'c1', name: 'Quizzes & Seatwork', weightPercent: 25 },
        { id: 'c2', name: 'Laboratory / Simulator Practical', weightPercent: 35 },
        { id: 'c3', name: 'Major Period Examination', weightPercent: 40 },
      ],
    },
    {
      id: 'per-2',
      code: 'MIDTERM',
      label: 'Midterm Period',
      weightPercent: 30,
      submissionDeadline: SEED_MIDTERM_DEADLINE.slice(0, 10),
      components: [
        { id: 'c4', name: 'Quizzes & Seatwork', weightPercent: 25 },
        { id: 'c5', name: 'Laboratory / Simulator Practical', weightPercent: 35 },
        { id: 'c6', name: 'Major Period Examination', weightPercent: 40 },
      ],
    },
    {
      id: 'per-3',
      code: 'FINAL',
      label: 'Final Period',
      weightPercent: 40,
      submissionDeadline: SEED_FINAL_DEADLINE.slice(0, 10),
      components: [
        { id: 'c7', name: 'Quizzes & Seatwork', weightPercent: 20 },
        { id: 'c8', name: 'Laboratory / Simulator Practical', weightPercent: 40 },
        { id: 'c9', name: 'Major Final Examination', weightPercent: 40 },
      ],
    },
  ],
};

// CR-003: Registrar-controlled grade submission windows per (sectionKey, periodId)
let gradeSubmissionWindowsStore = [
  {
    id: 'win-nav102-per1',
    sectionKey: 'NAV 102::1-Alpha',
    subjectCode: 'NAV 102',
    subjectTitle: 'Terrestrial & Coastal Navigation 1',
    sectionName: '1-Alpha',
    program: 'BS Marine Transportation (BSMT)',
    assignedFaculty: 'Capt. Ricardo Mendoza, MM',
    periodId: 'per-1',
    periodCode: 'PRELIM',
    periodLabel: 'Preliminary Period',
    baseDeadline: SEED_PRELIM_DEADLINE,
    manualLockState: 'unlocked', // 'unlocked' | 'locked'
    lockReason: '',
    submissionStatus: 'Draft', // 'Draft' | 'Submitted'
    submittedAt: null,
    submittedBy: null,
    reopenedByRegistrar: false,
    lateAuthorization: null,
  },
  {
    id: 'win-nav102-per2',
    sectionKey: 'NAV 102::1-Alpha',
    subjectCode: 'NAV 102',
    subjectTitle: 'Terrestrial & Coastal Navigation 1',
    sectionName: '1-Alpha',
    program: 'BS Marine Transportation (BSMT)',
    assignedFaculty: 'Capt. Ricardo Mendoza, MM',
    periodId: 'per-2',
    periodCode: 'MIDTERM',
    periodLabel: 'Midterm Period',
    baseDeadline: SEED_MIDTERM_DEADLINE,
    manualLockState: 'unlocked',
    lockReason: '',
    submissionStatus: 'Draft',
    submittedAt: null,
    submittedBy: null,
    reopenedByRegistrar: false,
    lateAuthorization: null,
  },
  {
    id: 'win-nav102-per3',
    sectionKey: 'NAV 102::1-Alpha',
    subjectCode: 'NAV 102',
    subjectTitle: 'Terrestrial & Coastal Navigation 1',
    sectionName: '1-Alpha',
    program: 'BS Marine Transportation (BSMT)',
    assignedFaculty: 'Capt. Ricardo Mendoza, MM',
    periodId: 'per-3',
    periodCode: 'FINAL',
    periodLabel: 'Final Period',
    baseDeadline: SEED_FINAL_DEADLINE,
    manualLockState: 'unlocked',
    lockReason: '',
    submissionStatus: 'Draft',
    submittedAt: null,
    submittedBy: null,
    reopenedByRegistrar: false,
    lateAuthorization: null,
  },
  {
    id: 'win-seam102-per1',
    sectionKey: 'SEAM 102::1-Alpha',
    subjectCode: 'SEAM 102',
    subjectTitle: 'Ship Handling & Seamanship',
    sectionName: '1-Alpha',
    program: 'BS Marine Transportation (BSMT)',
    assignedFaculty: 'C/M Eduardo Morales, MM',
    periodId: 'per-1',
    periodCode: 'PRELIM',
    periodLabel: 'Preliminary Period',
    baseDeadline: SEED_PRELIM_DEADLINE,
    manualLockState: 'unlocked',
    lockReason: '',
    submissionStatus: 'Submitted',
    submittedAt: formatAuditStamp(SEED_PRELIM_DEADLINE),
    submittedBy: 'C/M Eduardo Morales, MM',
    reopenedByRegistrar: false,
    lateAuthorization: null,
  },
  {
    id: 'win-seam102-per2',
    sectionKey: 'SEAM 102::1-Alpha',
    subjectCode: 'SEAM 102',
    subjectTitle: 'Ship Handling & Seamanship',
    sectionName: '1-Alpha',
    program: 'BS Marine Transportation (BSMT)',
    assignedFaculty: 'C/M Eduardo Morales, MM',
    periodId: 'per-2',
    periodCode: 'MIDTERM',
    periodLabel: 'Midterm Period',
    baseDeadline: SEED_SEAM_MIDTERM_BASE,
    manualLockState: 'unlocked',
    lockReason: '',
    submissionStatus: 'Draft',
    submittedAt: null,
    submittedBy: null,
    reopenedByRegistrar: true,
    lateAuthorization: {
      authorized: true,
      extendedDeadline: SEED_SEAM_MIDTERM_EXTENDED,
      reason: 'Approved 5-day extension due to Bridge Simulator lab rescheduling.',
      authorizedBy: 'Maria Santos (Registrar)',
      authorizedAt: formatAuditStamp(),
    },
  },
  {
    id: 'win-seam102-per3',
    sectionKey: 'SEAM 102::1-Alpha',
    subjectCode: 'SEAM 102',
    subjectTitle: 'Ship Handling & Seamanship',
    sectionName: '1-Alpha',
    program: 'BS Marine Transportation (BSMT)',
    assignedFaculty: 'C/M Eduardo Morales, MM',
    periodId: 'per-3',
    periodCode: 'FINAL',
    periodLabel: 'Final Period',
    baseDeadline: SEED_FINAL_DEADLINE,
    manualLockState: 'locked',
    lockReason: 'Held pending final section roster verification.',
    submissionStatus: 'Draft',
    submittedAt: null,
    submittedBy: null,
    reopenedByRegistrar: false,
    lateAuthorization: null,
  },
];

// CR-003: Immutable submission control audit log (never deleted)
let gradeSubmissionAuditStore = [
  {
    id: 'gsa-003',
    timestamp: formatAuditStamp(),
    windowId: 'win-seam102-per2',
    sectionKey: 'SEAM 102::1-Alpha',
    periodCode: 'MIDTERM',
    action: 'AUTHORIZE_LATE',
    actor: 'Maria Santos (Registrar)',
    actorRole: 'registrar',
    previousState: 'AUTO_LOCKED_DEADLINE',
    newState: 'OPEN_LATE_AUTHORIZED',
    effectiveDeadline: SEED_SEAM_MIDTERM_EXTENDED,
    reason: 'Approved 5-day extension due to Bridge Simulator lab rescheduling.',
  },
  {
    id: 'gsa-002',
    timestamp: formatAuditStamp(),
    windowId: 'win-seam102-per3',
    sectionKey: 'SEAM 102::1-Alpha',
    periodCode: 'FINAL',
    action: 'LOCK',
    actor: 'Maria Santos (Registrar)',
    actorRole: 'registrar',
    previousState: 'OPEN',
    newState: 'LOCKED_MANUAL',
    effectiveDeadline: SEED_FINAL_DEADLINE,
    reason: 'Held pending final section roster verification.',
  },
  {
    id: 'gsa-001',
    timestamp: formatAuditStamp(SEED_PRELIM_DEADLINE),
    windowId: 'win-seam102-per1',
    sectionKey: 'SEAM 102::1-Alpha',
    periodCode: 'PRELIM',
    action: 'FACULTY_SUBMIT',
    actor: 'C/M Eduardo Morales, MM',
    actorRole: 'faculty',
    previousState: 'OPEN',
    newState: 'LOCKED_SUBMITTED',
    effectiveDeadline: SEED_PRELIM_DEADLINE,
    reason: 'Submitted Prelim period grades for SEAM 102 (Section 1-Alpha).',
  },
];

// Dynamic grade entries keyed by sectionId -> studentNumber -> periodId -> componentId -> numeric score (0-100)
let gradebookEntriesStore = [
  {
    id: 'gb-1',
    sectionKey: 'NAV 102::1-Alpha',
    subjectCode: 'NAV 102',
    sectionName: '1-Alpha',
    studentNumber: 'SCMBT-2024-0891',
    studentName: 'Juan Dela Cruz',
    periodScores: {
      'per-1': { c1: 88, c2: 91, c3: 86 },
      'per-2': { c4: 85, c5: 90, c6: 88 },
      'per-3': { c7: 90, c8: 92, c9: 89 },
    },
    conditionalStatus: 'none', // 'none' | 'INC' | 'CONDITIONAL' | 'RESOLVED'
    conditionalReason: '',
    conditionalDeadline: '',
    publicationStatus: 'draft', // 'draft' | 'submitted' | 'verified' | 'published'
    publishedAt: null,
    revisionHistory: [
      { timestamp: '2025-02-26 14:10', actor: 'Capt. Ricardo Mendoza, MM', note: 'Initial Prelim/Midterm scores encoded.' },
    ],
  },
  {
    id: 'gb-2',
    sectionKey: 'NAV 102::1-Alpha',
    subjectCode: 'NAV 102',
    sectionName: '1-Alpha',
    studentNumber: 'SCMBT-2024-0902',
    studentName: 'Maria Clara Reyes',
    periodScores: {
      'per-1': { c1: 93, c2: 95, c3: 92 },
      'per-2': { c4: 94, c5: 96, c6: 91 },
      'per-3': { c7: 95, c8: 94, c9: 93 },
    },
    conditionalStatus: 'none',
    conditionalReason: '',
    conditionalDeadline: '',
    publicationStatus: 'published',
    publishedAt: '2025-05-29 10:15',
    revisionHistory: [
      { timestamp: '2025-05-29 10:15', actor: 'Capt. Ricardo Mendoza, MM', note: 'Published final grade to Student Portal.' },
    ],
  },
  {
    id: 'gb-3',
    sectionKey: 'NAV 102::1-Alpha',
    subjectCode: 'NAV 102',
    sectionName: '1-Alpha',
    studentNumber: 'SCMBT-2024-0914',
    studentName: 'Mark Anthony Bautista',
    periodScores: {
      'per-1': { c1: 76, c2: 78, c3: 74 },
      'per-2': { c4: 75, c5: 77, c6: 72 },
      'per-3': { c7: 74, c8: 0, c9: 75 },
    },
    conditionalStatus: 'INC',
    conditionalReason: 'Missed Final Bridge Simulator Practical due to documented medical leave.',
    conditionalDeadline: '2025-06-30',
    publicationStatus: 'submitted',
    publishedAt: null,
    revisionHistory: [
      { timestamp: '2025-05-28 16:40', actor: 'Capt. Ricardo Mendoza, MM', note: 'Marked INC pending practical completion.' },
    ],
  },
  {
    id: 'gb-4',
    sectionKey: 'SEAM 102::1-Alpha',
    subjectCode: 'SEAM 102',
    sectionName: '1-Alpha',
    studentNumber: 'SCMBT-2024-0891',
    studentName: 'Juan Dela Cruz',
    periodScores: {
      'per-1': { c1: 86, c2: 89, c3: 84 },
      'per-2': { c4: 87, c5: 88, c6: 85 },
      'per-3': { c7: 88, c8: 90, c9: 87 },
    },
    conditionalStatus: 'none',
    conditionalReason: '',
    conditionalDeadline: '',
    publicationStatus: 'published',
    publishedAt: '2025-05-29 11:05',
    revisionHistory: [
      { timestamp: '2025-05-29 11:05', actor: 'C/M Eduardo Morales, MM', note: 'Verified and published final grade.' },
    ],
  },
];

export function evaluateSubmissionWindowState(windowRec, nowIso = new Date().toISOString()) {
  if (!windowRec) {
    return {
      state: 'LOCKED_MANUAL',
      canFacultyEdit: false,
      badgeStatus: 'hold',
      label: 'Window Unavailable',
      effectiveDeadline: null,
      isAutoLocked: false,
      reason: 'No submission window configured by Registrar.',
    };
  }

  const nowMs = parseDeadlineMs(nowIso);
  const baseMs = parseDeadlineMs(windowRec.baseDeadline);
  const lateAuth = windowRec.lateAuthorization;

  if (windowRec.manualLockState === 'locked') {
    return {
      state: 'LOCKED_MANUAL',
      canFacultyEdit: false,
      badgeStatus: 'hold',
      label: 'Manually Locked by Registrar',
      effectiveDeadline: lateAuth?.authorized && lateAuth.extendedDeadline ? lateAuth.extendedDeadline : windowRec.baseDeadline,
      isAutoLocked: false,
      reason: windowRec.lockReason || 'Submission window manually locked by Registrar.',
    };
  }

  if (lateAuth?.authorized && lateAuth.extendedDeadline) {
    const extMs = parseDeadlineMs(lateAuth.extendedDeadline);
    if (!Number.isNaN(extMs) && nowMs <= extMs) {
      return {
        state: 'OPEN_LATE_AUTHORIZED',
        canFacultyEdit: true,
        badgeStatus: 'pending',
        label: 'Late Submission Authorized',
        effectiveDeadline: lateAuth.extendedDeadline,
        isAutoLocked: false,
        reason: lateAuth.reason,
      };
    }
    return {
      state: 'AUTO_LOCKED_EXPIRED',
      canFacultyEdit: false,
      badgeStatus: 'hold',
      label: 'Auto-Locked (Extended Deadline Passed)',
      effectiveDeadline: lateAuth.extendedDeadline,
      isAutoLocked: true,
      reason: `Extended deadline (${lateAuth.extendedDeadline}) has elapsed.`,
    };
  }

  if (windowRec.submissionStatus === 'Submitted' && !windowRec.reopenedByRegistrar) {
    return {
      state: 'LOCKED_SUBMITTED',
      canFacultyEdit: false,
      badgeStatus: 'cleared',
      label: 'Submitted & Locked',
      effectiveDeadline: windowRec.baseDeadline,
      isAutoLocked: false,
      reason: `Submitted by ${windowRec.submittedBy || 'Faculty'} on ${windowRec.submittedAt || 'record'}. Registrar unlock required for revisions.`,
    };
  }

  if (!Number.isNaN(baseMs) && nowMs > baseMs) {
    return {
      state: 'AUTO_LOCKED_DEADLINE',
      canFacultyEdit: false,
      badgeStatus: 'hold',
      label: 'Auto-Locked (Past Deadline)',
      effectiveDeadline: windowRec.baseDeadline,
      isAutoLocked: true,
      reason: `Submission deadline (${windowRec.baseDeadline}) has passed. Request Registrar late submission authorization.`,
    };
  }

  return {
    state: 'OPEN',
    canFacultyEdit: true,
    badgeStatus: 'cleared',
    label: 'Open for Encoding',
    effectiveDeadline: windowRec.baseDeadline,
    isAutoLocked: false,
    reason: 'Faculty may encode draft grades, import CSV batches, and submit grades before the deadline.',
  };
}

function appendSubmissionAudit(entry) {
  gradeSubmissionAuditStore = [
    {
      id: `gsa-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ...entry,
    },
    ...gradeSubmissionAuditStore,
  ];
}

export function getGradeSubmissionWindows(filters = {}, nowIso = new Date().toISOString()) {
  return gradeSubmissionWindowsStore
    .map((win) => {
      const evaluated = evaluateSubmissionWindowState(win, nowIso);
      const sectionEntries = gradebookEntriesStore.filter((e) => e.sectionKey === win.sectionKey);
      const publishedCount = sectionEntries.filter((e) => e.publicationStatus === 'published').length;
      const submittedCount = sectionEntries.filter(
        (e) => e.publicationStatus === 'submitted' || e.publicationStatus === 'published'
      ).length;
      const draftCount = sectionEntries.filter((e) => e.publicationStatus === 'draft').length;
      const conditionalCount = sectionEntries.filter(
        (e) => e.conditionalStatus === 'INC' || e.conditionalStatus === 'CONDITIONAL'
      ).length;
      return {
        ...win,
        evaluated,
        summary: {
          enrolledCount: sectionEntries.length,
          submittedCount,
          publishedCount,
          draftCount,
          conditionalCount,
        },
      };
    })
    .filter((w) => {
      if (filters.sectionKey && filters.sectionKey !== 'ALL' && w.sectionKey !== filters.sectionKey) return false;
      if (filters.periodId && filters.periodId !== 'ALL' && w.periodId !== filters.periodId) return false;
      if (filters.state && filters.state !== 'ALL' && w.evaluated.state !== filters.state) return false;
      return true;
    });
}

export function getGradeSubmissionWindow(sectionKey, periodId, nowIso = new Date().toISOString()) {
  const existing = gradeSubmissionWindowsStore.find(
    (w) => w.sectionKey === sectionKey && w.periodId === periodId
  );
  if (existing) {
    return {
      ...existing,
      evaluated: evaluateSubmissionWindowState(existing, nowIso),
    };
  }
  const per = gradingPolicyStore.periods.find((p) => p.id === periodId);
  const fallback = {
    id: `win-dynamic-${sectionKey}-${periodId}`,
    sectionKey,
    subjectCode: sectionKey.split('::')[0] || sectionKey,
    sectionName: sectionKey.split('::')[1] || '',
    periodId,
    periodCode: per?.code || periodId,
    periodLabel: per?.label || periodId,
    baseDeadline: per?.submissionDeadline ? `${per.submissionDeadline}T23:59` : SEED_FINAL_DEADLINE,
    manualLockState: 'unlocked',
    lockReason: '',
    submissionStatus: 'Draft',
    submittedAt: null,
    submittedBy: null,
    reopenedByRegistrar: false,
    lateAuthorization: null,
  };
  return {
    ...fallback,
    evaluated: evaluateSubmissionWindowState(fallback, nowIso),
  };
}

export function getGradeSubmissionAuditLogs(windowId = null) {
  if (!windowId) return [...gradeSubmissionAuditStore];
  return gradeSubmissionAuditStore.filter((log) => log.windowId === windowId);
}

export function getGradingPolicy() {
  return gradingPolicyStore;
}

export function updateGradingPolicy(nextPolicy) {
  // CR-003: Preserve Registrar-controlled submissionDeadlines on existing periods
  const existingDeadlines = new Map(
    gradingPolicyStore.periods.map((p) => [p.id, p.submissionDeadline])
  );
  const sanitizedPeriods = (nextPolicy.periods || gradingPolicyStore.periods).map((p) => ({
    ...p,
    submissionDeadline: existingDeadlines.has(p.id)
      ? existingDeadlines.get(p.id)
      : p.submissionDeadline || SEED_FINAL_DEADLINE.slice(0, 10),
  }));
  gradingPolicyStore = {
    ...gradingPolicyStore,
    ...nextPolicy,
    periods: sanitizedPeriods,
  };
  appendAuditEvent(
    'GRADING_POLICY',
    'Policy Updated (Illustrative)',
    `Updated grading periods (${gradingPolicyStore.periods.length} periods) & weights (submission deadlines remain Registrar-controlled).`
  );
  notify();
  return gradingPolicyStore;
}

export function computeWeightedFinalGrade(entry, policy = gradingPolicyStore) {
  let finalNumeric = 0;
  const periodBreakdown = policy.periods.map((per) => {
    const scores = entry.periodScores?.[per.id] || {};
    let perTotal = 0;
    per.components.forEach((comp) => {
      const val = Number(scores[comp.id] ?? 0);
      perTotal += val * (Number(comp.weightPercent || 0) / 100);
    });
    finalNumeric += perTotal * (Number(per.weightPercent || 0) / 100);
    return { periodId: per.id, code: per.code, score: Number(perTotal.toFixed(2)) };
  });

  const rounded = Number(finalNumeric.toFixed(2));
  let gpa = 5.0;
  if (rounded >= 97) gpa = 1.0;
  else if (rounded >= 94) gpa = 1.25;
  else if (rounded >= 91) gpa = 1.5;
  else if (rounded >= 88) gpa = 1.75;
  else if (rounded >= 85) gpa = 2.0;
  else if (rounded >= 82) gpa = 2.25;
  else if (rounded >= 79) gpa = 2.5;
  else if (rounded >= 76) gpa = 2.75;
  else if (rounded >= (policy.passingNumericGrade || 75)) gpa = 3.0;
  else gpa = 5.0;

  let remark = rounded >= (policy.passingNumericGrade || 75) ? 'PASSED' : 'FAILED';
  if (entry.conditionalStatus === 'INC') remark = 'INC';
  if (entry.conditionalStatus === 'CONDITIONAL') remark = 'CONDITIONAL';

  return { periodBreakdown, finalNumeric: rounded, gradePoint: gpa.toFixed(2), remark };
}

export function getGradebookEntries(sectionKey = null) {
  if (!sectionKey || sectionKey === 'ALL') return [...gradebookEntriesStore];
  return gradebookEntriesStore.filter((e) => e.sectionKey === sectionKey);
}

function assertFacultyCanEncodeWindow(roleKey, sectionKey, periodId, nowIso = new Date().toISOString()) {
  assertRolePermission(roleKey, 'operate:grade_encoding', 'encode, import, or edit student grades');
  const win = getGradeSubmissionWindow(sectionKey, periodId, nowIso);
  if (!win.evaluated.canFacultyEdit) {
    const err = new Error(
      `Grade encoding is locked for ${sectionKey} (${win.periodCode}): ${win.evaluated.label}. ${win.evaluated.reason}`
    );
    err.code = 'SUBMISSION_WINDOW_LOCKED';
    err.windowState = win.evaluated.state;
    throw err;
  }
  return win;
}

export function guardedUpdateGradebookScore(
  roleKey,
  entryId,
  periodId,
  componentId,
  scoreValue,
  { nowIso = new Date().toISOString(), actor = 'Capt. Ricardo Mendoza, MM' } = {}
) {
  const target = gradebookEntriesStore.find((e) => e.id === entryId);
  if (!target) {
    const err = new Error(`Gradebook entry "${entryId}" not found.`);
    err.code = 'GRADE_ENTRY_NOT_FOUND';
    throw err;
  }
  const win = assertFacultyCanEncodeWindow(roleKey, target.sectionKey, periodId, nowIso);
  const num = Math.max(0, Math.min(100, Number(scoreValue || 0)));
  const prevScore = target.periodScores?.[periodId]?.[componentId];

  gradebookEntriesStore = gradebookEntriesStore.map((e) => {
    if (e.id !== entryId) return e;
    const prevPer = e.periodScores?.[periodId] || {};
    const nextHistory =
      prevScore !== num
        ? [
            {
              timestamp: formatAuditStamp(nowIso),
              actor,
              note: `Updated ${win.periodCode} component ${componentId}: ${prevScore ?? '—'} → ${num}${
                win.evaluated.state === 'OPEN_LATE_AUTHORIZED' ? ' (Late Authorized)' : ''
              }.`,
            },
            ...(e.revisionHistory || []),
          ]
        : e.revisionHistory || [];
    return {
      ...e,
      periodScores: {
        ...e.periodScores,
        [periodId]: { ...prevPer, [componentId]: num },
      },
      revisionHistory: nextHistory,
    };
  });
  notify();
  return gradebookEntriesStore.find((e) => e.id === entryId);
}

// Legacy alias kept guarded under faculty role for backward compatibility
export function updateGradebookScore(entryId, periodId, componentId, scoreValue, roleKey = 'faculty') {
  return guardedUpdateGradebookScore(roleKey, entryId, periodId, componentId, scoreValue);
}

export function guardedUpdateConditionalGrade(
  roleKey,
  entryId,
  { conditionalStatus, conditionalReason, conditionalDeadline },
  { periodId = 'per-3', nowIso = new Date().toISOString(), actor = 'Capt. Ricardo Mendoza, MM' } = {}
) {
  const target = gradebookEntriesStore.find((e) => e.id === entryId);
  if (!target) {
    const err = new Error(`Gradebook entry "${entryId}" not found.`);
    err.code = 'GRADE_ENTRY_NOT_FOUND';
    throw err;
  }
  assertFacultyCanEncodeWindow(roleKey, target.sectionKey, periodId, nowIso);

  gradebookEntriesStore = gradebookEntriesStore.map((e) => {
    if (e.id !== entryId) return e;
    return {
      ...e,
      conditionalStatus,
      conditionalReason: conditionalReason || '',
      conditionalDeadline: conditionalDeadline || '',
      revisionHistory: [
        {
          timestamp: formatAuditStamp(nowIso),
          actor,
          note: `Conditional status -> ${conditionalStatus}: ${conditionalReason || 'Resolved'}`,
        },
        ...(e.revisionHistory || []),
      ],
    };
  });
  appendAuditEvent('GRADE_CONDITIONAL', 'Conditional Grade Updated', `Updated ${target.studentNumber} (${target.subjectCode}) -> ${conditionalStatus}.`);
  notify();
  return gradebookEntriesStore.find((e) => e.id === entryId);
}

export function updateConditionalGrade(entryId, payload, actor = 'Faculty', roleKey = 'faculty') {
  return guardedUpdateConditionalGrade(roleKey, entryId, payload, { actor });
}

export function guardedSubmitSectionGrades(
  roleKey,
  sectionKey,
  periodId,
  { nowIso = new Date().toISOString(), actor = 'Capt. Ricardo Mendoza, MM' } = {}
) {
  assertRolePermission(roleKey, 'submit:grades', 'submit section grades');
  const win = assertFacultyCanEncodeWindow(roleKey, sectionKey, periodId, nowIso);
  const stamp = formatAuditStamp(nowIso);
  const isLate = win.evaluated.state === 'OPEN_LATE_AUTHORIZED';

  let submittedCount = 0;
  gradebookEntriesStore = gradebookEntriesStore.map((e) => {
    if (e.sectionKey !== sectionKey) return e;
    submittedCount += 1;
    const nextPubStatus = e.publicationStatus === 'published' ? 'published' : 'submitted';
    return {
      ...e,
      publicationStatus: nextPubStatus,
      revisionHistory: [
        {
          timestamp: stamp,
          actor,
          note: `Submitted ${win.periodCode} grades (${isLate ? 'Late Submission Authorized' : 'On Time'}).`,
        },
        ...(e.revisionHistory || []),
      ],
    };
  });

  gradeSubmissionWindowsStore = gradeSubmissionWindowsStore.map((w) =>
    w.id === win.id
      ? {
          ...w,
          submissionStatus: 'Submitted',
          submittedAt: stamp,
          submittedBy: actor,
          reopenedByRegistrar: false,
          // Close single-use late authorization after submission while preserving audit log
          lateAuthorization: w.lateAuthorization
            ? { ...w.lateAuthorization, authorized: false, completedAt: stamp }
            : null,
        }
      : w
  );

  appendSubmissionAudit({
    timestamp: stamp,
    windowId: win.id,
    sectionKey,
    periodCode: win.periodCode,
    action: 'FACULTY_SUBMIT',
    actor,
    actorRole: roleKey,
    previousState: win.evaluated.state,
    newState: 'LOCKED_SUBMITTED',
    effectiveDeadline: win.evaluated.effectiveDeadline,
    reason: isLate
      ? `Submitted ${submittedCount} grade record(s) under Registrar late authorization.`
      : `Submitted ${submittedCount} grade record(s) before deadline.`,
  });
  appendAuditEvent(
    'GRADE_SUBMIT',
    'Section Grades Submitted',
    `${actor} submitted ${win.periodCode} grades for ${sectionKey} (${submittedCount} students).`
  );
  notify();
  return { submittedCount, window: getGradeSubmissionWindow(sectionKey, periodId, nowIso) };
}

export function guardedPublishGradebookEntries(
  roleKey,
  entryIds,
  actor = 'Capt. Ricardo Mendoza, MM',
  nowIso = new Date().toISOString()
) {
  assertRolePermission(roleKey, 'submit:grades', 'publish verified grades');
  const nowStr = formatAuditStamp(nowIso);
  const idSet = new Set(entryIds);
  gradebookEntriesStore = gradebookEntriesStore.map((e) => {
    if (!idSet.has(e.id)) return e;
    return {
      ...e,
      publicationStatus: 'published',
      publishedAt: nowStr,
      revisionHistory: [
        { timestamp: nowStr, actor, note: 'Published verified final grade to Student Portal.' },
        ...(e.revisionHistory || []),
      ],
    };
  });
  appendAuditEvent('GRADE_PUBLISH', 'Grades Published', `Published ${entryIds.length} final grade record(s) to Student Portal.`);
  notify();
}

export function publishGradebookEntries(entryIds, actor = 'Faculty', roleKey = 'faculty') {
  return guardedPublishGradebookEntries(roleKey, entryIds, actor);
}

export function guardedImportBatchGradeCsv(
  roleKey,
  sectionKey,
  csvText,
  { periodId = null, nowIso = new Date().toISOString(), actor = 'Capt. Ricardo Mendoza, MM' } = {}
) {
  assertRolePermission(roleKey, 'operate:grade_encoding', 'batch import student grades');
  const lines = String(csvText || '').trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) {
    return { imported: 0, errors: ['CSV must include a header row and at least one student grade row.'] };
  }

  // Pre-validate submission windows for every period referenced in the CSV (or selected periodId)
  const periodIds = gradingPolicyStore.periods.map((p) => p.id);
  const targetedPeriodIds = new Set();
  if (periodId) {
    targetedPeriodIds.add(periodId);
  } else {
    for (let i = 1; i < lines.length; i += 1) {
      const cols = lines[i].split(',').map((c) => c.trim());
      const periodIdx = Math.min(periodIds.length - 1, Math.max(0, Number(cols[2] || 1) - 1));
      targetedPeriodIds.add(periodIds[periodIdx]);
    }
  }
  for (const pid of targetedPeriodIds) {
    assertFacultyCanEncodeWindow(roleKey, sectionKey, pid, nowIso);
  }

  const errors = [];
  let imported = 0;

  for (let i = 1; i < lines.length; i += 1) {
    const cols = lines[i].split(',').map((c) => c.trim());
    const studentNo = cols[0];
    const target = gradebookEntriesStore.find(
      (e) => e.sectionKey === sectionKey && e.studentNumber === studentNo
    );
    if (!target) {
      errors.push(`Line ${i + 1}: Student "${studentNo}" not enrolled in ${sectionKey}.`);
      continue;
    }
    const numericVal = Number(cols[1]);
    if (Number.isNaN(numericVal) || numericVal < 0 || numericVal > 100) {
      errors.push(`Line ${i + 1}: Score "${cols[1]}" must be between 0 and 100.`);
      continue;
    }
    const periodIdx = periodId
      ? Math.max(0, periodIds.indexOf(periodId))
      : Math.min(periodIds.length - 1, Math.max(0, Number(cols[2] || 1) - 1));
    const per = gradingPolicyStore.periods[periodIdx];
    const updatedPerScores = {};
    per.components.forEach((c) => {
      updatedPerScores[c.id] = numericVal;
    });
    gradebookEntriesStore = gradebookEntriesStore.map((e) =>
      e.id === target.id
        ? {
            ...e,
            periodScores: { ...e.periodScores, [per.id]: updatedPerScores },
            revisionHistory: [
              {
                timestamp: formatAuditStamp(nowIso),
                actor,
                note: `Batch CSV imported ${per.code} score (${numericVal}).`,
              },
              ...(e.revisionHistory || []),
            ],
          }
        : e
    );
    imported += 1;
  }
  if (imported > 0) {
    appendAuditEvent('GRADE_BATCH_IMPORT', 'Batch Grade Import', `Imported ${imported} row(s) for ${sectionKey}.`);
    notify();
  }
  return { imported, errors };
}

export function importBatchGradeCsv(sectionKey, csvText, actor = 'Faculty', roleKey = 'faculty') {
  return guardedImportBatchGradeCsv(roleKey, sectionKey, csvText, { actor });
}

// ----------------------------------------------------------------------------
// CR-003: REGISTRAR-EXCLUSIVE GRADE SUBMISSION WINDOW CONTROLS
// (Registrar NEVER modifies student grades — strictly deadline/lock/late-auth)
// ----------------------------------------------------------------------------

function findWindowOrThrow(windowId) {
  const win = gradeSubmissionWindowsStore.find((w) => w.id === windowId);
  if (!win) {
    const err = new Error(`Submission window "${windowId}" not found.`);
    err.code = 'SUBMISSION_WINDOW_NOT_FOUND';
    throw err;
  }
  return win;
}

export function guardedSetSubmissionDeadline(
  roleKey,
  windowId,
  { newDeadline, reason = '', actor = 'Maria Santos (Registrar)', nowIso = new Date().toISOString() } = {}
) {
  assertRolePermission(roleKey, 'operate:grade_submission_control', 'update grade submission deadline');
  const win = findWindowOrThrow(windowId);
  const parsedMs = parseDeadlineMs(newDeadline);
  if (Number.isNaN(parsedMs)) {
    const err = new Error('A valid submission deadline date and time is required.');
    err.code = 'INVALID_DEADLINE';
    throw err;
  }
  const prevState = evaluateSubmissionWindowState(win, nowIso).state;

  gradeSubmissionWindowsStore = gradeSubmissionWindowsStore.map((w) =>
    w.id === windowId
      ? {
          ...w,
          baseDeadline: newDeadline,
          reopenedByRegistrar: w.submissionStatus === 'Submitted' ? w.reopenedByRegistrar : false,
        }
      : w
  );

  const updated = findWindowOrThrow(windowId);
  const nextEval = evaluateSubmissionWindowState(updated, nowIso);
  const stamp = formatAuditStamp(nowIso);

  appendSubmissionAudit({
    timestamp: stamp,
    windowId,
    sectionKey: win.sectionKey,
    periodCode: win.periodCode,
    action: 'SET_DEADLINE',
    actor,
    actorRole: roleKey,
    previousState: prevState,
    newState: nextEval.state,
    effectiveDeadline: nextEval.effectiveDeadline,
    reason: reason.trim() || `Deadline updated from ${win.baseDeadline} to ${newDeadline}.`,
  });
  appendAuditEvent(
    'GRADE_WINDOW_DEADLINE',
    'Submission Deadline Updated',
    `${win.sectionKey} (${win.periodCode}) deadline set to ${newDeadline} by ${actor}.`
  );
  notify();
  return { ...updated, evaluated: nextEval };
}

export function guardedLockSubmissionWindow(
  roleKey,
  windowId,
  { reason = '', actor = 'Maria Santos (Registrar)', nowIso = new Date().toISOString() } = {}
) {
  assertRolePermission(roleKey, 'operate:grade_submission_control', 'lock grade submission window');
  const win = findWindowOrThrow(windowId);
  const prevState = evaluateSubmissionWindowState(win, nowIso).state;
  const lockReason = reason.trim() || 'Manually locked by Registrar.';

  gradeSubmissionWindowsStore = gradeSubmissionWindowsStore.map((w) =>
    w.id === windowId
      ? {
          ...w,
          manualLockState: 'locked',
          lockReason,
        }
      : w
  );

  const updated = findWindowOrThrow(windowId);
  const nextEval = evaluateSubmissionWindowState(updated, nowIso);
  const stamp = formatAuditStamp(nowIso);

  appendSubmissionAudit({
    timestamp: stamp,
    windowId,
    sectionKey: win.sectionKey,
    periodCode: win.periodCode,
    action: 'LOCK',
    actor,
    actorRole: roleKey,
    previousState: prevState,
    newState: nextEval.state,
    effectiveDeadline: nextEval.effectiveDeadline,
    reason: lockReason,
  });
  appendAuditEvent(
    'GRADE_WINDOW_LOCK',
    'Submission Window Locked',
    `${win.sectionKey} (${win.periodCode}) locked by ${actor}: ${lockReason}`
  );
  notify();
  return { ...updated, evaluated: nextEval };
}

export function guardedUnlockSubmissionWindow(
  roleKey,
  windowId,
  { newDeadline = null, reason = '', actor = 'Maria Santos (Registrar)', nowIso = new Date().toISOString() } = {}
) {
  assertRolePermission(roleKey, 'operate:grade_submission_control', 'unlock grade submission window');
  const win = findWindowOrThrow(windowId);
  const prevState = evaluateSubmissionWindowState(win, nowIso).state;

  if (newDeadline) {
    const parsedMs = parseDeadlineMs(newDeadline);
    if (Number.isNaN(parsedMs)) {
      const err = new Error('Provided unlock deadline is invalid.');
      err.code = 'INVALID_DEADLINE';
      throw err;
    }
  }

  const unlockReason = reason.trim() || 'Unlocked by Registrar for faculty encoding/revision.';
  gradeSubmissionWindowsStore = gradeSubmissionWindowsStore.map((w) =>
    w.id === windowId
      ? {
          ...w,
          manualLockState: 'unlocked',
          lockReason: '',
          reopenedByRegistrar: true,
          baseDeadline: newDeadline || w.baseDeadline,
        }
      : w
  );

  const updated = findWindowOrThrow(windowId);
  const nextEval = evaluateSubmissionWindowState(updated, nowIso);
  const stamp = formatAuditStamp(nowIso);

  appendSubmissionAudit({
    timestamp: stamp,
    windowId,
    sectionKey: win.sectionKey,
    periodCode: win.periodCode,
    action: 'UNLOCK',
    actor,
    actorRole: roleKey,
    previousState: prevState,
    newState: nextEval.state,
    effectiveDeadline: nextEval.effectiveDeadline,
    reason: unlockReason,
  });
  appendAuditEvent(
    'GRADE_WINDOW_UNLOCK',
    'Submission Window Unlocked',
    `${win.sectionKey} (${win.periodCode}) unlocked by ${actor}: ${unlockReason}`
  );
  notify();
  return { ...updated, evaluated: nextEval };
}

export function guardedAuthorizeLateSubmission(
  roleKey,
  windowId,
  { extendedDeadline, reason, actor = 'Maria Santos (Registrar)', nowIso = new Date().toISOString() } = {}
) {
  assertRolePermission(roleKey, 'operate:grade_submission_control', 'authorize late grade submission');
  const win = findWindowOrThrow(windowId);
  const trimmedReason = String(reason || '').trim();
  if (trimmedReason.length < 5) {
    const err = new Error('Late submission authorization requires a written audit reason (at least 5 characters).');
    err.code = 'LATE_REASON_REQUIRED';
    throw err;
  }

  const nowMs = parseDeadlineMs(nowIso);
  const baseMs = parseDeadlineMs(win.baseDeadline);
  const extMs = parseDeadlineMs(extendedDeadline);
  if (Number.isNaN(extMs) || extMs <= nowMs || (!Number.isNaN(baseMs) && extMs <= baseMs)) {
    const err = new Error(
      'Extended deadline must be a valid future date/time strictly later than both the current time and the original deadline.'
    );
    err.code = 'INVALID_EXTENDED_DEADLINE';
    throw err;
  }

  const prevState = evaluateSubmissionWindowState(win, nowIso).state;
  const stamp = formatAuditStamp(nowIso);

  gradeSubmissionWindowsStore = gradeSubmissionWindowsStore.map((w) =>
    w.id === windowId
      ? {
          ...w,
          manualLockState: 'unlocked',
          lockReason: '',
          reopenedByRegistrar: true,
          lateAuthorization: {
            authorized: true,
            extendedDeadline,
            reason: trimmedReason,
            authorizedBy: actor,
            authorizedAt: stamp,
          },
        }
      : w
  );

  const updated = findWindowOrThrow(windowId);
  const nextEval = evaluateSubmissionWindowState(updated, nowIso);

  appendSubmissionAudit({
    timestamp: stamp,
    windowId,
    sectionKey: win.sectionKey,
    periodCode: win.periodCode,
    action: 'AUTHORIZE_LATE',
    actor,
    actorRole: roleKey,
    previousState: prevState,
    newState: nextEval.state,
    effectiveDeadline: extendedDeadline,
    reason: trimmedReason,
  });
  appendAuditEvent(
    'GRADE_LATE_AUTH',
    'Late Grade Submission Authorized',
    `${win.sectionKey} (${win.periodCode}) extended to ${extendedDeadline} by ${actor} — Reason: ${trimmedReason}`
  );
  notify();
  return { ...updated, evaluated: nextEval };
}

export function guardedBulkSubmissionWindowControl(
  roleKey,
  windowIds,
  { action, newDeadline = null, extendedDeadline = null, reason = '', actor = 'Maria Santos (Registrar)', nowIso = new Date().toISOString() } = {}
) {
  assertRolePermission(roleKey, 'operate:grade_submission_control', 'bulk manage grade submission windows');
  const uniqueIds = Array.from(new Set(windowIds || [])).filter(Boolean);
  if (uniqueIds.length === 0) {
    const err = new Error('Select at least one section/period submission window for bulk control.');
    err.code = 'NO_WINDOWS_SELECTED';
    throw err;
  }

  // Atomic pre-validation before mutating any window
  const targets = uniqueIds.map((id) => findWindowOrThrow(id));
  if (action === 'set_deadline') {
    if (Number.isNaN(parseDeadlineMs(newDeadline))) {
      const err = new Error('Bulk deadline update requires a valid date/time.');
      err.code = 'INVALID_DEADLINE';
      throw err;
    }
  } else if (action === 'authorize_late') {
    if (String(reason || '').trim().length < 5) {
      const err = new Error('Bulk late submission authorization requires a written audit reason (at least 5 characters).');
      err.code = 'LATE_REASON_REQUIRED';
      throw err;
    }
    const nowMs = parseDeadlineMs(nowIso);
    const extMs = parseDeadlineMs(extendedDeadline);
    if (Number.isNaN(extMs) || extMs <= nowMs) {
      const err = new Error('Bulk extended deadline must be a valid future date/time.');
      err.code = 'INVALID_EXTENDED_DEADLINE';
      throw err;
    }
    for (const win of targets) {
      const baseMs = parseDeadlineMs(win.baseDeadline);
      if (!Number.isNaN(baseMs) && extMs <= baseMs) {
        const err = new Error(
          `Extended deadline (${extendedDeadline}) must be later than existing deadline (${win.baseDeadline}) for ${win.sectionKey} (${win.periodCode}).`
        );
        err.code = 'INVALID_EXTENDED_DEADLINE';
        throw err;
      }
    }
  } else if (action !== 'lock' && action !== 'unlock') {
    const err = new Error(`Unsupported bulk control action "${action}".`);
    err.code = 'INVALID_BULK_ACTION';
    throw err;
  }

  const updatedWindows = [];
  for (const id of uniqueIds) {
    if (action === 'set_deadline') {
      updatedWindows.push(guardedSetSubmissionDeadline(roleKey, id, { newDeadline, reason, actor, nowIso }));
    } else if (action === 'lock') {
      updatedWindows.push(guardedLockSubmissionWindow(roleKey, id, { reason, actor, nowIso }));
    } else if (action === 'unlock') {
      updatedWindows.push(guardedUnlockSubmissionWindow(roleKey, id, { newDeadline, reason, actor, nowIso }));
    } else if (action === 'authorize_late') {
      updatedWindows.push(guardedAuthorizeLateSubmission(roleKey, id, { extendedDeadline, reason, actor, nowIso }));
    }
  }

  appendAuditEvent(
    'GRADE_BULK_CONTROL',
    `Bulk Window Action (${action.toUpperCase()})`,
    `Applied "${action}" across ${updatedWindows.length} submission window(s) by ${actor}.`
  );
  return { count: updatedWindows.length, windows: updatedWindows };
}

// ============================================================================
// BATCH 2: ADMISSION REVIEW, PHYSICAL EXAM/BMI (CLN), ENROLLMENT QUEUE, LMS & SCHOOL ID
// ============================================================================

let applicantReviewsStore = [
  {
    id: 'APP-2026-00412',
    fullName: 'Alex Gabriel Santos',
    campusId: 'cmp-main',
    program: 'BS Marine Transportation (BSMT)',
    classification: 'Maritime Cadet',
    examScore: '84.0% (Passed)',
    aptitudeDisposition: 'Recommended for Maritime Program',
    overallStatus: 'In Review',
    biodataComplete: true,
    email: 'a.santos@applicant.scmbt.edu.ph',
    mobile: '0917-554-1920',
    previousSchool: 'Calapan National High School',
    documents: [
      { code: 'SF9', label: 'High School Card (SF 9 / Form 138)', status: 'Verified', remark: 'Original dry seal verified' },
      { code: 'PSA', label: 'PSA Birth Certificate', status: 'Verified', remark: 'Clear copy matched' },
      { code: 'GMC', label: 'Certificate of Good Moral Character', status: 'Pending Review', remark: '' },
      { code: 'PHOTO', label: '2×2 Formal ID Photo (White Background)', status: 'Verified', remark: 'Compliant' },
      { code: 'ISHIHARA', label: 'Color Vision / Ishihara Screening', status: 'Pending Review', remark: '' },
    ],
    physicalExam: {
      heightCm: 171,
      weightKg: 66,
      bloodPressure: '118/76 mmHg',
      ishiharaResult: 'Normal Color Vision',
      medicalClearance: 'Fit for Maritime Enrollment',
      examinedBy: 'Dr. L. Magbanua, MD (Clinic — CLN Preview)',
      examinedAt: '2025-11-22',
      clinicalNotesRestricted: 'No cardiopulmonary restrictions; vision 20/20 OU.',
    },
  },
  {
    id: 'APP-2026-00419',
    fullName: 'Gabriel Luis Navarro',
    campusId: 'cmp-main',
    program: 'BS Marine Engineering (BSMarE)',
    classification: 'Maritime Cadet',
    examScore: '78.0% (Passed)',
    aptitudeDisposition: 'Recommended for Maritime Program',
    overallStatus: 'For Revision',
    biodataComplete: true,
    email: 'g.navarro@applicant.scmbt.edu.ph',
    mobile: '0918-882-3310',
    previousSchool: 'Oriental Mindoro National High School',
    documents: [
      { code: 'SF9', label: 'High School Card (SF 9 / Form 138)', status: 'Rejected', remark: 'Missing Grade 12 2nd semester grades' },
      { code: 'PSA', label: 'PSA Birth Certificate', status: 'Verified', remark: '' },
      { code: 'GMC', label: 'Certificate of Good Moral Character', status: 'Verified', remark: '' },
      { code: 'PHOTO', label: '2×2 Formal ID Photo (White Background)', status: 'Verified', remark: '' },
      { code: 'ISHIHARA', label: 'Color Vision / Ishihara Screening', status: 'Pending Review', remark: '' },
    ],
    physicalExam: {
      heightCm: 168,
      weightKg: 74,
      bloodPressure: '122/80 mmHg',
      ishiharaResult: 'Pending Clinic Verification',
      medicalClearance: 'Pending Clearance',
      examinedBy: 'Pending Clinic Sign-off',
      examinedAt: '—',
      clinicalNotesRestricted: 'Awaiting Ishihara confirmatory chart.',
    },
  },
  {
    id: 'APP-2026-00425',
    fullName: 'Sophia Mae Lim',
    campusId: 'cmp-subic',
    program: 'BS Customs Administration (BSCA)',
    classification: 'Regular Student',
    examScore: '91.0% (Passed)',
    aptitudeDisposition: 'Cleared for Admission',
    overallStatus: 'Accepted',
    biodataComplete: true,
    email: 's.lim@applicant.scmbt.edu.ph',
    mobile: '0917-220-7741',
    previousSchool: 'Subic Bay Colleges Senior High',
    documents: [
      { code: 'SF9', label: 'High School Card (SF 9 / Form 138)', status: 'Verified', remark: '' },
      { code: 'PSA', label: 'PSA Birth Certificate', status: 'Verified', remark: '' },
      { code: 'GMC', label: 'Certificate of Good Moral Character', status: 'Verified', remark: '' },
      { code: 'PHOTO', label: '2×2 Formal ID Photo (White Background)', status: 'Verified', remark: '' },
    ],
    physicalExam: {
      heightCm: 160,
      weightKg: 54,
      bloodPressure: '112/72 mmHg',
      ishiharaResult: 'Not Required (Non-Maritime)',
      medicalClearance: 'Fit for Enrollment',
      examinedBy: 'Dr. L. Magbanua, MD (Clinic — CLN Preview)',
      examinedAt: '2025-11-24',
      clinicalNotesRestricted: 'Cleared for standard collegiate enrollment.',
    },
  },
];

let continuingRequestsQueue = [
  {
    id: 'ENR-REQ-2025-0101',
    studentNumber: 'SCMBT-2024-0891',
    studentName: 'Juan Dela Cruz',
    program: 'BS Marine Transportation (BSMT)',
    termLabel: 'AY 2025–2026 • 1st Semester',
    clearanceStatus: 'Cleared (5/5 Offices)',
    medicalStatus: 'Fit for Maritime Enrollment',
    submittedAt: '2025-11-25',
    status: 'Submitted',
    remarks: 'Regular load — requesting morning simulator block',
  },
  {
    id: 'ENR-REQ-2025-0102',
    studentNumber: 'SCMBT-2024-0902',
    studentName: 'Maria Clara Reyes',
    program: 'BS Marine Transportation (BSMT)',
    termLabel: 'AY 2025–2026 • 1st Semester',
    clearanceStatus: 'Cleared (5/5 Offices)',
    medicalStatus: 'Fit for Maritime Enrollment',
    submittedAt: '2025-11-26',
    status: 'In Review',
    remarks: 'Dean’s List priority slot verification',
  },
  {
    id: 'ENR-REQ-2025-0103',
    studentNumber: 'SCMBT-2024-0930',
    studentName: 'Carlo Mendoza',
    program: 'BS Marine Engineering (BSMarE)',
    termLabel: 'AY 2025–2026 • 1st Semester',
    clearanceStatus: 'Hold (Library Pending)',
    medicalStatus: 'Fit for Maritime Enrollment',
    submittedAt: '2025-11-26',
    status: 'Submitted',
    remarks: 'Continuing 2nd year engine cadet',
  },
];

let postEnrollmentStore = STUDENTS_DIRECTORY.map((st, idx) => ({
  studentNumber: st.studentNumber,
  fullName: st.fullName,
  programCode: st.programCode,
  sectionName: st.sectionName,
  classification: st.classification,
  corStatus: idx < 5 ? 'Confirmed & Issued' : 'Pending Confirmation',
  lmsAccountEmail: `${st.studentNumber.toLowerCase()}@lms.scmbt.edu.ph`,
  lmsProvisionStatus: idx < 3 ? 'Provisioned' : idx < 5 ? 'Pending Provisioning' : 'Awaiting COR',
  lmsSubjectsCount: idx < 3 ? 6 : 0,
  lmsSubjectsList:
    idx < 3
      ? ['NAV 102 — Terrestrial Navigation 2', 'SEAM 102 — Ship Handling & Seamanship 2', 'MARLAW 101 — Maritime Law']
      : [],
  schoolIdNumber: `ID-${st.studentNumber}`,
  schoolIdStatus: idx < 2 ? 'Issued & Validated' : idx < 5 ? 'Ready for Validation' : 'For Printing',
  validatedTerm: idx < 2 ? 'AY 2024–2025 • 2nd Sem' : '—',
}));

export function getApplicantReviews() {
  return [...applicantReviewsStore];
}

export function updateApplicantDocumentStatus(applicantId, docCode, status, remark = '') {
  applicantReviewsStore = applicantReviewsStore.map((app) => {
    if (app.id !== applicantId) return app;
    return {
      ...app,
      documents: app.documents.map((d) =>
        d.code === docCode ? { ...d, status, remark } : d
      ),
    };
  });
  notify();
}

export function updateApplicantDisposition(applicantId, overallStatus) {
  applicantReviewsStore = applicantReviewsStore.map((app) =>
    app.id === applicantId ? { ...app, overallStatus } : app
  );
  appendAuditEvent('ADMISSION_REVIEW', 'Applicant Disposition Updated', `${applicantId} marked ${overallStatus}.`);
  notify();
}

export function updateApplicantPhysicalExam(applicantId, examPatch) {
  applicantReviewsStore = applicantReviewsStore.map((app) => {
    if (app.id !== applicantId) return app;
    return {
      ...app,
      physicalExam: {
        ...app.physicalExam,
        ...examPatch,
        examinedAt: new Date().toISOString().slice(0, 10),
      },
    };
  });
  appendAuditEvent('PHYSICAL_EXAM', 'Medical Eligibility Updated', `${applicantId} clearance -> ${examPatch.medicalClearance}.`);
  notify();
}

export function getContinuingEnrollmentQueue() {
  const portalReqs = getEnrollmentRequests().map((r) => ({
    id: r.id,
    studentNumber: r.studentNumber,
    studentName: 'Juan Dela Cruz',
    program: 'BS Marine Transportation (BSMT)',
    termLabel: r.termLabel,
    clearanceStatus: 'Cleared (5/5 Offices)',
    medicalStatus: 'Fit for Maritime Enrollment',
    submittedAt: r.submittedAt,
    status: r.status,
    remarks: r.remarks,
  }));
  const seen = new Set(continuingRequestsQueue.map((x) => x.id));
  return [...continuingRequestsQueue, ...portalReqs.filter((p) => !seen.has(p.id))];
}

export function updateContinuingRequestStatus(requestId, status) {
  continuingRequestsQueue = continuingRequestsQueue.map((r) =>
    r.id === requestId ? { ...r, status } : r
  );
  appendAuditEvent('ENROLLMENT_REQUEST', 'Request Processed', `${requestId} -> ${status}.`);
  notify();
}

export function getPostEnrollmentRecords() {
  return [...postEnrollmentStore];
}

export function provisionStudentLms(studentNumber) {
  postEnrollmentStore = postEnrollmentStore.map((r) =>
    r.studentNumber === studentNumber
      ? {
          ...r,
          lmsProvisionStatus: 'Provisioned',
          lmsSubjectsCount: 6,
          lmsSubjectsList: [
            'NAV 102 — Terrestrial Navigation 2',
            'SEAM 102 — Ship Handling & Seamanship 2',
            'MARLAW 101 — Maritime Law & Conventions',
          ],
        }
      : r
  );
  appendAuditEvent('LMS_PROVISION', 'LMS Account & Subjects Synced', `Provisioned LMS for ${studentNumber}.`);
  notify();
}

export function updateSchoolIdStatus(studentNumber, nextStatus) {
  postEnrollmentStore = postEnrollmentStore.map((r) =>
    r.studentNumber === studentNumber
      ? {
          ...r,
          schoolIdStatus: nextStatus,
          validatedTerm: nextStatus === 'Issued & Validated' ? 'AY 2024–2025 • 2nd Sem' : r.validatedTerm,
        }
      : r
  );
  appendAuditEvent('SCHOOL_ID', 'School ID Status Updated', `${studentNumber} ID -> ${nextStatus}.`);
  notify();
}

// ============================================================================
// BATCH 3: PROMISSORY NOTES, EXAM PERMITS (LINKED TO QR), RECEIPT RELEASE & CORRECTIONS
// ============================================================================

let examPermitPolicyStore = {
  status: 'draft_illustrative', // D-04 pending client confirmation
  allowPromissoryOverride: true,
  provisionalValidityDays: 14,
  thresholds: [
    { periodCode: 'PRELIM', label: 'Preliminary Exam', requiredPaidPercent: 45 },
    { periodCode: 'MIDTERM', label: 'Midterm Exam', requiredPaidPercent: 70 },
    { periodCode: 'FINAL', label: 'Final Exam', requiredPaidPercent: 100 },
  ],
};

let promissoryNotesStore = [
  {
    id: 'PN-2025-0014',
    studentNumber: 'SCMBT-2024-0891',
    studentName: 'Juan Dela Cruz',
    programCode: 'BSMT',
    examPeriod: 'Midterm Examination',
    currentBalance: 14500,
    requestedAmount: 7500,
    dueDate: '2025-04-30',
    reason: 'Remittance schedule from maritime sponsor arrives end of month.',
    status: 'Pending Evaluation', // 'Pending Evaluation' | 'Evaluated (Recommended)' | 'Approved' | 'Rejected'
    evaluatedBy: null,
    approvedBy: null,
    remarks: '',
  },
  {
    id: 'PN-2025-0015',
    studentNumber: 'SCMBT-2024-0914',
    studentName: 'Mark Anthony Bautista',
    programCode: 'BSMT',
    examPeriod: 'Midterm Examination',
    currentBalance: 18200,
    requestedAmount: 9000,
    dueDate: '2025-04-28',
    reason: 'Family medical expense — requesting 14-day provisional exam permit.',
    status: 'Evaluated (Recommended)',
    evaluatedBy: 'E. Cruz, CPA (Accounting)',
    approvedBy: null,
    remarks: 'Within illustrative 50% balance deferral cap; awaiting approver sign-off.',
  },
];

let examPermitsStore = [
  {
    id: 'EP-2025-8801',
    qrToken: 'NAVIS-EP-2025-8801-0891',
    studentNumber: 'SCMBT-2024-0891',
    studentName: 'Juan Dela Cruz',
    programCode: 'BSMT',
    examPeriod: 'PRELIM',
    permitType: 'Normal Payment',
    issuedAt: '2025-02-18',
    expiresAt: '2025-03-05',
    status: 'Active',
    verifiedByFaculty: 'Capt. Ricardo Mendoza, MM (2025-02-20 08:05)',
  },
  {
    id: 'EP-2025-8802',
    qrToken: 'NAVIS-EP-2025-8802-0902',
    studentNumber: 'SCMBT-2024-0902',
    studentName: 'Maria Clara Reyes',
    programCode: 'BSMT',
    examPeriod: 'PRELIM',
    permitType: 'Normal Payment',
    issuedAt: '2025-02-18',
    expiresAt: '2025-03-05',
    status: 'Active',
    verifiedByFaculty: null,
  },
  {
    id: 'EP-2025-8803',
    qrToken: 'NAVIS-EP-2025-8803-0914',
    studentNumber: 'SCMBT-2024-0914',
    studentName: 'Mark Anthony Bautista',
    programCode: 'BSMT',
    examPeriod: 'PRELIM',
    permitType: 'Promissory Note (Provisional)',
    issuedAt: '2025-02-19',
    expiresAt: '2025-03-02',
    status: 'Active',
    verifiedByFaculty: null,
  },
];

let receiptReleaseStatusMap = {};

let financialCorrectionsStore = [
  {
    id: 'FCR-2025-0008',
    targetType: 'Official Receipt',
    targetReference: 'OR-2024-014128',
    studentNumber: 'SCMBT-2024-0891',
    correctionKind: 'Adjustment',
    amountDelta: -500,
    reason: 'Duplicate miscellaneous posting identified during end-of-day cashier reconciliation.',
    requesterRole: 'cashier',
    requesterName: 'Ms. Clarissa Dizon (Cashier)',
    approverRole: null,
    approverName: null,
    status: 'Pending Independent Approval',
    createdAt: '2025-11-26',
  },
];

export function getExamPermitPolicy() {
  return examPermitPolicyStore;
}

export function updateExamPermitPolicy(patch) {
  examPermitPolicyStore = { ...examPermitPolicyStore, ...patch };
  appendAuditEvent('EXAM_PERMIT_POLICY', 'Exam Permit Policy Updated (Illustrative)', 'Updated exam permit payment thresholds.');
  notify();
}

export function getAllPromissoryNotes() {
  const portalNotes = getPromissoryNoteRequests().map((p) => ({
    id: p.id,
    studentNumber: p.studentNumber,
    studentName: 'Juan Dela Cruz',
    programCode: 'BSMT',
    examPeriod: p.examPeriod,
    currentBalance: 14500,
    requestedAmount: Number(p.requestedAmount || 0),
    dueDate: '2025-05-15',
    reason: p.reason,
    status: 'Pending Evaluation',
    evaluatedBy: null,
    approvedBy: null,
    remarks: '',
  }));
  const seen = new Set(promissoryNotesStore.map((x) => x.id));
  return [...promissoryNotesStore, ...portalNotes.filter((p) => !seen.has(p.id))];
}

export function updatePromissoryNoteStatus(pnId, nextStatus, actorName, remarks = '') {
  promissoryNotesStore = promissoryNotesStore.map((pn) => {
    if (pn.id !== pnId) return pn;
    return {
      ...pn,
      status: nextStatus,
      evaluatedBy: nextStatus.includes('Evaluated') ? actorName : pn.evaluatedBy,
      approvedBy: nextStatus === 'Approved' ? actorName : pn.approvedBy,
      remarks: remarks || pn.remarks,
    };
  });
  appendAuditEvent('PROMISSORY_NOTE', `Promissory Note ${nextStatus}`, `${pnId} updated by ${actorName}.`);
  notify();
}

export function getExamPermits() {
  return [...examPermitsStore];
}

export function issueExamPermit({ studentNumber, studentName, programCode, examPeriod, permitType }) {
  const id = `EP-2025-${String(8804 + examPermitsStore.length).padStart(4, '0')}`;
  const created = {
    id,
    qrToken: `NAVIS-${id}-${studentNumber.slice(-4)}`,
    studentNumber,
    studentName,
    programCode,
    examPeriod,
    permitType,
    issuedAt: new Date().toISOString().slice(0, 10),
    expiresAt: '2025-06-10',
    status: 'Active',
    verifiedByFaculty: null,
  };
  examPermitsStore = [created, ...examPermitsStore];
  appendAuditEvent('EXAM_PERMIT', 'Exam Permit Issued', `Issued ${id} (${permitType}) for ${studentNumber}.`);
  notify();
  return created;
}

export function verifyExamPermitByQuery(query, facultyName = 'Capt. Ricardo Mendoza, MM') {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return { found: false, message: 'Enter a Permit ID, QR Token, or Student Number to verify.' };
  const match = examPermitsStore.find(
    (p) =>
      p.qrToken.toLowerCase() === q ||
      p.id.toLowerCase() === q ||
      p.studentNumber.toLowerCase() === q
  );
  if (!match) {
    return { found: false, message: `No active Exam Permit found for "${query}". Student requires Cashier/Accounting clearance.` };
  }
  const stamp = `${facultyName} (${new Date().toISOString().slice(0, 16).replace('T', ' ')})`;
  examPermitsStore = examPermitsStore.map((p) =>
    p.id === match.id ? { ...p, verifiedByFaculty: stamp } : p
  );
  notify();
  return { found: true, permit: { ...match, verifiedByFaculty: stamp } };
}

export function getReceiptsWithReleaseStatus() {
  return getOfficialReceipts().map((r) => ({
    ...r,
    releaseStatus: receiptReleaseStatusMap[r.receiptNumber] || 'Pending Release',
  }));
}

export function updateReceiptReleaseStatus(receiptNumber, nextStatus) {
  receiptReleaseStatusMap = { ...receiptReleaseStatusMap, [receiptNumber]: nextStatus };
  appendAuditEvent('RECEIPT_RELEASE', 'Receipt Release Updated', `${receiptNumber} -> ${nextStatus}.`);
  notify();
}

export function getFinancialCorrections() {
  return [...financialCorrectionsStore];
}

export function submitFinancialCorrection({ targetType, targetReference, studentNumber, correctionKind, amountDelta, reason, requesterRole, requesterName }) {
  const created = {
    id: `FCR-2025-${String(financialCorrectionsStore.length + 9).padStart(4, '0')}`,
    targetType,
    targetReference,
    studentNumber,
    correctionKind,
    amountDelta: Number(amountDelta),
    reason,
    requesterRole,
    requesterName,
    approverRole: null,
    approverName: null,
    status: 'Pending Independent Approval',
    createdAt: new Date().toISOString().slice(0, 10),
  };
  financialCorrectionsStore = [created, ...financialCorrectionsStore];
  appendAuditEvent('FINANCIAL_CORRECTION', 'Correction Requested', `${created.id} requested by ${requesterName}.`);
  notify();
  return created;
}

export function decideFinancialCorrection(correctionId, { decision, approverRole, approverName }) {
  const target = financialCorrectionsStore.find((c) => c.id === correctionId);
  if (!target) throw new Error('Financial correction request not found.');
  // Strict dual-control check (mirrors Migration 0013 CHECK requester_user_id <> approver_user_id)
  if (target.requesterRole === approverRole) {
    throw new Error('Dual-control violation: the requesting role cannot approve its own financial correction.');
  }
  financialCorrectionsStore = financialCorrectionsStore.map((c) =>
    c.id === correctionId
      ? { ...c, status: decision, approverRole, approverName }
      : c
  );
  appendAuditEvent('FINANCIAL_CORRECTION', `Correction ${decision}`, `${correctionId} ${decision} by ${approverName} (dual-control verified).`);
  notify();
}

export function getStudentStatementSummary(studentNumber) {
  const student = STUDENTS_DIRECTORY.find((s) => s.studentNumber === studentNumber) || STUDENTS_DIRECTORY[0];
  const asm = getAssessments().find((a) => a.cadetNumber === student.studentNumber) || getAssessments()[0];
  const targeted = getTargetedChargesForStudent(student.studentNumber);
  const targetedTotal = targeted.reduce((s, t) => s + Number(t.amount || 0), 0);
  const totalAssessment = Number(asm?.totalAssessment || 26500) + targetedTotal;
  const paidAmount = Number(asm?.paidAmount || 10000);
  return {
    student,
    assessmentNumber: asm?.assessmentNumber || 'ASM-2024-0891',
    academicTerm: 'AY 2024–2025 • 2nd Semester',
    tuitionFee: Number(asm?.tuitionFee || 16900),
    labFee: Number(asm?.laboratoryFee || 3500),
    otherCharges: Number(asm?.miscellaneousFees || 5600),
    installmentCharge: Number(asm?.installmentCharge || 500),
    targetedCharges: targeted,
    targetedTotal,
    totalAssessment,
    paidAmount,
    balanceDue: Math.max(0, totalAssessment - paidAmount),
  };
}

// ============================================================================
// BATCH 4: PASS/FAIL CRITERIA, CURRICULUM APPROVAL & OFFICIAL TRANSCRIPTS
// ============================================================================

let curriculumGovernanceStore = {
  passFailCriteria: {
    status: 'draft_illustrative',
    minPassingPercent: 75,
    minPassingGradePoint: 3.0,
    maxIncCompletionDays: 30,
    probationFailureThresholdPercent: 30,
    dismissalFailureThresholdPercent: 50,
    maritimeCoreStrictPass: true,
  },
  curriculaQueue: PUBLISHED_CURRICULA_CATALOG.map((c, idx) => ({
    id: `curr-gov-${idx + 1}`,
    code: c.code,
    programName: c.programName,
    revision: c.effectiveYear || '2026 Revision',
    totalUnits: c.totalUnits,
    submittedBy: 'Atty. F. Morales (Registrar)',
    deanReviewStatus: idx === 0 ? 'Endorsed by Dean' : 'Pending Dean Review',
    approvalStatus: idx === 0 ? 'Published' : 'Pending EVP Approval',
    approvedBy: idx === 0 ? 'Dr. R. Soriano (EVP)' : null,
    subjects: c.subjects || [],
  })),
};

let transcriptPolicyStore = {
  status: 'draft_illustrative', // D-05 pending client confirmation
  feePerCopyPhp: 350,
  requireFullClearance: true,
  processingSlaWorkingDays: 5,
  releaseChannels: ['Registrar Counter Pickup', 'Authorized Representative (with SPA)', 'Courier Delivery (Fee Separate)'],
};

let officialTranscriptQueueStore = [
  {
    id: 'TOR-REQ-2025-0041',
    studentNumber: 'SCMBT-2024-0891',
    studentName: 'Juan Dela Cruz',
    program: 'BS Marine Transportation (BSMT)',
    purpose: 'MARINA / Shipping Company Cadetship Evaluation',
    copies: 2,
    feeAmount: 700,
    releaseChannel: 'Registrar Counter Pickup',
    status: 'Processing', // 'Submitted' | 'For Payment' | 'Paid' | 'Processing' | 'Ready for Release' | 'Released' | 'Rejected'
    documentNumber: 'SCMBT-TOR-2025-0041',
    verificationHash: 'SHA256:9F4A2C...81E3',
    submittedAt: '2025-11-24',
  },
  {
    id: 'TOR-REQ-2025-0042',
    studentNumber: 'SCMBT-2024-0902',
    studentName: 'Maria Clara Reyes',
    program: 'BS Marine Transportation (BSMT)',
    purpose: 'CHED Scholarship Renewal',
    copies: 1,
    feeAmount: 350,
    releaseChannel: 'Registrar Counter Pickup',
    status: 'Submitted',
    documentNumber: null,
    verificationHash: null,
    submittedAt: '2025-11-26',
  },
];

export function getCurriculumGovernance() {
  return curriculumGovernanceStore;
}

export function updatePassFailCriteria(patch) {
  curriculumGovernanceStore = {
    ...curriculumGovernanceStore,
    passFailCriteria: { ...curriculumGovernanceStore.passFailCriteria, ...patch },
  };
  appendAuditEvent('PASS_FAIL_CRITERIA', 'Pass/Fail Criteria Updated (Illustrative)', 'Updated institutional pass/fail & retention rules.');
  notify();
}

export function updateCurriculumApprovalStatus(currId, { approvalStatus, approvedBy }) {
  curriculumGovernanceStore = {
    ...curriculumGovernanceStore,
    curriculaQueue: curriculumGovernanceStore.curriculaQueue.map((c) =>
      c.id === currId ? { ...c, approvalStatus, approvedBy: approvedBy || c.approvedBy } : c
    ),
  };
  appendAuditEvent('CURRICULUM_APPROVAL', `Curriculum ${approvalStatus}`, `Curriculum ${currId} marked ${approvalStatus}.`);
  notify();
}

export function getTranscriptPolicy() {
  return transcriptPolicyStore;
}

export function updateTranscriptPolicy(patch) {
  transcriptPolicyStore = { ...transcriptPolicyStore, ...patch };
  appendAuditEvent('TRANSCRIPT_POLICY', 'Transcript Policy Updated (Illustrative)', 'Updated transcript fees & release channels.');
  notify();
}

export function getOfficialTranscriptQueue() {
  const portalReqs = getTranscriptRequests().map((t) => ({
    id: t.id,
    studentNumber: t.studentNumber,
    studentName: 'Juan Dela Cruz',
    program: 'BS Marine Transportation (BSMT)',
    purpose: t.purpose,
    copies: 1,
    feeAmount: transcriptPolicyStore.feePerCopyPhp,
    releaseChannel: 'Registrar Counter Pickup',
    status: t.status || 'Submitted',
    documentNumber: null,
    verificationHash: null,
    submittedAt: t.submittedAt,
  }));
  const seen = new Set(officialTranscriptQueueStore.map((x) => x.id));
  return [...officialTranscriptQueueStore, ...portalReqs.filter((p) => !seen.has(p.id))];
}

export function advanceTranscriptRequest(reqId, nextStatus) {
  officialTranscriptQueueStore = officialTranscriptQueueStore.map((r) => {
    if (r.id !== reqId) return r;
    const isIssuing = nextStatus === 'Ready for Release' || nextStatus === 'Released';
    return {
      ...r,
      status: nextStatus,
      documentNumber: isIssuing ? (r.documentNumber || `SCMBT-TOR-${reqId.slice(-4)}`) : r.documentNumber,
      verificationHash: isIssuing ? (r.verificationHash || `SHA256:${Math.random().toString(16).slice(2, 10).toUpperCase()}`) : r.verificationHash,
    };
  });
  appendAuditEvent('OFFICIAL_TRANSCRIPT', `Transcript ${nextStatus}`, `Request ${reqId} transitioned to ${nextStatus}.`);
  notify();
}

// ============================================================================
// BATCH 5: INSTITUTION PROFILE, CAMPUSES, DEPARTMENTS, USERS, POLICIES & AUDIT TRAIL
// ============================================================================

let institutionProfileStore = {
  legalName: 'Southwestern College of Maritime, Business and Technology, Inc.',
  shortName: 'SCMBT',
  chedInstitutionCode: '04088',
  marinaAccreditationNo: 'MARINA-MTI-2024-019',
  mainAddress: 'Quezon Drive, Calapan City, Oriental Mindoro, Philippines',
  contactEmail: 'registrar@scmbt.edu.ph',
  contactPhone: '(043) 288-5410',
  activeAcademicYear: 'AY 2024–2025',
  activeSemester: '2nd Semester',
};

let managedCampusesStore = CAMPUSES.map((c) => ({
  ...c,
  address: c.id === 'cmp-main' ? 'Calapan City, Oriental Mindoro' : 'Subic Bay Freeport Zone, Zambales',
  campusDirector: c.id === 'cmp-main' ? 'Dr. R. Soriano' : 'Capt. V. Alcantara, MM',
}));

let departmentsStore = [
  { id: 'dept-1', code: 'DECK', name: 'Deck Department (BSMT)', head: 'Capt. Ricardo Mendoza, MM', campusCode: 'MAIN', status: 'active' },
  { id: 'dept-2', code: 'ENG', name: 'Marine Engineering Department (BSMarE)', head: 'C/E Roberto Navarro', campusCode: 'MAIN', status: 'active' },
  { id: 'dept-3', code: 'CUST', name: 'Customs & Business Administration', head: 'Prof. Elena Villanueva, PhD', campusCode: 'MAIN', status: 'active' },
  { id: 'dept-4', code: 'REG', name: 'Office of the Registrar', head: 'Atty. F. Morales', campusCode: 'ALL', status: 'active' },
  { id: 'dept-5', code: 'FIN', name: 'Accounting & Cashiering Office', head: 'E. Cruz, CPA', campusCode: 'ALL', status: 'active' },
  { id: 'dept-6', code: 'GDN', name: 'Guidance & Testing Directorate', head: 'Maria Elena Santos, RPM', campusCode: 'ALL', status: 'active' },
  { id: 'dept-7', code: 'CLN', name: 'Campus Medical Clinic (Deferred Role CLN)', head: 'Dr. L. Magbanua, MD', campusCode: 'MAIN', status: 'active' },
  { id: 'dept-8', code: 'SA', name: 'Student Affairs & Corps of Cadets (Deferred Role SA)', head: 'Cmdr. D. Reyes', campusCode: 'MAIN', status: 'active' },
];

let managedUsersStore = [
  ...REGISTERED_USERS_DIRECTORY.map((u) => ({ ...u })),
  {
    id: 'usr-acct-01',
    employeeId: 'FIN-2019-0014',
    fullName: 'E. Cruz, CPA',
    email: 'e.cruz@scmbt.edu.ph',
    role: 'accounting_officer',
    department: 'Accounting Office',
    campusId: 'cmp-main',
    status: 'active',
  },
  {
    id: 'usr-evp-01',
    employeeId: 'EXEC-2016-0002',
    fullName: 'Dr. R. Soriano',
    email: 'r.soriano@scmbt.edu.ph',
    role: 'executive_vp',
    department: 'Office of the EVP',
    campusId: 'cmp-main',
    status: 'active',
  },
];

let policyConfirmationsStore = {
  minimumEnrollmentPayment: {
    decisionId: 'D-03',
    configType: 'TUITION_POLICY',
    label: 'Minimum Enrollment Payment Threshold',
    activationStatus: 'INACTIVE_PENDING_APPROVAL',
    illustrativeValue: '30% Downpayment (or PHP 5,000 minimum)',
    fields: { downpaymentPercent: 30, flatFloorPhp: 5000, allowScholarshipBypass: true },
  },
  promissoryNotePolicy: {
    decisionId: 'D-04',
    configType: 'PROMISSORY_NOTE_POLICY',
    label: 'Promissory Note Evaluation & Approval',
    activationStatus: 'INACTIVE_PENDING_APPROVAL',
    illustrativeValue: 'Max 50% balance deferral • 14-day grace • Approver TBD (Accounting / EVP)',
    fields: { maxDeferralPercent: 50, maxActivePerTerm: 2, graceDays: 14, approverRole: 'executive_vp (Proposed)' },
  },
  examPermitCriteria: {
    decisionId: 'D-04',
    configType: 'EXAM_PERMIT_POLICY',
    label: 'Exam Permit Release Payment Criteria',
    activationStatus: 'INACTIVE_PENDING_APPROVAL',
    illustrativeValue: 'Prelim 45% • Midterm 70% • Final 100% (or Approved PN)',
    fields: { prelimPercent: 45, midtermPercent: 70, finalPercent: 100, allowPnOverride: true },
  },
  transcriptPolicy: {
    decisionId: 'D-05',
    configType: 'TRANSCRIPT_REQUEST_POLICY',
    label: 'Official Transcript Fees & Release Channels',
    activationStatus: 'INACTIVE_PENDING_APPROVAL',
    illustrativeValue: 'PHP 350/copy • 5 working days SLA • Counter pickup + SPA',
    fields: { feePerCopyPhp: 350, slaDays: 5, requireClearance: true },
  },
  financialCorrectionPolicy: {
    decisionId: 'D-06',
    configType: 'FINANCIAL_CORRECTION_POLICY',
    label: 'Financial Correction Dual-Control Approval',
    activationStatus: 'INACTIVE_PENDING_APPROVAL',
    illustrativeValue: 'Mandatory dual-control (requester ≠ approver) • Void within 7 days',
    fields: { dualControlRequired: true, maxVoidDays: 7, approverRole: 'accounting_officer / executive_vp' },
  },
  gradingPolicy: {
    decisionId: 'WF-007',
    configType: 'GRADING_POLICY',
    label: 'Grade Composition & Submission Deadlines',
    activationStatus: 'INACTIVE_PENDING_APPROVAL',
    illustrativeValue: 'Configurable periods (30/30/40 default) • Passing 75.0% • 30-day INC window',
    fields: { passingNumeric: 75, incDays: 30, lockAfterPublish: true },
  },
  curriculumApprovalPolicy: {
    decisionId: 'WF-004',
    configType: 'CURRICULUM_APPROVAL_POLICY',
    label: 'Curriculum Approval & Publishing Chain',
    activationStatus: 'INACTIVE_PENDING_APPROVAL',
    illustrativeValue: 'Registrar Draft -> Dean Endorsement -> EVP Approval -> Published',
    fields: { requireDeanEndorsement: true, finalApprover: 'executive_vp' },
  },
};

let auditTrailStore = [
  { id: 'AUD-1001', timestamp: '2025-11-26 09:12', category: 'POLICY_SCHEMA', action: 'Schema Registered (Inactive)', actor: 'System Migration 0015', details: 'Registered 7 canonical V3 policy schemas (fail-closed pending owner confirmation).' },
  { id: 'AUD-1002', timestamp: '2025-11-26 10:05', category: 'ENROLLMENT', action: 'Subject Load Confirmed', actor: 'Atty. F. Morales (Registrar)', details: 'Confirmed NAV 102 and SEAM 102 for Juan Dela Cruz (SCMBT-2024-0891).' },
  { id: 'AUD-1003', timestamp: '2025-11-26 10:42', category: 'FINANCE', action: 'Official Receipt Issued', actor: 'Ms. Clarissa Dizon (Cashier)', details: 'Issued OR-2024-014128 (PHP 10,000.00) for ASM-2024-0891.' },
  { id: 'AUD-1004', timestamp: '2025-11-26 11:18', category: 'MIGRATION', action: 'Legacy Migration Staged', actor: 'Maria Elena Santos, RPM (Guidance)', details: 'Uploaded archived exam batch awaiting EVP approval (D-07).' },
];

export function appendAuditEvent(category, action, details, actor = 'Active Session User') {
  auditTrailStore = [
    {
      id: `AUD-${1005 + auditTrailStore.length}`,
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      category,
      action,
      actor,
      details,
    },
    ...auditTrailStore,
  ];
}

export function getInstitutionProfile() {
  return { ...institutionProfileStore };
}

export function updateInstitutionProfile(patch) {
  institutionProfileStore = { ...institutionProfileStore, ...patch };
  appendAuditEvent('INSTITUTION', 'Profile Updated', `Updated ${institutionProfileStore.shortName} institutional metadata.`);
  notify();
}

export function getManagedCampuses() {
  return [...managedCampusesStore];
}

export function addManagedCampus(payload) {
  const created = {
    id: `cmp-${Date.now()}`,
    code: String(payload.code || '').trim().toUpperCase(),
    name: String(payload.name || '').trim(),
    address: String(payload.address || '').trim(),
    campusDirector: String(payload.campusDirector || '').trim(),
    status: 'active',
  };
  managedCampusesStore = [...managedCampusesStore, created];
  appendAuditEvent('CAMPUS', 'Campus Added', `Added campus ${created.code} — ${created.name}.`);
  notify();
  return created;
}

export function getDepartments() {
  return [...departmentsStore];
}

export function addDepartment(payload) {
  const created = {
    id: `dept-${Date.now()}`,
    code: String(payload.code || '').trim().toUpperCase(),
    name: String(payload.name || '').trim(),
    head: String(payload.head || '').trim(),
    campusCode: payload.campusCode || 'MAIN',
    status: 'active',
  };
  departmentsStore = [...departmentsStore, created];
  appendAuditEvent('DEPARTMENT', 'Department Added', `Added department ${created.code} — ${created.name}.`);
  notify();
  return created;
}

export function getManagedUsers() {
  return [...managedUsersStore];
}

export function toggleManagedUserStatus(userId) {
  managedUsersStore = managedUsersStore.map((u) =>
    u.id === userId ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' } : u
  );
  appendAuditEvent('USER_MGMT', 'User Status Toggled', `Updated account status for ${userId}.`);
  notify();
}

export function getPolicyConfirmations() {
  return policyConfirmationsStore;
}

export function updatePolicyConfirmationDraft(key, nextFields, summaryText) {
  if (!policyConfirmationsStore[key]) return;
  policyConfirmationsStore = {
    ...policyConfirmationsStore,
    [key]: {
      ...policyConfirmationsStore[key],
      fields: { ...policyConfirmationsStore[key].fields, ...nextFields },
      illustrativeValue: summaryText || policyConfirmationsStore[key].illustrativeValue,
      // Explicitly remains INACTIVE_PENDING_APPROVAL until owner sign-off
      activationStatus: 'INACTIVE_PENDING_APPROVAL',
    },
  };
  appendAuditEvent('POLICY_DRAFT', `Draft Saved (${policyConfirmationsStore[key].configType})`, 'Saved illustrative policy draft (inactive pending owner approval).');
  notify();
}

export function getAuditTrail() {
  return [...auditTrailStore];
}
