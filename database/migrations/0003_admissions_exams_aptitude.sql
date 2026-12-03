-- ============================================================================
-- NAVIS EIMS V2.0 — MIGRATION 0003
-- Admissions, Entrance Exams, Server-Only Answer Keys, Written Aptitude (RPM)
-- & Legacy Exam Record Migration (Reconciled Gates 1–5, Multi-Campus Ready)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. ADMISSIONS APPLICATIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  application_number VARCHAR(50) NOT NULL,
  applicant_type VARCHAR(25) NOT NULL DEFAULT 'freshman'
    CHECK (applicant_type IN ('freshman', 'transferee', 'returnee', 'cross_enrollee')),
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  middle_name VARCHAR(100),
  extension_name VARCHAR(20),
  email VARCHAR(160) NOT NULL,
  contact_number VARCHAR(30) NOT NULL,
  target_program_code VARCHAR(40) NOT NULL,
  shs_strand VARCHAR(60),
  application_status VARCHAR(30) NOT NULL DEFAULT 'exam_pending'
    CHECK (application_status IN (
      'draft', 'exam_pending', 'exam_passed', 'aptitude_referred',
      'course_selection', 'enrolled', 'rejected', 'withdrawn'
    )),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, application_number),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id)
);

CREATE INDEX IF NOT EXISTS idx_applications_campus_status
  ON applications(institution_id, campus_id, application_status);

-- ----------------------------------------------------------------------------
-- 2. ENTRANCE EXAMS, VERSIONED REVISIONS & SERVER-ONLY ANSWER KEYS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS exams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID REFERENCES campuses(id) ON DELETE RESTRICT,
  exam_code VARCHAR(50) NOT NULL,
  title VARCHAR(180) NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, exam_code)
);

CREATE TABLE IF NOT EXISTS exam_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE RESTRICT,
  exam_policy_config_id UUID REFERENCES system_configurations(id) ON DELETE RESTRICT,
  revision_number INT NOT NULL CHECK (revision_number >= 1),
  exam_type VARCHAR(20) NOT NULL CHECK (exam_type IN ('official_100', 'demo_10')),
  time_limit_seconds INT NOT NULL DEFAULT 5400 CHECK (time_limit_seconds > 0),
  overall_passing_score NUMERIC(5,2) NOT NULL DEFAULT 50.00
    CHECK (overall_passing_score >= 0 AND overall_passing_score <= 100),
  max_retakes INT NOT NULL DEFAULT 2 CHECK (max_retakes >= 0),
  categories JSONB NOT NULL,
  -- Strictly excludes correct answers; answer keys live exclusively in exam_answer_keys
  questions JSONB NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'archived')),
  published_by UUID REFERENCES users(id) ON DELETE RESTRICT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (exam_id, revision_number)
);

CREATE INDEX IF NOT EXISTS idx_exam_revisions_status ON exam_revisions(exam_id, status);

-- Server-only restricted answer key table (NEVER returned to client browsers)
CREATE TABLE IF NOT EXISTS exam_answer_keys (
  revision_id UUID PRIMARY KEY REFERENCES exam_revisions(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  answer_keys JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 3. EXAM ATTEMPTS (TIMED SERVER-GRADED SESSIONS)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS exam_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  revision_id UUID NOT NULL REFERENCES exam_revisions(id) ON DELETE RESTRICT,
  attempt_number INT NOT NULL CHECK (attempt_number >= 1),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  submitted_at TIMESTAMPTZ,
  status VARCHAR(20) NOT NULL DEFAULT 'in_progress'
    CHECK (status IN ('in_progress', 'submitted', 'expired', 'invalidated')),
  shuffled_item_order JSONB NOT NULL,
  submitted_answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  category_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
  total_score NUMERIC(5,2),
  passed BOOLEAN,
  UNIQUE (application_id, attempt_number)
);

CREATE INDEX IF NOT EXISTS idx_exam_attempts_app ON exam_attempts(application_id, attempt_number);

-- ----------------------------------------------------------------------------
-- 4. WRITTEN APTITUDE REFERRALS & SEGREGATED PSYCHOLOGICAL EVALUATIONS (RPM)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS aptitude_referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  application_id UUID NOT NULL UNIQUE REFERENCES applications(id) ON DELETE CASCADE,
  referral_code VARCHAR(50) NOT NULL,
  referral_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  scheduled_test_date DATE,
  scheduled_session VARCHAR(80),
  testing_room VARCHAR(80),
  referral_status VARCHAR(25) NOT NULL DEFAULT 'pending_visit'
    CHECK (referral_status IN ('pending_visit', 'scheduled', 'tested', 'encoded', 'released')),
  -- Faculty visibility flag (releases summary status ONLY, never raw psychological narrative)
  is_released_to_faculty BOOLEAN NOT NULL DEFAULT FALSE,
  released_by UUID REFERENCES users(id) ON DELETE RESTRICT,
  released_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, referral_code)
);

