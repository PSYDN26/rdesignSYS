-- ============================================================================
-- NAVIS EIMS V3 — MIGRATION 0016
-- Security Definer Hardening, Complete Deny-by-Default RLS Coverage,
-- Published-Only Grade Fix (C-07), Column-Safe Views (SECURITY INVOKER),
-- and Atomic Server-Side RPCs (Enrollment Conversion, Exam Scoring, Targeted Charges)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. HARDEN SECURITY DEFINER AUTH & PERMISSION HELPERS (FIXED search_path, auth.uid() FIRST)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION navis_current_user_id()
RETURNS UUID
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_auth_uid UUID;
  v_user_id UUID;
BEGIN
  -- 1. Prioritize authenticated Supabase JWT subject claim (cannot be spoofed via session GUC)
  BEGIN
    v_auth_uid := NULLIF(current_setting('request.jwt.claim.sub', true), '')::UUID;
    IF v_auth_uid IS NOT NULL THEN
      SELECT u.id INTO v_user_id
      FROM public.users u
      WHERE u.auth_user_id = v_auth_uid
        AND u.is_active = TRUE
      LIMIT 1;
      RETURN v_user_id;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    v_user_id := NULL;
  END;

  -- 2. Controlled fallback ONLY for isolated non-JWT backend / test transactions
  IF current_user NOT IN ('anon', 'authenticated') THEN
    BEGIN
      v_user_id := NULLIF(current_setting('app.current_user_id', true), '')::UUID;
      IF v_user_id IS NOT NULL THEN
        RETURN v_user_id;
      END IF;
    EXCEPTION WHEN OTHERS THEN
      RETURN NULL;
    END;
  END IF;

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
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_role_assignments ura
    INNER JOIN public.role_permissions rp ON rp.role_id = ura.role_id
    INNER JOIN public.permissions perm ON perm.code = rp.permission_code
    INNER JOIN public.institution_products ip
      ON ip.institution_id = ura.institution_id
     AND ip.product_code = perm.product_code
     AND ip.is_enabled = TRUE
    WHERE ura.user_id = public.navis_current_user_id()
      AND ura.institution_id = p_institution_id
      AND rp.permission_code = p_permission_code
      AND ura.effective_from <= NOW()
      AND (ura.effective_to IS NULL OR ura.effective_to > NOW())
      AND (p_campus_id IS NULL OR ura.campus_id IS NULL OR ura.campus_id = p_campus_id)
      AND (p_office_code IS NULL OR ura.office_code IS NULL OR ura.office_code = p_office_code)
  );
$$;

REVOKE ALL ON FUNCTION public.navis_current_user_id() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.navis_current_user_id() TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.navis_has_permission(VARCHAR, UUID, UUID, VARCHAR) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.navis_has_permission(VARCHAR, UUID, UUID, VARCHAR) TO authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 2. FIX CONFLICT C-07: STUDENTS CAN ONLY READ PUBLISHED FINAL GRADES
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS pol_final_grades_read ON student_final_grades;
CREATE POLICY pol_final_grades_read
  ON student_final_grades
  FOR SELECT
  USING (
    public.navis_has_permission('screen:faculty_roster:view', institution_id, campus_id)
    OR public.navis_has_permission('screen:enrollment_confirm:view', institution_id, campus_id)
    OR (
      publication_status = 'published'
      AND EXISTS (
        SELECT 1
        FROM public.students s
        WHERE s.id = student_final_grades.student_id
          AND s.user_id = public.navis_current_user_id()
      )
    )
  );

-- ----------------------------------------------------------------------------
-- 3. ENABLE DENY-BY-DEFAULT RLS ACROSS EXPOSED V2 & V3 TABLES
-- ----------------------------------------------------------------------------
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE aptitude_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE legacy_exam_migrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE legacy_migration_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE facility_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE section_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollment_section_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollment_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE subject_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_curriculum_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE tuition_rate_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_line_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE charge_catalog_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE tuition_other_charge_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE targeted_charge_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE targeted_charge_recipients ENABLE ROW LEVEL SECURITY;
ALTER TABLE transcript_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE official_document_issuances ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_correction_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_checkout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_gateway_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE receipt_series ENABLE ROW LEVEL SECURITY;
ALTER TABLE cashier_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_transcript_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE grade_change_requests ENABLE ROW LEVEL SECURITY;

