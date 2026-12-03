-- ============================================================================
-- NAVIS EIMS V3 — MIGRATION 0017 (CR-003)
-- Faculty Grade Encoding & Registrar Submission Control
--
-- Enforces:
-- 1. Registrar-exclusive submission deadlines, locking, unlocking & late
--    submission authorization (individual & bulk) without grade modification.
-- 2. Faculty-exclusive grade encoding, draft edits, CSV import & submission
--    strictly while the submission window is open.
-- 3. Automatic locking once base_deadline or extended_deadline passes.
-- 4. Mandatory written audit reason & valid future extended_deadline for late
--    submission authorization.
-- 5. Immutable grade history & window control audit trail preservation.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. REGISTER CR-003 PERMISSIONS (ADDITIVE, IDEMPOTENT)
-- ----------------------------------------------------------------------------
INSERT INTO permissions (code, product_code, description)
VALUES
  ('screen:grade_submission_control:view', 'registrar', 'View Registrar Grade Submission Control workspace (CR-003)'),
  ('operate:grade_submission_control', 'registrar', 'Manage grade submission deadlines, locks, unlocks & late authorizations (CR-003)'),
  ('operate:grade_encoding', 'faculty', 'Faculty-exclusive grade encoding, draft edits & batch CSV import (CR-003)'),
  ('submit:grades', 'faculty', 'Faculty-exclusive grade submission & publishing (CR-003)')
ON CONFLICT (code) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 2. GRADE SUBMISSION WINDOWS (SECTION x PERIOD)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS grade_submission_windows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  section_id UUID NOT NULL REFERENCES course_sections(id) ON DELETE RESTRICT,
  period_code VARCHAR(30) NOT NULL,
  base_deadline TIMESTAMPTZ NOT NULL,
  manual_lock_state VARCHAR(20) NOT NULL DEFAULT 'unlocked'
    CHECK (manual_lock_state IN ('unlocked', 'locked')),
  lock_reason TEXT,
  submission_status VARCHAR(20) NOT NULL DEFAULT 'draft'
    CHECK (submission_status IN ('draft', 'submitted')),
  submitted_by_user_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  submitted_at TIMESTAMPTZ,
  reopened_by_registrar BOOLEAN NOT NULL DEFAULT FALSE,
  late_authorized BOOLEAN NOT NULL DEFAULT FALSE,
  extended_deadline TIMESTAMPTZ,
  late_authorization_reason TEXT,
  late_authorized_by_user_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  late_authorized_at TIMESTAMPTZ,
  updated_by_user_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (section_id, period_code),
  CONSTRAINT chk_cr003_late_authorization_complete CHECK (
    late_authorized = FALSE
    OR (
      extended_deadline IS NOT NULL
      AND extended_deadline > base_deadline
      AND length(btrim(COALESCE(late_authorization_reason, ''))) >= 5
      AND late_authorized_by_user_id IS NOT NULL
    )
  )
);

CREATE INDEX IF NOT EXISTS idx_grade_submission_windows_scope
  ON grade_submission_windows(institution_id, campus_id, section_id, period_code);

CREATE INDEX IF NOT EXISTS idx_grade_submission_windows_deadlines
  ON grade_submission_windows(base_deadline, extended_deadline, manual_lock_state);

-- ----------------------------------------------------------------------------
-- 3. IMMUTABLE GRADE SUBMISSION WINDOW AUDIT LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS grade_submission_window_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  window_id UUID NOT NULL REFERENCES grade_submission_windows(id) ON DELETE RESTRICT,
  section_id UUID NOT NULL REFERENCES course_sections(id) ON DELETE RESTRICT,
  period_code VARCHAR(30) NOT NULL,
  action_type VARCHAR(30) NOT NULL
    CHECK (action_type IN ('SET_DEADLINE', 'LOCK', 'UNLOCK', 'AUTHORIZE_LATE', 'FACULTY_SUBMIT', 'BULK_CONTROL')),
  actor_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  previous_state VARCHAR(40) NOT NULL,
  new_state VARCHAR(40) NOT NULL,
  effective_deadline TIMESTAMPTZ,
  audit_reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_grade_submission_window_audit_window
  ON grade_submission_window_audit_logs(window_id, created_at DESC);

DROP TRIGGER IF EXISTS trg_grade_submission_window_audit_immutable ON grade_submission_window_audit_logs;
CREATE TRIGGER trg_grade_submission_window_audit_immutable
  BEFORE UPDATE OR DELETE ON grade_submission_window_audit_logs
  FOR EACH ROW EXECUTE FUNCTION navis_block_immutable_mutation();

-- Prevent destructive deletion of submission windows (preserve audit trail)
DROP TRIGGER IF EXISTS trg_grade_submission_windows_no_delete ON grade_submission_windows;
CREATE TRIGGER trg_grade_submission_windows_no_delete
  BEFORE DELETE ON grade_submission_windows
  FOR EACH ROW EXECUTE FUNCTION navis_block_immutable_mutation();

