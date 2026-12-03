-- ============================================================================
-- NAVIS EIMS V2.0 — MIGRATION 0006
-- Parallel Multi-Office Clearance, Student Enrollments, Section Registration
-- & Historical Transcript Records (Gates 12, 13, 15 / WF-001A & WF-001B)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. PARALLEL ACADEMIC CLEARANCE (GATE 12 / WF-001B)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS student_clearances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  term_id UUID NOT NULL REFERENCES academic_terms(id) ON DELETE RESTRICT,
  clearance_policy_config_id UUID REFERENCES system_configurations(id) ON DELETE RESTRICT,
  overall_status VARCHAR(25) NOT NULL DEFAULT 'pending'
    CHECK (overall_status IN ('pending', 'cleared', 'held', 'overridden')),
  cleared_at TIMESTAMPTZ,
  override_by_user_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  override_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, term_id),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id)
);

CREATE INDEX IF NOT EXISTS idx_student_clearances_campus_term
  ON student_clearances(institution_id, campus_id, term_id, overall_status);

-- Signatory-scoped clearance decisions (1 row per configured office)
CREATE TABLE IF NOT EXISTS clearance_signatory_decisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clearance_id UUID NOT NULL REFERENCES student_clearances(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  office_code VARCHAR(50) NOT NULL,
  decision_status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (decision_status IN ('pending', 'cleared', 'hold')),
  decided_by_user_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  remarks TEXT,
  decided_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (clearance_id, office_code)
);

CREATE INDEX IF NOT EXISTS idx_clearance_decisions_office
  ON clearance_signatory_decisions(institution_id, campus_id, office_code, decision_status);

-- ----------------------------------------------------------------------------
-- 2. STUDENT ENROLLMENTS & COE SNAPSHOT (GATES 13 & 15 / WF-001A & WF-001B)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS student_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  term_id UUID NOT NULL REFERENCES academic_terms(id) ON DELETE RESTRICT,
  enrollment_run_id UUID NOT NULL REFERENCES enrollment_runs(id) ON DELETE RESTRICT,
  program_id UUID NOT NULL REFERENCES programs(id) ON DELETE RESTRICT,
  curriculum_id UUID NOT NULL REFERENCES curricula(id) ON DELETE RESTRICT,
  year_level INT NOT NULL CHECK (year_level BETWEEN 1 AND 6),
  enrollment_type VARCHAR(20) NOT NULL CHECK (enrollment_type IN ('new', 'old', 'transferee', 'returnee')),
  clearance_id UUID REFERENCES student_clearances(id) ON DELETE RESTRICT,
  evaluated_by_user_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  evaluated_at TIMESTAMPTZ,
  status VARCHAR(25) NOT NULL DEFAULT 'evaluating'
    CHECK (status IN ('evaluating', 'assessed', 'payment_pending', 'paid', 'confirmed', 'dropped', 'cancelled')),
  total_units NUMERIC(5,2) NOT NULL DEFAULT 0.00 CHECK (total_units >= 0),
  -- Gate 15: Official Enrollment Confirmation & Immutable COE Snapshot
  coe_number VARCHAR(60),
  confirmed_by_user_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  confirmed_at TIMESTAMPTZ,
  coe_snapshot JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, term_id),
  UNIQUE (institution_id, coe_number),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id)
);

CREATE INDEX IF NOT EXISTS idx_student_enrollments_campus_term_status
  ON student_enrollments(institution_id, campus_id, term_id, status);

CREATE TABLE IF NOT EXISTS enrollment_section_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  enrollment_id UUID NOT NULL REFERENCES student_enrollments(id) ON DELETE CASCADE,
  section_id UUID NOT NULL REFERENCES course_sections(id) ON DELETE RESTRICT,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  units NUMERIC(4,2) NOT NULL CHECK (units >= 0),
  used_priority_tag VARCHAR(50),
  registration_status VARCHAR(20) NOT NULL DEFAULT 'registered'
    CHECK (registration_status IN ('registered', 'dropped', 'withdrawn', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (enrollment_id, subject_id),
  UNIQUE (enrollment_id, section_id)
);

CREATE INDEX IF NOT EXISTS idx_enrollment_section_items_section
  ON enrollment_section_items(section_id, registration_status);

-- ----------------------------------------------------------------------------
-- 3. HISTORICAL / TRANSCRIPT ACADEMIC RECORDS (USED BY WF-001B AUDIT)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS academic_transcript_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES subjects(id) ON DELETE RESTRICT,
  subject_code_snapshot VARCHAR(40) NOT NULL,
  subject_title_snapshot VARCHAR(200) NOT NULL,
  term_id UUID REFERENCES academic_terms(id) ON DELETE SET NULL,
  academic_year_label VARCHAR(40) NOT NULL,
  units_earned NUMERIC(4,2) NOT NULL DEFAULT 0.00,
  final_numeric_grade NUMERIC(6,2),
  final_grade_point NUMERIC(4,2),
  letter_grade VARCHAR(10),
  remark VARCHAR(30) NOT NULL CHECK (remark IN ('PASSED', 'FAILED', 'INC', 'DRP', 'CREDITED')),
  source_kind VARCHAR(25) NOT NULL DEFAULT 'internal'
    CHECK (source_kind IN ('internal', 'credited_transfer', 'legacy_migrated')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transcript_student ON academic_transcript_records(student_id, remark);

-- Attach updated_at triggers
DROP TRIGGER IF EXISTS trg_student_clearances_updated_at ON student_clearances;
CREATE TRIGGER trg_student_clearances_updated_at BEFORE UPDATE ON student_clearances FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_clearance_decisions_updated_at ON clearance_signatory_decisions;
CREATE TRIGGER trg_clearance_decisions_updated_at BEFORE UPDATE ON clearance_signatory_decisions FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_student_enrollments_updated_at ON student_enrollments;
CREATE TRIGGER trg_student_enrollments_updated_at BEFORE UPDATE ON student_enrollments FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_enrollment_section_items_updated_at ON enrollment_section_items;
CREATE TRIGGER trg_enrollment_section_items_updated_at BEFORE UPDATE ON enrollment_section_items FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();