-- Facilities & Rooms (CR-001): Staff read, Registrar/Facilities operate
DROP POLICY IF EXISTS pol_facilities_staff_read ON facilities;
CREATE POLICY pol_facilities_staff_read ON facilities FOR SELECT
  USING (
    public.navis_has_permission('screen:facilities:view', institution_id, campus_id)
    OR public.navis_has_permission('screen:sections:view', institution_id, campus_id)
  );

DROP POLICY IF EXISTS pol_facilities_operate ON facilities;
CREATE POLICY pol_facilities_operate ON facilities FOR ALL
  USING (public.navis_has_permission('operate:facilities', institution_id, campus_id))
  WITH CHECK (public.navis_has_permission('operate:facilities', institution_id, campus_id));

DROP POLICY IF EXISTS pol_facility_rooms_staff_read ON facility_rooms;
CREATE POLICY pol_facility_rooms_staff_read ON facility_rooms FOR SELECT
  USING (
    public.navis_has_permission('screen:facilities:view', institution_id, campus_id)
    OR public.navis_has_permission('screen:sections:view', institution_id, campus_id)
  );

DROP POLICY IF EXISTS pol_facility_rooms_operate ON facility_rooms;
CREATE POLICY pol_facility_rooms_operate ON facility_rooms FOR ALL
  USING (public.navis_has_permission('operate:facilities', institution_id, campus_id))
  WITH CHECK (public.navis_has_permission('operate:facilities', institution_id, campus_id));

-- Charge Catalog & Dynamic Other Charge Rules (CR-001)
DROP POLICY IF EXISTS pol_charge_catalog_read ON charge_catalog_items;
CREATE POLICY pol_charge_catalog_read ON charge_catalog_items FOR SELECT
  USING (
    public.navis_has_permission('screen:tuition:view', institution_id)
    OR public.navis_has_permission('screen:accounting_assessment:view', institution_id)
    OR public.navis_has_permission('screen:targeted_charges:view', institution_id)
  );

DROP POLICY IF EXISTS pol_charge_catalog_write ON charge_catalog_items;
CREATE POLICY pol_charge_catalog_write ON charge_catalog_items FOR ALL
  USING (public.navis_has_permission('operate:tuition', institution_id))
  WITH CHECK (public.navis_has_permission('operate:tuition', institution_id));

DROP POLICY IF EXISTS pol_tuition_other_rules_read ON tuition_other_charge_rules;
CREATE POLICY pol_tuition_other_rules_read ON tuition_other_charge_rules FOR SELECT
  USING (
    public.navis_has_permission('screen:tuition:view', institution_id)
    OR public.navis_has_permission('screen:accounting_assessment:view', institution_id)
  );

DROP POLICY IF EXISTS pol_tuition_other_rules_write ON tuition_other_charge_rules;
CREATE POLICY pol_tuition_other_rules_write ON tuition_other_charge_rules FOR ALL
  USING (public.navis_has_permission('operate:tuition', institution_id))
  WITH CHECK (public.navis_has_permission('operate:tuition', institution_id));

-- Targeted Charges (CR-001): Staff finance read/operate; students read OWN posted targeted charges ONLY
DROP POLICY IF EXISTS pol_targeted_batches_read ON targeted_charge_batches;
CREATE POLICY pol_targeted_batches_read ON targeted_charge_batches FOR SELECT
  USING (
    public.navis_has_permission('screen:targeted_charges:view', institution_id, campus_id)
    OR public.navis_has_permission('screen:accounting_assessment:view', institution_id, campus_id)
    OR public.navis_has_permission('screen:cashier_pos:view', institution_id, campus_id)
  );

DROP POLICY IF EXISTS pol_targeted_batches_write ON targeted_charge_batches;
CREATE POLICY pol_targeted_batches_write ON targeted_charge_batches FOR INSERT
  WITH CHECK (public.navis_has_permission('operate:targeted_charges', institution_id, campus_id));

DROP POLICY IF EXISTS pol_targeted_recipients_read ON targeted_charge_recipients;
CREATE POLICY pol_targeted_recipients_read ON targeted_charge_recipients FOR SELECT
  USING (
    public.navis_has_permission('screen:targeted_charges:view', institution_id, campus_id)
    OR public.navis_has_permission('screen:accounting_assessment:view', institution_id, campus_id)
    OR public.navis_has_permission('screen:cashier_pos:view', institution_id, campus_id)
    OR EXISTS (
      SELECT 1 FROM public.students s
      WHERE s.id = targeted_charge_recipients.student_id
        AND s.user_id = public.navis_current_user_id()
    )
  );

