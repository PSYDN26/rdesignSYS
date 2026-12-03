-- ============================================================================
-- NAVIS EIMS V2.0 — MIGRATION 0009
-- Bolt Cloud / Supabase Row-Level Security (RLS) Helpers & Baseline Policies
-- Enforces Multi-Campus Tenant Isolation, Student Self-Access,
-- Answer-Key Lockdown, and Restricted Medical / Psychological Access
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. AUTH CONTEXT HELPER FUNCTIONS (BOLT CLOUD / SUPABASE + STANDALONE PG SAFE)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION navis_current_user_id()
RETURNS UUID
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
AS $$
DECLARE
  v_auth_uid UUID;
  v_user_id UUID;
BEGIN
  -- 1. Try custom session GUC (used by backend services & automated tests)
  BEGIN
    v_user_id := NULLIF(current_setting('app.current_user_id', true), '')::UUID;
    IF v_user_id IS NOT NULL THEN
      RETURN v_user_id;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    v_user_id := NULL;
  END;

  -- 2. Fallback to Bolt Cloud / Supabase JWT sub claim
  BEGIN
    v_auth_uid := NULLIF(current_setting('request.jwt.claim.sub', true), '')::UUID;
    IF v_auth_uid IS NOT NULL THEN
      SELECT id INTO v_user_id FROM users WHERE auth_user_id = v_auth_uid AND is_active = TRUE LIMIT 1;
      RETURN v_user_id;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RETURN NULL;
  END;

  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION navis_has_permission(
  p_permission_code VARCHAR,
  p_institution_id UUID,
  p_campus_id UUID DEFAULT NULL,
  p_office_code VARCHAR DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_role_assignments ura
    INNER JOIN role_permissions rp ON rp.role_id = ura.role_id
    INNER JOIN permissions perm ON perm.code = rp.permission_code
    INNER JOIN institution_products ip
      ON ip.institution_id = ura.institution_id
     AND ip.product_code = perm.product_code
     AND ip.is_enabled = TRUE
    WHERE ura.user_id = navis_current_user_id()
      AND ura.institution_id = p_institution_id
      AND rp.permission_code = p_permission_code
      AND ura.effective_from <= NOW()
      AND (ura.effective_to IS NULL OR ura.effective_to > NOW())
      AND (p_campus_id IS NULL OR ura.campus_id IS NULL OR ura.campus_id = p_campus_id)
      AND (p_office_code IS NULL OR ura.office_code IS NULL OR ura.office_code = p_office_code)
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. ENABLE ROW-LEVEL SECURITY ON SENSITIVE & TENANT-SCOPED TABLES
-- ----------------------------------------------------------------------------
ALTER TABLE exam_answer_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_medical_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE aptitude_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_clearances ENABLE ROW LEVEL SECURITY;
ALTER TABLE clearance_signatory_decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE official_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE promissory_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_permits ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_period_grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_final_grades ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 3. STRICT LOCKDOWN POLICIES
-- ----------------------------------------------------------------------------

-- A. EXAM ANSWER KEYS: Default-deny for ALL client roles (only backend service_role bypasses RLS)
DROP POLICY IF EXISTS pol_exam_answer_keys_deny_all ON exam_answer_keys;
CREATE POLICY pol_exam_answer_keys_deny_all
  ON exam_answer_keys
  FOR ALL
  USING (FALSE)
  WITH CHECK (FALSE);

-- B. MEDICAL RECORDS: Restricted strictly to authorized medical/clinic personnel
DROP POLICY IF EXISTS pol_medical_records_restricted_read ON student_medical_records;
CREATE POLICY pol_medical_records_restricted_read
  ON student_medical_records
  FOR SELECT
  USING (
    navis_has_permission('student:medical:read_restricted', institution_id, campus_id)
  );

DROP POLICY IF EXISTS pol_medical_records_restricted_write ON student_medical_records;
CREATE POLICY pol_medical_records_restricted_write
  ON student_medical_records
  FOR ALL
  USING (
    navis_has_permission('student:medical:write_restricted', institution_id, campus_id)
  )
  WITH CHECK (
    navis_has_permission('student:medical:write_restricted', institution_id, campus_id)
  );

-- C. PSYCHOLOGICAL / RPM EVALUATIONS: Restricted strictly to licensed RPM / authorized Guidance
DROP POLICY IF EXISTS pol_aptitude_eval_restricted_read ON aptitude_evaluations;
CREATE POLICY pol_aptitude_eval_restricted_read
  ON aptitude_evaluations
  FOR SELECT
  USING (
    navis_has_permission('aptitude:record:read_sensitive', institution_id, campus_id)
  );

DROP POLICY IF EXISTS pol_aptitude_eval_rpm_write ON aptitude_evaluations;
CREATE POLICY pol_aptitude_eval_rpm_write
  ON aptitude_evaluations
  FOR ALL
  USING (
    navis_has_permission('aptitude:record:encode', institution_id, campus_id)
  )
  WITH CHECK (
    navis_has_permission('aptitude:record:encode', institution_id, campus_id)
  );

-- D. STUDENT PROFILES & DOCUMENTS: Own student OR authorized campus/institution staff
DROP POLICY IF EXISTS pol_student_profiles_access ON student_profiles;
CREATE POLICY pol_student_profiles_access
  ON student_profiles
  FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM students s WHERE s.id = student_profiles.student_id AND s.user_id = navis_current_user_id())
    OR navis_has_permission('student:profile:read_any', institution_id, campus_id)
  );

