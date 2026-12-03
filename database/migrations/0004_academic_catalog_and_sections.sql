-- ============================================================================
-- NAVIS EIMS V2.0 — MIGRATION 0004
-- Academic Catalog, Acyclic Prerequisites, Versioned Curricula,
-- Academic Terms, Multi-Campus Enrollment Runs, Sections & Preferential Slots
-- Covers Master Workflows WF-004 & WF-005
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. DEGREE PROGRAMS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  code VARCHAR(30) NOT NULL,
  name VARCHAR(200) NOT NULL,
  department_code VARCHAR(50) NOT NULL,
  degree_level VARCHAR(30) NOT NULL DEFAULT 'bachelors'
    CHECK (degree_level IN ('bachelors', 'associate', 'diploma', 'shs', 'graduate', 'short_course')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, code)
);

-- Campus-level program availability (multi-campus support)
CREATE TABLE IF NOT EXISTS campus_programs (
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
  program_id UUID NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  is_offered BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (campus_id, program_id)
);

-- ----------------------------------------------------------------------------
-- 2. SUBJECT MASTER LIST & ACYCLIC PREREQUISITE GRAPH (GATE 7 / WF-004)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  code VARCHAR(40) NOT NULL,
  title VARCHAR(200) NOT NULL,
  lecture_units NUMERIC(4,2) NOT NULL DEFAULT 0.00 CHECK (lecture_units >= 0),
  lab_units NUMERIC(4,2) NOT NULL DEFAULT 0.00 CHECK (lab_units >= 0),
  total_units NUMERIC(4,2) GENERATED ALWAYS AS (lecture_units + lab_units) STORED,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, code)
);

CREATE TABLE IF NOT EXISTS subject_prerequisites (
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  required_subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  relation_type VARCHAR(20) NOT NULL DEFAULT 'prerequisite'
    CHECK (relation_type IN ('prerequisite', 'corequisite')),
  PRIMARY KEY (subject_id, required_subject_id, relation_type),
  CHECK (subject_id <> required_subject_id)
);

-- Prevent transitive cycles in subject prerequisites
CREATE OR REPLACE FUNCTION navis_prevent_prerequisite_cycle()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  has_cycle BOOLEAN;
BEGIN
  IF NEW.relation_type = 'prerequisite' THEN
    WITH RECURSIVE prereq_chain(subj_id) AS (
      SELECT NEW.required_subject_id
      UNION
      SELECT sp.required_subject_id
      FROM subject_prerequisites sp
      INNER JOIN prereq_chain pc ON sp.subject_id = pc.subj_id
      WHERE sp.relation_type = 'prerequisite'
    )
    SELECT EXISTS (
      SELECT 1 FROM prereq_chain WHERE subj_id = NEW.subject_id
    ) INTO has_cycle;

    IF has_cycle THEN
      RAISE EXCEPTION 'Cyclic prerequisite detected for subject % -> %.', NEW.subject_id, NEW.required_subject_id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_subject_prerequisites_acyclic ON subject_prerequisites;
CREATE TRIGGER trg_subject_prerequisites_acyclic
  BEFORE INSERT OR UPDATE ON subject_prerequisites
  FOR EACH ROW EXECUTE FUNCTION navis_prevent_prerequisite_cycle();

-- ----------------------------------------------------------------------------
-- 3. VERSIONED CURRICULA (GATE 8 / WF-004)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS curricula (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  program_id UUID NOT NULL REFERENCES programs(id) ON DELETE RESTRICT,
  version_code VARCHAR(50) NOT NULL,
  effective_academic_year VARCHAR(30) NOT NULL,
  approval_status VARCHAR(25) NOT NULL DEFAULT 'draft'
    CHECK (approval_status IN ('draft', 'pending_approval', 'approved', 'superseded', 'archived')),
  approved_by UUID REFERENCES users(id) ON DELETE RESTRICT,
  approved_at TIMESTAMPTZ,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, program_id, version_code)
);

CREATE TABLE IF NOT EXISTS curriculum_subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  curriculum_id UUID NOT NULL REFERENCES curricula(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  year_level INT NOT NULL CHECK (year_level BETWEEN 1 AND 6),
  semester_code VARCHAR(20) NOT NULL CHECK (semester_code IN ('1st', '2nd', 'summer', 'trimester_3')),
  is_elective BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE (curriculum_id, subject_id)
);

CREATE INDEX IF NOT EXISTS idx_curriculum_subjects_lookup
  ON curriculum_subjects(curriculum_id, year_level, semester_code);