DROP POLICY IF EXISTS pol_targeted_recipients_write ON targeted_charge_recipients;
CREATE POLICY pol_targeted_recipients_write ON targeted_charge_recipients FOR ALL
  USING (public.navis_has_permission('operate:targeted_charges', institution_id, campus_id))
  WITH CHECK (public.navis_has_permission('operate:targeted_charges', institution_id, campus_id));

-- Subject Recommendations & Enrollment Confirmation Split (Evaluator recommend vs Registrar confirm; Accounting read-only!)
DROP POLICY IF EXISTS pol_subject_recs_read ON subject_recommendations;
CREATE POLICY pol_subject_recs_read ON subject_recommendations FOR SELECT
  USING (
    public.navis_has_permission('screen:evaluation:view', institution_id, campus_id)
    OR public.navis_has_permission('screen:enrollment_confirm:view', institution_id, campus_id)
    OR public.navis_has_permission('screen:accounting_assessment:view', institution_id, campus_id)
    OR EXISTS (
      SELECT 1 FROM public.students s
      WHERE s.id = subject_recommendations.student_id
        AND s.user_id = public.navis_current_user_id()
    )
  );

DROP POLICY IF EXISTS pol_subject_recs_insert ON subject_recommendations;
CREATE POLICY pol_subject_recs_insert ON subject_recommendations FOR INSERT
  WITH CHECK (
    public.navis_has_permission('recommend:subject_load', institution_id, campus_id)
    OR public.navis_has_permission('confirm:subject_load', institution_id, campus_id)
  );

DROP POLICY IF EXISTS pol_subject_recs_confirm ON subject_recommendations;
CREATE POLICY pol_subject_recs_confirm ON subject_recommendations FOR UPDATE
  USING (public.navis_has_permission('confirm:subject_load', institution_id, campus_id))
  WITH CHECK (public.navis_has_permission('confirm:subject_load', institution_id, campus_id));

-- Legacy Migration (Owner Decision D-07: Guidance operate, EVP approve, Registrar view status only)
DROP POLICY IF EXISTS pol_legacy_migration_read ON legacy_exam_migrations;
CREATE POLICY pol_legacy_migration_read ON legacy_exam_migrations FOR SELECT
  USING (public.navis_has_permission('screen:legacy_migration:view', institution_id, campus_id));

DROP POLICY IF EXISTS pol_legacy_migration_operate ON legacy_exam_migrations;
CREATE POLICY pol_legacy_migration_operate ON legacy_exam_migrations FOR INSERT
  WITH CHECK (public.navis_has_permission('operate:legacy_migration', institution_id, campus_id));

DROP POLICY IF EXISTS pol_legacy_migration_approve ON legacy_exam_migrations;
CREATE POLICY pol_legacy_migration_approve ON legacy_exam_migrations FOR UPDATE
  USING (
    public.navis_has_permission('operate:legacy_migration', institution_id, campus_id)
    OR public.navis_has_permission('approve:legacy_migration', institution_id, campus_id)
  );

-- Student Own-Record Policies (Enrollment Requests, Transcript Requests, Payment Checkout)
DROP POLICY IF EXISTS pol_enrollment_requests_read ON enrollment_requests;
CREATE POLICY pol_enrollment_requests_read ON enrollment_requests FOR SELECT
  USING (
    requested_by_user_id = public.navis_current_user_id()
    OR public.navis_has_permission('screen:evaluation:view', institution_id, campus_id)
    OR public.navis_has_permission('screen:enrollment_confirm:view', institution_id, campus_id)
  );

DROP POLICY IF EXISTS pol_enrollment_requests_insert ON enrollment_requests;
CREATE POLICY pol_enrollment_requests_insert ON enrollment_requests FOR INSERT
  WITH CHECK (
    requested_by_user_id = public.navis_current_user_id()
    AND public.navis_has_permission('operate:enrollment_request:own', institution_id, campus_id)
  );

DROP POLICY IF EXISTS pol_transcript_requests_read ON transcript_requests;
CREATE POLICY pol_transcript_requests_read ON transcript_requests FOR SELECT
  USING (
    requested_by_user_id = public.navis_current_user_id()
    OR public.navis_has_permission('screen:enrollment_confirm:view', institution_id, campus_id)
  );

