import { hasRolePermission } from '../navigation/NavigationRegistry.js';
import {
  STUDENT_JUAN_DELA_CRUZ,
  PORTAL_APPLICANT_PROFILE,
  PUBLISHED_CURRICULA_CATALOG,
  getClearances,
  getAssessments,
  getOfficialReceipts,
  getEnrolledCadets,
  getEnrollmentRuns,
  getSubjectRecommendations,
  submitSubjectRecommendation,
  confirmSubjectRecommendation,
  returnSubjectRecommendation,
} from '../data/examMockData.js';

/**
 * Frontend Authorization & Domain Projection Service (NAVIS V3 — Prompt 02)
 *
 * IMPORTANT:
 * - Enforces frontend UI & domain guardrails only.
 * - Authoritative server & database security is enforced by PostgreSQL/Supabase RLS (Prompt 03).
 * - Uses synthetic in-memory data until Supabase services are connected in Prompt 03/04.
 */

export function isDemoRoleSwitchAllowed(env = import.meta.env) {
  return Boolean(env?.DEV && env?.VITE_ALLOW_DEMO_ROLE_SWITCH !== 'false');
}

export function assertRolePermission(roleKey, permissionCode, actionLabel = permissionCode) {
  if (!hasRolePermission(roleKey, permissionCode)) {
    const err = new Error(
      `Authorization denied: role "${roleKey}" is not permitted to perform "${actionLabel}" (${permissionCode}).`
    );
    err.code = 'FORBIDDEN_ROLE_ACTION';
    throw err;
  }
  return true;
}

/**
 * Subject Enrollment Authority Split (F21 / F22):
 * - student / applicant: NONE (strictly read-only confirmed subjects)
 * - evaluator: recommend only
 * - registrar: validate & confirm
 */
export function getSubjectLoadAuthority(roleKey) {
  if (hasRolePermission(roleKey, 'confirm:subject_load')) return 'confirm';
  if (hasRolePermission(roleKey, 'recommend:subject_load')) return 'recommend';
  return 'none';
}

export function guardedRecommendSubjectLoad(roleKey, payload) {
  assertRolePermission(roleKey, 'recommend:subject_load', 'recommend subjects and sections');
  return submitSubjectRecommendation(payload);
}

export function guardedConfirmSubjectLoad(roleKey, recommendationId, confirmedBy) {
  assertRolePermission(roleKey, 'confirm:subject_load', 'confirm subject enrollment');
  return confirmSubjectRecommendation(recommendationId, confirmedBy);
}

export function guardedReturnSubjectLoad(roleKey, recommendationId, reason) {
  assertRolePermission(roleKey, 'confirm:subject_load', 'return subject recommendation');
  return returnSubjectRecommendation(recommendationId, reason);
}

/**
 * Legacy Migration Authority (Owner Decision D-07):
 * - guidance: operate
 * - executive_vp: approve
 * - registrar: view status only
 */
export function getLegacyMigrationMode(roleKey) {
  if (hasRolePermission(roleKey, 'operate:legacy_migration')) return 'operate';
  if (hasRolePermission(roleKey, 'approve:legacy_migration')) return 'approve';
  if (hasRolePermission(roleKey, 'screen:legacy_migration:view')) return 'status_readonly';
  return 'denied';
}

/**
 * Published-Only Student Portal Projection (never exposes draft/unpublished grades)
 */
export function getStudentPortalProjection() {
  const student = STUDENT_JUAN_DELA_CRUZ;
  const studentNo = student.studentNumber;

  const publishedTerms = (student.academicHistory || [])
    .map((term) => ({
      ...term,
      subjects: (term.subjects || []).filter((s) => s.published === true),
    }))
    .filter((term) => term.subjects.length > 0);

  const publishedGradesFlat = publishedTerms.flatMap((t) =>
    t.subjects.map((s) => ({
      ...s,
      academicYear: t.academicYear,
      semester: t.semester,
    }))
  );

  const enrollmentRecord =
    getEnrolledCadets().find((c) => c.cadetNumber === studentNo) || null;
  const ownClearance =
    getClearances().find((c) => c.cadetNumber === studentNo) || null;
  const ownAssessments = getAssessments().filter(
    (a) => a.cadetNumber === studentNo
  );
  const ownReceipts = getOfficialReceipts().filter(
    (r) => r.cadetNumber === studentNo
  );
  const activeRun = getEnrollmentRuns()[0] || null;
  const latestRecommendation =
    getSubjectRecommendations().find((r) => r.studentNumber === studentNo) || null;
  const assignedCurriculum =
    PUBLISHED_CURRICULA_CATALOG.find((c) => c.code === student.curriculumCode) ||
    PUBLISHED_CURRICULA_CATALOG[0];

  return {
    student,
    enrollmentRecord,
    ownClearance,
    ownAssessments,
    ownReceipts,
    activeRun,
    latestRecommendation,
    publishedTerms,
    publishedGradesFlat,
    assignedCurriculum,
  };
}

/**
 * Scoped Applicant Portal Projection (released outcomes & published curricula only)
 */
export function getApplicantPortalProjection() {
  const activeRun = getEnrollmentRuns()[0] || null;
  return {
    applicant: PORTAL_APPLICANT_PROFILE,
    activeRun,
    publishedCurricula: PUBLISHED_CURRICULA_CATALOG,
  };
}
