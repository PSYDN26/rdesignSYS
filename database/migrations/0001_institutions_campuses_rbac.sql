-- ============================================================================
-- NAVIS EIMS V2.0 — MIGRATION 0001
-- Multi-Campus Tenancy, Identity, Three-Tier RBAC/ABAC & Immutable Audit Logs
-- Target Engine: PostgreSQL 15+ (Compatible with Bolt Cloud / Supabase & Standard PG)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- SHARED TIMESTAMP TRIGGER FUNCTION
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION navis_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. INSTITUTIONS & MULTI-CAMPUS TENANCY
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS institutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(30) NOT NULL UNIQUE,
  name VARCHAR(200) NOT NULL,
  short_name VARCHAR(60) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'inactive', 'suspended')),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS campuses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  code VARCHAR(30) NOT NULL,
  name VARCHAR(200) NOT NULL,
  campus_type VARCHAR(30) NOT NULL DEFAULT 'branch'
    CHECK (campus_type IN ('main', 'branch', 'satellite', 'training_center')),
  address_line TEXT,
  city VARCHAR(100),
  province VARCHAR(100),
  timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Manila',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, code),
  UNIQUE (institution_id, id)
);

CREATE INDEX IF NOT EXISTS idx_campuses_institution ON campuses(institution_id, is_active);

-- ----------------------------------------------------------------------------
-- 2. AUTHENTICATED USER ACCOUNTS & SESSIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  home_campus_id UUID REFERENCES campuses(id) ON DELETE RESTRICT,
  -- Optional link to Bolt Cloud / Supabase auth.users(id)
  auth_user_id UUID UNIQUE,
  email VARCHAR(160) NOT NULL,
  password_hash TEXT,
  display_name VARCHAR(160) NOT NULL,
  account_type VARCHAR(20) NOT NULL
    CHECK (account_type IN ('staff', 'faculty', 'student', 'applicant', 'system')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, email),
  FOREIGN KEY (institution_id, home_campus_id) REFERENCES campuses(institution_id, id)
);

CREATE INDEX IF NOT EXISTS idx_users_institution_type ON users(institution_id, account_type, is_active);
CREATE INDEX IF NOT EXISTS idx_users_home_campus ON users(home_campus_id);

CREATE TABLE IF NOT EXISTS user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) NOT NULL UNIQUE,
  ip_address VARCHAR(64),
  user_agent TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_sessions_user ON user_sessions(user_id, expires_at);

CREATE TABLE IF NOT EXISTS staff_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  employee_number VARCHAR(50) NOT NULL,
  department_code VARCHAR(50) NOT NULL,
  office_code VARCHAR(50),
  position_title VARCHAR(120) NOT NULL,
  prc_rpm_license_number VARCHAR(60),
  prc_license_valid_until DATE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, employee_number)
);

CREATE INDEX IF NOT EXISTS idx_staff_profiles_office ON staff_profiles(institution_id, office_code);

-- ----------------------------------------------------------------------------
-- 3. THREE-TIER ACCESS CONTROL (PRODUCT -> SCREEN -> OPERATION + CAMPUS ABAC)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
  code VARCHAR(40) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS institution_products (
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  product_code VARCHAR(40) NOT NULL REFERENCES products(code) ON DELETE RESTRICT,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  enabled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (institution_id, product_code)
);

CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  code VARCHAR(50) NOT NULL,
  title VARCHAR(120) NOT NULL,
  department_code VARCHAR(50),
  is_system_role BOOLEAN NOT NULL DEFAULT FALSE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, code)
);

CREATE TABLE IF NOT EXISTS permissions (
  code VARCHAR(100) PRIMARY KEY,
  product_code VARCHAR(40) NOT NULL REFERENCES products(code) ON DELETE RESTRICT,
  -- Strictly separates product access, read-only screen access, and backend operations
  permission_kind VARCHAR(20) NOT NULL
    CHECK (permission_kind IN ('product', 'screen', 'operation')),
  resource_key VARCHAR(80) NOT NULL,
  action_key VARCHAR(40) NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_permissions_product_kind ON permissions(product_code, permission_kind);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_code VARCHAR(100) NOT NULL REFERENCES permissions(code) ON DELETE CASCADE,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (role_id, permission_code)
);

CREATE TABLE IF NOT EXISTS user_role_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
  -- NULL campus_id means institution-wide (all campuses); non-NULL scopes to a single campus
  campus_id UUID REFERENCES campuses(id) ON DELETE RESTRICT,
  -- Optional ABAC scopes for clearance offices or academic departments
  office_code VARCHAR(50),
  department_code VARCHAR(50),
  effective_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  effective_to TIMESTAMPTZ,
  assigned_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (effective_to IS NULL OR effective_to > effective_from)
);

CREATE INDEX IF NOT EXISTS idx_user_role_assignments_lookup
  ON user_role_assignments(user_id, institution_id, campus_id);

-- ----------------------------------------------------------------------------
-- 4. PLATFORM-WIDE IMMUTABLE AUDIT LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID REFERENCES campuses(id) ON DELETE RESTRICT,
  actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  actor_display_name VARCHAR(160) NOT NULL,
  action_type VARCHAR(80) NOT NULL,
  target_table VARCHAR(80) NOT NULL,
  target_id UUID,
  sensitivity_class VARCHAR(20) NOT NULL DEFAULT 'standard'
    CHECK (sensitivity_class IN ('standard', 'financial', 'academic', 'medical', 'psychological', 'security')),
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_inst_time ON audit_logs(institution_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON audit_logs(actor_user_id, action_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_target ON audit_logs(target_table, target_id);

CREATE OR REPLACE FUNCTION navis_block_immutable_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'Table % is append-only; UPDATE and DELETE are prohibited.', TG_TABLE_NAME;
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_logs_immutable ON audit_logs;
CREATE TRIGGER trg_audit_logs_immutable
  BEFORE UPDATE OR DELETE ON audit_logs
  FOR EACH ROW EXECUTE FUNCTION navis_block_immutable_mutation();

-- Attach updated_at triggers
DROP TRIGGER IF EXISTS trg_institutions_updated_at ON institutions;
CREATE TRIGGER trg_institutions_updated_at BEFORE UPDATE ON institutions FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_campuses_updated_at ON campuses;
CREATE TRIGGER trg_campuses_updated_at BEFORE UPDATE ON campuses FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_staff_profiles_updated_at ON staff_profiles;
CREATE TRIGGER trg_staff_profiles_updated_at BEFORE UPDATE ON staff_profiles FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_roles_updated_at ON roles;
CREATE TRIGGER trg_roles_updated_at BEFORE UPDATE ON roles FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();