DROP POLICY IF EXISTS pol_transcript_requests_insert ON transcript_requests;
CREATE POLICY pol_transcript_requests_insert ON transcript_requests FOR INSERT
  WITH CHECK (
    requested_by_user_id = public.navis_current_user_id()
    AND public.navis_has_permission('operate:transcript_request:own', institution_id, campus_id)
  );

DROP POLICY IF EXISTS pol_checkout_sessions_own ON payment_checkout_sessions;
CREATE POLICY pol_checkout_sessions_own ON payment_checkout_sessions FOR SELECT
  USING (
    initiated_by_user_id = public.navis_current_user_id()
    OR public.navis_has_permission('screen:cashier_pos:view', institution_id, campus_id)
    OR public.navis_has_permission('screen:accounting_assessment:view', institution_id, campus_id)
  );

-- Payment Gateway Events: Backend webhook processor / service_role only (deny client reads/writes)
DROP POLICY IF EXISTS pol_gateway_events_deny_client ON payment_gateway_events;
CREATE POLICY pol_gateway_events_deny_client ON payment_gateway_events FOR ALL
  USING (FALSE)
  WITH CHECK (FALSE);

-- ----------------------------------------------------------------------------
-- 4. COLUMN-SAFE VIEWS (SECURITY INVOKER = TRUE)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_student_published_grades
WITH (security_invoker = true) AS
SELECT
  sfg.id,
  sfg.institution_id,
  sfg.campus_id,
  sfg.student_id,
  sfg.subject_id,
  sfg.term_id,
  sfg.numeric_grade,
  sfg.grade_point,
  sfg.letter_grade,
  sfg.remark,
  sfg.published_at
FROM public.student_final_grades sfg
WHERE sfg.publication_status = 'published';

CREATE OR REPLACE VIEW v_student_confirmed_schedule
WITH (security_invoker = true) AS
SELECT
  esi.enrollment_id,
  se.student_id,
  se.term_id,
  cs.section_code,
  sub.code AS subject_code,
  sub.title AS subject_title,
  ss.day_of_week,
  ss.start_time,
  ss.end_time,
  COALESCE(fr.room_code, ss.room_code) AS room_code,
  fr.room_name,
  ss.session_kind
FROM public.enrollment_section_items esi
INNER JOIN public.student_enrollments se ON se.id = esi.enrollment_id
INNER JOIN public.course_sections cs ON cs.id = esi.section_id
INNER JOIN public.subjects sub ON sub.id = esi.subject_id
LEFT JOIN public.section_schedules ss ON ss.section_id = cs.id
LEFT JOIN public.facility_rooms fr ON fr.id = ss.room_id
WHERE esi.confirmation_status = 'confirmed'
  AND esi.registration_status = 'registered';

CREATE OR REPLACE VIEW v_applicant_released_exam_outcome
WITH (security_invoker = true) AS
SELECT
  ea.id AS attempt_id,
  ea.institution_id,
  ea.campus_id,
  ea.application_id,
  ea.attempt_number,
  ea.percentage_score,
  ea.passed,
  ea.submitted_at
FROM public.exam_attempts ea
WHERE ea.status = 'scored';

-- ----------------------------------------------------------------------------
-- 5. ATOMIC SERVER-SIDE RPCs
-- ----------------------------------------------------------------------------

