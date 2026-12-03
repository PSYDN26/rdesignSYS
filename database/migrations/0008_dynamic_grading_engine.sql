-- ============================================================================
-- NAVIS EIMS V2.0 — MIGRATION 0008
-- Dynamic Policy-Driven Grading Engine (Zero Fixed Grading Period Columns)
-- Covers Master Workflow WF-007 (Professor Setup, Dynamic Entry, Batch Import/Export)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. SECTION-TO-GRADING-POLICY IMMUTABLE VERSION BINDING
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS section_grading_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  section_id UUID NOT NULL UNIQUE REFERENCES course_sections(id) ON DELETE RESTRICT,
  grading_policy_config_id UUID NOT NULL REFERENCES system_configurations(id) ON DELETE RESTRICT,
  grading_policy_version INT NOT NULL CHECK (grading_policy_version >= 1),
  -- Frozen snapshot of periods, component weights (sum=100%), and transmutation rules
  policy_version_snapshot JSONB NOT NULL,
  assigned_by_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  locked_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_sec_grading_policy
  ON section_grading_assignments(institution_id, campus_id, grading_policy_config_id);

-- ----------------------------------------------------------------------------
-- 2. DYNAMIC PER-PERIOD STUDENT GRADES (NO FIXED PRELIM/MIDTERM/FINAL COLUMNS)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS student_period_grades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  enrollment_section_item_id UUID NOT NULL REFERENCES enrollment_section_items(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  section_id UUID NOT NULL REFERENCES course_sections(id) ON DELETE RESTRICT,
  grading_policy_config_id UUID NOT NULL REFERENCES system_configurations(id) ON DELETE RESTRICT,
  -- Configurable period identity from bound GRADING_POLICY (e.g., 'P1', 'P2', 'MIDTERM', 'FINALS')
  period_code VARCHAR(30) NOT NULL,
  period_order SMALLINT NOT NULL CHECK (period_order >= 1),
  -- Component raw scores keyed by policy component_code (validated by backend against bound policy version)
  component_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
  computed_period_grade NUMERIC(6,2) CHECK (computed_period_grade IS NULL OR (computed_period_grade >= 0 AND computed_period_grade <= 100)),
  status VARCHAR(20) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'submitted', 'locked')),
  encoded_by_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (enrollment_section_item_id, period_code)
);

CREATE INDEX IF NOT EXISTS idx_student_period_grades_section
  ON student_period_grades(section_id, period_code, status);
CREATE INDEX IF NOT EXISTS idx_student_period_grades_student
  ON student_period_grades(student_id, section_id);

-- ----------------------------------------------------------------------------
-- 3. TYPED RELATIONAL FINAL ACADEMIC GRADES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS student_final_grades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  enrollment_section_item_id UUID NOT NULL UNIQUE REFERENCES enrollment_section_items(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  section_id UUID NOT NULL REFERENCES course_sections(id) ON DELETE RESTRICT,
  term_id UUID NOT NULL REFERENCES academic_terms(id) ON DELETE RESTRICT,
  grading_policy_config_id UUID NOT NULL REFERENCES system_configurations(id) ON DELETE RESTRICT,
  -- Strictly typed relational final academic outputs
  numeric_grade NUMERIC(6,2) CHECK (numeric_grade IS NULL OR (numeric_grade >= 0 AND numeric_grade <= 100)),
  grade_point NUMERIC(4,2),
  letter_grade VARCHAR(10),
  remark VARCHAR(30) NOT NULL CHECK (remark IN ('PASSED', 'FAILED', 'INC', 'DRP', 'UW', 'NG')),
  is_locked BOOLEAN NOT NULL DEFAULT FALSE,
  submitted_by_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  posted_by_registrar_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  posted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_student_final_grades_student_term
  ON student_final_grades(institution_id, campus_id, student_id, term_id);
CREATE INDEX IF NOT EXISTS idx_student_final_grades_section
  ON student_final_grades(section_id, is_locked);

-- Prevent direct edits to locked final grades (must use approved grade_change_requests)
CREATE OR REPLACE FUNCTION navis_guard_locked_final_grade()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF OLD.is_locked = TRUE AND current_setting('app.allow_grade_rectification', true) IS DISTINCT FROM 'true' THEN
    RAISE EXCEPTION 'Final grade % is locked. Use an approved grade_change_request to rectify.', OLD.id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_student_final_grades_lock ON student_final_grades;
CREATE TRIGGER trg_student_final_grades_lock
  BEFORE UPDATE ON student_final_grades
  FOR EACH ROW EXECUTE FUNCTION navis_guard_locked_final_grade();

DROP TRIGGER IF EXISTS trg_student_final_grades_no_delete ON student_final_grades;
CREATE TRIGGER trg_student_final_grades_no_delete
  BEFORE DELETE ON student_final_grades
  FOR EACH ROW EXECUTE FUNCTION navis_block_immutable_mutation();

-- ----------------------------------------------------------------------------
-- 4. BATCH EXPORT / IMPORT VALIDATION BATCHES (POLICY-VERSION BOUND)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS grade_import_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  section_id UUID NOT NULL REFERENCES course_sections(id) ON DELETE RESTRICT,
  grading_policy_config_id UUID NOT NULL REFERENCES system_configurations(id) ON DELETE RESTRICT,
  expected_policy_version INT NOT NULL,
  uploaded_file_id UUID NOT NULL REFERENCES stored_files(id) ON DELETE RESTRICT,
  uploaded_by_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  total_rows INT NOT NULL DEFAULT 0 CHECK (total_rows >= 0),
  valid_rows INT NOT NULL DEFAULT 0 CHECK (valid_rows >= 0),
  error_rows INT NOT NULL DEFAULT 0 CHECK (error_rows >= 0),
  validation_report JSONB NOT NULL DEFAULT '[]'::jsonb,
  status VARCHAR(25) NOT NULL DEFAULT 'validating'
    CHECK (status IN ('validating', 'failed_validation', 'committed', 'rolled_back')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  committed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_grade_import_batches_section
  ON grade_import_batches(section_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 5. POST-LOCK GRADE CHANGE REQUESTS (RECTIFICATION WORKFLOW)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS grade_change_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  final_grade_id UUID NOT NULL REFERENCES student_final_grades(id) ON DELETE RESTRICT,
  previous_values JSONB NOT NULL,
  requested_values JSONB NOT NULL,
  reason TEXT NOT NULL,
  supporting_file_id UUID REFERENCES stored_files(id) ON DELETE SET NULL,
  requested_by_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  reviewed_by_dean_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  approved_by_registrar_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  status VARCHAR(25) NOT NULL DEFAULT 'requested'
    CHECK (status IN ('requested', 'dean_endorsed', 'approved_applied', 'rejected')),
  decided_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Attach updated_at triggers
DROP TRIGGER IF EXISTS trg_student_period_grades_updated_at ON student_period_grades;
CREATE TRIGGER trg_student_period_grades_updated_at BEFORE UPDATE ON student_period_grades FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_student_final_grades_updated_at ON student_final_grades;
CREATE TRIGGER trg_student_final_grades_updated_at BEFORE UPDATE ON student_final_grades FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_grade_change_requests_updated_at ON grade_change_requests;
CREATE TRIGGER trg_grade_change_requests_updated_at BEFORE UPDATE ON grade_change_requests FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();