DROP POLICY IF EXISTS pol_student_documents_access ON student_documents;
CREATE POLICY pol_student_documents_access
  ON student_documents
  FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM students s WHERE s.id = student_documents.student_id AND s.user_id = navis_current_user_id())
    OR navis_has_permission('student:document:verify', institution_id, campus_id)
  );

-- E. CLEARANCE DECISIONS: Students view own; signatories update ONLY their assigned office & campus
DROP POLICY IF EXISTS pol_clearance_decisions_read ON clearance_signatory_decisions;
CREATE POLICY pol_clearance_decisions_read
  ON clearance_signatory_decisions
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM student_clearances sc
      INNER JOIN students s ON s.id = sc.student_id
      WHERE sc.id = clearance_signatory_decisions.clearance_id
        AND s.user_id = navis_current_user_id()
    )
    OR navis_has_permission('screen:clearance:view', institution_id, campus_id)
  );

DROP POLICY IF EXISTS pol_clearance_decisions_signatory_write ON clearance_signatory_decisions;
CREATE POLICY pol_clearance_decisions_signatory_write
  ON clearance_signatory_decisions
  FOR UPDATE
  USING (
    navis_has_permission('clearance:office:decide', institution_id, campus_id, office_code)
  )
  WITH CHECK (
    navis_has_permission('clearance:office:decide', institution_id, campus_id, office_code)
  );

-- F. FINANCE & PERMITS: Student views own; Finance/Cashier/Registrar scoped by campus permission
DROP POLICY IF EXISTS pol_assessments_read ON student_assessments;
CREATE POLICY pol_assessments_read
  ON student_assessments
  FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM students s WHERE s.id = student_assessments.student_id AND s.user_id = navis_current_user_id())
    OR navis_has_permission('screen:cashier_pos:view', institution_id, campus_id)
    OR navis_has_permission('screen:interim_evaluation:view', institution_id, campus_id)
  );

DROP POLICY IF EXISTS pol_exam_permits_read ON exam_permits;
CREATE POLICY pol_exam_permits_read
  ON exam_permits
  FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM students s WHERE s.id = exam_permits.student_id AND s.user_id = navis_current_user_id())
    OR navis_has_permission('faculty:permit:verify', institution_id, campus_id)
    OR navis_has_permission('screen:cashier_pos:view', institution_id, campus_id)
  );

-- G. GRADES: Student views own posted/final grades; Faculty accesses ONLY assigned sections; Registrar views campus
DROP POLICY IF EXISTS pol_period_grades_access ON student_period_grades;
CREATE POLICY pol_period_grades_access
  ON student_period_grades
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM course_sections cs
      WHERE cs.id = student_period_grades.section_id
        AND cs.faculty_user_id = navis_current_user_id()
    )
    OR navis_has_permission('grading:final:post_registrar', institution_id, campus_id)
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM course_sections cs
      WHERE cs.id = student_period_grades.section_id
        AND cs.faculty_user_id = navis_current_user_id()
    )
    AND navis_has_permission('grading:entry:write_assigned', institution_id, campus_id)
  );

DROP POLICY IF EXISTS pol_final_grades_read ON student_final_grades;
CREATE POLICY pol_final_grades_read
  ON student_final_grades
  FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM students s WHERE s.id = student_final_grades.student_id AND s.user_id = navis_current_user_id())
    OR EXISTS (
      SELECT 1 FROM course_sections cs
      WHERE cs.id = student_final_grades.section_id
        AND cs.faculty_user_id = navis_current_user_id()
    )
    OR navis_has_permission('grading:final:post_registrar', institution_id, campus_id)
  );