-- ----------------------------------------------------------------------------
-- 4. ACADEMIC TERMS & MULTI-CAMPUS ENROLLMENT RUNS (GATE 9 / WF-005)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS academic_terms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  academic_year VARCHAR(30) NOT NULL,
  term_code VARCHAR(20) NOT NULL CHECK (term_code IN ('1st', '2nd', 'summer', 'trimester_3')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'planned'
    CHECK (status IN ('planned', 'active', 'closed', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, academic_year, term_code),
  CHECK (end_date > start_date)
);

CREATE TABLE IF NOT EXISTS enrollment_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  term_id UUID NOT NULL REFERENCES academic_terms(id) ON DELETE RESTRICT,
  run_name VARCHAR(160) NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'active', 'paused', 'closed')),
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id),
  CHECK (ends_at > starts_at)
);

-- At most one active enrollment run per campus per term
CREATE UNIQUE INDEX IF NOT EXISTS uq_enrollment_runs_active_per_campus_term
  ON enrollment_runs(institution_id, campus_id, term_id)
  WHERE status = 'active';

CREATE TABLE IF NOT EXISTS enrollment_run_offerings (
  enrollment_run_id UUID NOT NULL REFERENCES enrollment_runs(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  PRIMARY KEY (enrollment_run_id, subject_id)
);

-- ----------------------------------------------------------------------------
-- 5. COURSE SECTIONS, SCHEDULES & PREFERENTIAL SLOTS (GATE 10 / WF-005 & WF-007)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS course_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  enrollment_run_id UUID NOT NULL REFERENCES enrollment_runs(id) ON DELETE RESTRICT,
  term_id UUID NOT NULL REFERENCES academic_terms(id) ON DELETE RESTRICT,
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  section_code VARCHAR(40) NOT NULL,
  -- Assigned professor/instructor FK (WF-007)
  faculty_user_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  -- Bound approved GRADING_POLICY version (WF-007)
  grading_policy_config_id UUID REFERENCES system_configurations(id) ON DELETE RESTRICT,
  max_capacity INT NOT NULL CHECK (max_capacity > 0),
  enrolled_count INT NOT NULL DEFAULT 0 CHECK (enrolled_count >= 0 AND enrolled_count <= max_capacity),
  status VARCHAR(20) NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'closed', 'dissolved', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (enrollment_run_id, subject_id, section_code),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id)
);

CREATE INDEX IF NOT EXISTS idx_course_sections_campus_term
  ON course_sections(institution_id, campus_id, term_id, status);
CREATE INDEX IF NOT EXISTS idx_course_sections_faculty
  ON course_sections(faculty_user_id, term_id);

CREATE TABLE IF NOT EXISTS section_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id UUID NOT NULL REFERENCES course_sections(id) ON DELETE CASCADE,
  -- ISO day of week: 1 = Mon ... 7 = Sun
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 1 AND 7),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  room_code VARCHAR(60),
  session_kind VARCHAR(20) NOT NULL DEFAULT 'lecture'
    CHECK (session_kind IN ('lecture', 'laboratory', 'simulator', 'online')),
  CHECK (end_time > start_time)
);

CREATE INDEX IF NOT EXISTS idx_section_schedules_section ON section_schedules(section_id, day_of_week);

CREATE TABLE IF NOT EXISTS section_slot_quotas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id UUID NOT NULL REFERENCES course_sections(id) ON DELETE CASCADE,
  priority_tag VARCHAR(50) NOT NULL,
  reserved_slots INT NOT NULL CHECK (reserved_slots >= 0),
  consumed_slots INT NOT NULL DEFAULT 0 CHECK (consumed_slots >= 0 AND consumed_slots <= reserved_slots),
  release_at TIMESTAMPTZ,
  UNIQUE (section_id, priority_tag)
);

-- Attach updated_at triggers
DROP TRIGGER IF EXISTS trg_programs_updated_at ON programs;
CREATE TRIGGER trg_programs_updated_at BEFORE UPDATE ON programs FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_subjects_updated_at ON subjects;
CREATE TRIGGER trg_subjects_updated_at BEFORE UPDATE ON subjects FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_curricula_updated_at ON curricula;
CREATE TRIGGER trg_curricula_updated_at BEFORE UPDATE ON curricula FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_academic_terms_updated_at ON academic_terms;
CREATE TRIGGER trg_academic_terms_updated_at BEFORE UPDATE ON academic_terms FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_enrollment_runs_updated_at ON enrollment_runs;
CREATE TRIGGER trg_enrollment_runs_updated_at BEFORE UPDATE ON enrollment_runs FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_course_sections_updated_at ON course_sections;
CREATE TRIGGER trg_course_sections_updated_at BEFORE UPDATE ON course_sections FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();
