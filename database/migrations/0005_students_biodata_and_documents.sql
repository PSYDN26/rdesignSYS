-- ============================================================================
-- NAVIS EIMS V2.0 — MIGRATION 0005
-- Students (Multi-Campus), Philippine Standard Biodata Profiles,
-- Segregated Medical Records & 8-Document Object-Storage Repository
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. MASTER STUDENT / CADET IDENTITY
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  user_id UUID UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  application_id UUID UNIQUE REFERENCES applications(id) ON DELETE SET NULL,
  student_number VARCHAR(60) NOT NULL,
  program_id UUID NOT NULL REFERENCES programs(id) ON DELETE RESTRICT,
  curriculum_id UUID NOT NULL REFERENCES curricula(id) ON DELETE RESTRICT,
  year_level INT NOT NULL DEFAULT 1 CHECK (year_level BETWEEN 1 AND 6),
  student_classification VARCHAR(25) NOT NULL DEFAULT 'new'
    CHECK (student_classification IN ('new', 'old', 'transferee', 'returnee', 'irregular')),
  priority_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  academic_standing VARCHAR(30) NOT NULL DEFAULT 'good_standing'
    CHECK (academic_standing IN ('good_standing', 'probation', 'dismissed', 'graduated', 'loa')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, student_number),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id)
);

CREATE INDEX IF NOT EXISTS idx_students_campus_program
  ON students(institution_id, campus_id, program_id, is_active);

-- ----------------------------------------------------------------------------
-- 2. STUDENT BIODATA PROFILE (5-STEP PHILIPPINE STANDARD FORM)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS student_profiles (
  student_id UUID PRIMARY KEY REFERENCES students(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  biodata_policy_config_id UUID REFERENCES system_configurations(id) ON DELETE RESTRICT,
  photo_file_id UUID REFERENCES stored_files(id) ON DELETE SET NULL,

  -- Step 1: Personal Information
  surname VARCHAR(100) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  middle_name VARCHAR(100),
  extension_name VARCHAR(20),
  date_of_birth DATE NOT NULL,
  place_of_birth VARCHAR(160) NOT NULL,
  sex VARCHAR(20) NOT NULL CHECK (sex IN ('Male', 'Female')),
  civil_status VARCHAR(30) DEFAULT 'Single',
  citizenship VARCHAR(60) DEFAULT 'Filipino',
  religion VARCHAR(80),
  mobile_number VARCHAR(30) NOT NULL,
  email_address VARCHAR(160) NOT NULL,
  philsys_id_number VARCHAR(40),
  lrn_number VARCHAR(30),

  -- Step 2: Family Background (structured JSONB for father/mother/guardian details)
  family_background JSONB NOT NULL DEFAULT '{}'::jsonb,

  -- Step 3: Addresses (current, permanent, guardian; supports same-as flags)
  address_information JSONB NOT NULL DEFAULT '{}'::jsonb,

  -- Step 4: Educational Background (primary, secondary, SHS, higher ed)
  educational_background JSONB NOT NULL DEFAULT '{}'::jsonb,

  -- Step 5: Legal Oath & Extensible Institution-Configured Fields
  digital_oath_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  digital_oath_accepted_at TIMESTAMPTZ,
  custom_fields JSONB NOT NULL DEFAULT '{}'::jsonb,
  completion_percent SMALLINT NOT NULL DEFAULT 0 CHECK (completion_percent BETWEEN 0 AND 100),

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 3. SEGREGATED RESTRICTED MEDICAL RECORDS (STRICTLY SEPARATE ACCESS)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS student_medical_records (
  student_id UUID PRIMARY KEY REFERENCES students(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  blood_type VARCHAR(10),
  height_cm NUMERIC(5,2),
  weight_kg NUMERIC(5,2),
  -- Encrypted/restricted clinical disclosures, allergies, Ishihara/medical fitness
  medical_disclosures_encrypted TEXT,
  medical_clearance_status VARCHAR(25) NOT NULL DEFAULT 'pending'
    CHECK (medical_clearance_status IN ('pending', 'fit', 'fit_with_conditions', 'unfit')),
  examined_by_user_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  examined_at TIMESTAMPTZ,
  medical_certificate_file_id UUID REFERENCES stored_files(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 4. 8-DOCUMENT REPOSITORY (BACKED BY OBJECT STORAGE)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS student_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  document_type_code VARCHAR(50) NOT NULL,
  file_id UUID NOT NULL REFERENCES stored_files(id) ON DELETE RESTRICT,
  verification_status VARCHAR(25) NOT NULL DEFAULT 'submitted'
    CHECK (verification_status IN ('submitted', 'verified', 'rejected', 'expired')),
  verified_by UUID REFERENCES users(id) ON DELETE RESTRICT,
  verified_at TIMESTAMPTZ,
  remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, document_type_code)
);

CREATE INDEX IF NOT EXISTS idx_student_documents_student ON student_documents(student_id, verification_status);

-- Attach updated_at triggers
DROP TRIGGER IF EXISTS trg_students_updated_at ON students;
CREATE TRIGGER trg_students_updated_at BEFORE UPDATE ON students FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_student_profiles_updated_at ON student_profiles;
CREATE TRIGGER trg_student_profiles_updated_at BEFORE UPDATE ON student_profiles FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_student_medical_updated_at ON student_medical_records;
CREATE TRIGGER trg_student_medical_updated_at BEFORE UPDATE ON student_medical_records FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_student_documents_updated_at ON student_documents;
CREATE TRIGGER trg_student_documents_updated_at BEFORE UPDATE ON student_documents FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();