CREATE INDEX IF NOT EXISTS idx_aptitude_referrals_campus_status
  ON aptitude_referrals(institution_id, campus_id, referral_status);
CREATE INDEX IF NOT EXISTS idx_aptitude_referrals_faculty
  ON aptitude_referrals(institution_id, campus_id, is_released_to_faculty);

-- Strictly segregated restricted psychological/RPM records
CREATE TABLE IF NOT EXISTS aptitude_evaluations (
  referral_id UUID PRIMARY KEY REFERENCES aptitude_referrals(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  encoded_by_rpm_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  rpm_license_snapshot VARCHAR(60) NOT NULL,
  encoded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  evaluation_mode VARCHAR(20) NOT NULL CHECK (evaluation_mode IN ('structured', 'narrative')),
  raw_score INT,
  total_items INT,
  percentile_rank NUMERIC(5,2) CHECK (percentile_rank >= 0 AND percentile_rank <= 100),
  stanine INT CHECK (stanine BETWEEN 1 AND 9),
  iq_equivalent VARCHAR(40),
  qualitative_interpretation VARCHAR(50)
    CHECK (qualitative_interpretation IN ('Superior', 'Above Average', 'Average', 'Below Average', 'Low')),
  -- Encrypted or access-controlled clinical narrative text
  narrative_evaluation_encrypted TEXT,
  admission_recommendation VARCHAR(30) NOT NULL
    CHECK (admission_recommendation IN ('recommended', 'conditional', 'not_recommended')),
  conditional_endorsement_by UUID REFERENCES users(id) ON DELETE RESTRICT,
  conditional_endorsed_at TIMESTAMPTZ,
  conditional_remarks TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 5. LEGACY EXAM MIGRATIONS WITH EVP APPROVAL (FIXED INDEX + NORMALIZED ITEMS)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS legacy_exam_migrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  batch_reference VARCHAR(60) NOT NULL,
  source_description VARCHAR(255) NOT NULL,
  source_file_id UUID REFERENCES stored_files(id) ON DELETE SET NULL,
  created_by_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  status VARCHAR(25) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'pending_evp', 'evp_approved', 'evp_rejected')),
  total_records_count INT NOT NULL DEFAULT 0 CHECK (total_records_count >= 0),
  approved_by_evp_user_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  evp_decision_at TIMESTAMPTZ,
  evp_remarks TEXT,
  evp_digital_signature_hash VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, batch_reference)
);

-- Fixed index name & table target (resolves legacy schema.sql line 261 bug)
CREATE INDEX IF NOT EXISTS idx_legacy_exam_migrations_status
  ON legacy_exam_migrations(institution_id, campus_id, status);

CREATE TABLE IF NOT EXISTS legacy_migration_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id UUID NOT NULL REFERENCES legacy_exam_migrations(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  student_number VARCHAR(60) NOT NULL,
  full_name VARCHAR(180) NOT NULL,
  program_code VARCHAR(40) NOT NULL,
  test_type VARCHAR(30) NOT NULL CHECK (test_type IN ('entrance_exam', 'written_aptitude')),
  exam_version_code VARCHAR(60),
  test_date DATE,
  score_pct NUMERIC(5,2),
  stanine INT CHECK (stanine IS NULL OR stanine BETWEEN 1 AND 9),
  recommendation VARCHAR(30),
  original_rpm_name VARCHAR(140),
  raw_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_legacy_migration_items_batch ON legacy_migration_items(batch_id);
CREATE INDEX IF NOT EXISTS idx_legacy_migration_items_student ON legacy_migration_items(institution_id, student_number);

-- Attach updated_at triggers
DROP TRIGGER IF EXISTS trg_applications_updated_at ON applications;
CREATE TRIGGER trg_applications_updated_at BEFORE UPDATE ON applications FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_exams_updated_at ON exams;
CREATE TRIGGER trg_exams_updated_at BEFORE UPDATE ON exams FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_exam_revisions_updated_at ON exam_revisions;
CREATE TRIGGER trg_exam_revisions_updated_at BEFORE UPDATE ON exam_revisions FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_aptitude_referrals_updated_at ON aptitude_referrals;
CREATE TRIGGER trg_aptitude_referrals_updated_at BEFORE UPDATE ON aptitude_referrals FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_aptitude_evaluations_updated_at ON aptitude_evaluations;
CREATE TRIGGER trg_aptitude_evaluations_updated_at BEFORE UPDATE ON aptitude_evaluations FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_legacy_exam_migrations_updated_at ON legacy_exam_migrations;
CREATE TRIGGER trg_legacy_exam_migrations_updated_at BEFORE UPDATE ON legacy_exam_migrations FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();