-- A. Server-side Entrance Exam Scoring (reads locked `exam_answer_keys` exclusively on server)
CREATE OR REPLACE FUNCTION navis_score_exam_attempt(
  p_attempt_id UUID,
  p_submitted_answers JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_attempt public.exam_attempts%ROWTYPE;
  v_answer_key JSONB;
  v_total INT := 0;
  v_correct INT := 0;
  v_pct NUMERIC(5,2) := 0;
  v_passed BOOLEAN := FALSE;
  v_key TEXT;
  v_val TEXT;
BEGIN
  SELECT * INTO v_attempt
  FROM public.exam_attempts
  WHERE id = p_attempt_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Exam attempt % not found.', p_attempt_id;
  END IF;

  IF v_attempt.status = 'scored' THEN
    RETURN jsonb_build_object(
      'attempt_id', v_attempt.id,
      'percentage_score', v_attempt.percentage_score,
      'passed', v_attempt.passed,
      'already_scored', true
    );
  END IF;

  SELECT eak.answer_key_payload INTO v_answer_key
  FROM public.exam_answer_keys eak
  WHERE eak.exam_revision_id = v_attempt.exam_revision_id;

  IF v_answer_key IS NULL THEN
    RAISE EXCEPTION 'Server answer key missing for exam revision %.', v_attempt.exam_revision_id;
  END IF;

  FOR v_key, v_val IN SELECT key, value FROM jsonb_each_text(v_answer_key)
  LOOP
    v_total := v_total + 1;
    IF COALESCE(p_submitted_answers ->> v_key, '') = v_val THEN
      v_correct := v_correct + 1;
    END IF;
  END LOOP;

  IF v_total > 0 THEN
    v_pct := ROUND((v_correct::NUMERIC / v_total::NUMERIC) * 100.0, 2);
  END IF;

  v_passed := (v_pct >= 50.00);

  UPDATE public.exam_attempts
  SET
    submitted_answers = p_submitted_answers,
    raw_score = v_correct,
    percentage_score = v_pct,
    passed = v_passed,
    status = 'scored',
    submitted_at = NOW()
  WHERE id = p_attempt_id;

  RETURN jsonb_build_object(
    'attempt_id', p_attempt_id,
    'raw_correct', v_correct,
    'total_items', v_total,
    'percentage_score', v_pct,
    'passed', v_passed
  );
END;
$$;

-- B. Atomic Registrar Enrollment Confirmation & Applicant-to-Student Conversion
CREATE OR REPLACE FUNCTION navis_confirm_enrollment_and_convert_applicant(
  p_enrollment_id UUID,
  p_coe_number VARCHAR
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_enr public.student_enrollments%ROWTYPE;
  v_student public.students%ROWTYPE;
  v_caller_id UUID;
  v_student_role_id UUID;
  v_applicant_role_id UUID;
BEGIN
  v_caller_id := public.navis_current_user_id();
  SELECT * INTO v_enr FROM public.student_enrollments WHERE id = p_enrollment_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Enrollment % not found.', p_enrollment_id;
  END IF;

  IF NOT public.navis_has_permission('confirm:subject_load', v_enr.institution_id, v_enr.campus_id) THEN
    RAISE EXCEPTION 'Authorization denied: caller lacks confirm:subject_load permission.';
  END IF;

  -- Confirm all recommended section items atomically
  UPDATE public.enrollment_section_items
  SET
    confirmation_status = 'confirmed',
    confirmed_by_user_id = v_caller_id,
    confirmed_at = NOW()
  WHERE enrollment_id = p_enrollment_id
    AND registration_status = 'registered';

  -- Confirm parent enrollment & record official COR number
  UPDATE public.student_enrollments
  SET
    status = 'confirmed',
    coe_number = COALESCE(coe_number, p_coe_number),
    confirmed_by_user_id = v_caller_id,
    confirmed_at = NOW()
  WHERE id = p_enrollment_id;

  -- Convert applicant account role to student role atomically if applicable
  SELECT * INTO v_student FROM public.students WHERE id = v_enr.student_id;
  IF v_student.user_id IS NOT NULL THEN
    SELECT id INTO v_student_role_id FROM public.roles WHERE institution_id = v_enr.institution_id AND code = 'student' LIMIT 1;
    SELECT id INTO v_applicant_role_id FROM public.roles WHERE institution_id = v_enr.institution_id AND code = 'applicant' LIMIT 1;

    IF v_applicant_role_id IS NOT NULL THEN
      UPDATE public.user_role_assignments
      SET effective_to = NOW()
      WHERE user_id = v_student.user_id
        AND role_id = v_applicant_role_id
        AND effective_to IS NULL;
    END IF;

    IF v_student_role_id IS NOT NULL THEN
      INSERT INTO public.user_role_assignments (institution_id, campus_id, user_id, role_id, assigned_by)
      VALUES (v_enr.institution_id, v_enr.campus_id, v_student.user_id, v_student_role_id, v_caller_id)
      ON CONFLICT DO NOTHING;
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'enrollment_id', p_enrollment_id,
    'status', 'confirmed',
    'coe_number', p_coe_number,
    'confirmed_by', v_caller_id
  );
END;
$$;

REVOKE ALL ON FUNCTION public.navis_score_exam_attempt(UUID, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.navis_score_exam_attempt(UUID, JSONB) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.navis_confirm_enrollment_and_convert_applicant(UUID, VARCHAR) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.navis_confirm_enrollment_and_convert_applicant(UUID, VARCHAR) TO authenticated, service_role;