-- ----------------------------------------------------------------------------
-- 4. AUTOMATIC DEADLINE & LOCK EVALUATION HELPER
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION navis_evaluate_grade_window_state(
  p_window grade_submission_windows,
  p_now TIMESTAMPTZ DEFAULT NOW()
)
RETURNS VARCHAR
LANGUAGE plpgsql
STABLE
SET search_path = public, pg_temp
AS $$
BEGIN
  IF p_window.id IS NULL THEN
    RETURN 'LOCKED_MANUAL';
  END IF;

  IF p_window.manual_lock_state = 'locked' THEN
    RETURN 'LOCKED_MANUAL';
  END IF;

  IF p_window.late_authorized = TRUE AND p_window.extended_deadline IS NOT NULL THEN
    IF p_now <= p_window.extended_deadline THEN
      RETURN 'OPEN_LATE_AUTHORIZED';
    ELSE
      RETURN 'AUTO_LOCKED_EXPIRED';
    END IF;
  END IF;

  IF p_window.submission_status = 'submitted' AND p_window.reopened_by_registrar = FALSE THEN
    RETURN 'LOCKED_SUBMITTED';
  END IF;

  IF p_now > p_window.base_deadline THEN
    RETURN 'AUTO_LOCKED_DEADLINE';
  END IF;

  RETURN 'OPEN';
END;
$$;

CREATE OR REPLACE FUNCTION navis_is_grade_submission_window_open(
  p_section_id UUID,
  p_period_code VARCHAR,
  p_now TIMESTAMPTZ DEFAULT NOW()
)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_win public.grade_submission_windows;
  v_state VARCHAR;
BEGIN
  SELECT * INTO v_win
  FROM public.grade_submission_windows
  WHERE section_id = p_section_id
    AND period_code = p_period_code
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;

  v_state := public.navis_evaluate_grade_window_state(v_win, p_now);
  RETURN v_state IN ('OPEN', 'OPEN_LATE_AUTHORIZED');
END;
$$;

REVOKE ALL ON FUNCTION public.navis_is_grade_submission_window_open(UUID, VARCHAR, TIMESTAMPTZ) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.navis_is_grade_submission_window_open(UUID, VARCHAR, TIMESTAMPTZ) TO authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 5. TRIGGER GUARD: FACULTY-ONLY ENCODING & AUTOMATIC DEADLINE LOCKING
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION navis_enforce_cr003_grade_encoding()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  -- Strictly block Registrar or non-faculty grade mutations
  IF NOT public.navis_has_permission('operate:grade_encoding', NEW.institution_id, NEW.campus_id) THEN
    RAISE EXCEPTION 'CR-003 authorization denied: only assigned Faculty may encode or modify student grades.';
  END IF;

  -- Enforce Registrar submission window & automatic locking after deadline
  IF NOT public.navis_is_grade_submission_window_open(NEW.section_id, NEW.period_code, NOW()) THEN
    RAISE EXCEPTION 'CR-003 submission window locked: grade encoding for section % period % is closed or past deadline.', NEW.section_id, NEW.period_code;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_cr003_enforce_grade_encoding ON student_period_grades;
CREATE TRIGGER trg_cr003_enforce_grade_encoding
  BEFORE INSERT OR UPDATE ON student_period_grades
  FOR EACH ROW EXECUTE FUNCTION navis_enforce_cr003_grade_encoding();

-- ----------------------------------------------------------------------------
-- 6. DENY-BY-DEFAULT RLS POLICIES (CR-003 STRICT SEPARATION)
-- ----------------------------------------------------------------------------
ALTER TABLE grade_submission_windows ENABLE ROW LEVEL SECURITY;
ALTER TABLE grade_submission_window_audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS p_grade_windows_select ON grade_submission_windows;
CREATE POLICY p_grade_windows_select ON grade_submission_windows
  FOR SELECT
  USING (
    public.navis_has_permission('screen:grade_submission_control:view', institution_id, campus_id)
    OR public.navis_has_permission('screen:faculty_grading:view', institution_id, campus_id)
  );

DROP POLICY IF EXISTS p_grade_windows_registrar_insert ON grade_submission_windows;
CREATE POLICY p_grade_windows_registrar_insert ON grade_submission_windows
  FOR INSERT
  WITH CHECK (
    public.navis_has_permission('operate:grade_submission_control', institution_id, campus_id)
  );

DROP POLICY IF EXISTS p_grade_windows_registrar_update ON grade_submission_windows;
CREATE POLICY p_grade_windows_registrar_update ON grade_submission_windows
  FOR UPDATE
  USING (
    public.navis_has_permission('operate:grade_submission_control', institution_id, campus_id)
  )
  WITH CHECK (
    public.navis_has_permission('operate:grade_submission_control', institution_id, campus_id)
  );

DROP POLICY IF EXISTS p_grade_window_audit_select ON grade_submission_window_audit_logs;
CREATE POLICY p_grade_window_audit_select ON grade_submission_window_audit_logs
  FOR SELECT
  USING (
    public.navis_has_permission('screen:grade_submission_control:view', institution_id, campus_id)
    OR public.navis_has_permission('screen:faculty_grading:view', institution_id, campus_id)
  );

DROP POLICY IF EXISTS p_grade_window_audit_insert ON grade_submission_window_audit_logs;
CREATE POLICY p_grade_window_audit_insert ON grade_submission_window_audit_logs
  FOR INSERT
  WITH CHECK (
    public.navis_has_permission('operate:grade_submission_control', institution_id, campus_id)
    OR public.navis_has_permission('submit:grades', institution_id, campus_id)
  );
