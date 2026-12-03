-- ============================================================================
-- NAVIS EIMS V2.0 — MIGRATION 0002
-- Shared Configuration Engine (Versioned, Schema-Validated, Immutable JSONB)
-- & Object Storage File Metadata Registry
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. CONFIGURATION SCHEMA REGISTRY
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS configuration_schemas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  config_type VARCHAR(60) NOT NULL,
  schema_version VARCHAR(30) NOT NULL,
  -- Approved JSON Schema (Draft 2020-12) validated by backend before writes
  json_schema JSONB NOT NULL,
  description TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (config_type, schema_version)
);

-- ----------------------------------------------------------------------------
-- 2. SHARED VERSIONED SYSTEM CONFIGURATIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS system_configurations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  -- Optional campus scope for multi-campus overrides (NULL = institution-wide)
  campus_id UUID REFERENCES campuses(id) ON DELETE RESTRICT,
  config_key VARCHAR(100) NOT NULL,
  config_type VARCHAR(60) NOT NULL,
  scope_type VARCHAR(30) NOT NULL
    CHECK (scope_type IN ('institution', 'campus', 'department', 'program', 'term', 'section')),
  scope_id UUID,
  version_number INT NOT NULL CHECK (version_number >= 1),
  schema_version VARCHAR(30) NOT NULL,
  -- Declarative configuration payload only (NO executable JS/SQL code permitted)
  definition JSONB NOT NULL,
  approval_status VARCHAR(25) NOT NULL DEFAULT 'draft'
    CHECK (approval_status IN ('draft', 'pending_approval', 'approved', 'rejected', 'superseded', 'archived')),
  effective_from TIMESTAMPTZ NOT NULL,
  effective_to TIMESTAMPTZ,
  supersedes_config_id UUID REFERENCES system_configurations(id) ON DELETE RESTRICT,
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  approved_by UUID REFERENCES users(id) ON DELETE RESTRICT,
  approved_at TIMESTAMPTZ,
  rejection_remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  FOREIGN KEY (config_type, schema_version) REFERENCES configuration_schemas(config_type, schema_version),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id),
  UNIQUE (institution_id, config_key, version_number),
  CHECK (effective_to IS NULL OR effective_to > effective_from),
  CHECK (
    (approval_status = 'approved' AND approved_by IS NOT NULL AND approved_at IS NOT NULL)
    OR approval_status <> 'approved'
  )
);

CREATE INDEX IF NOT EXISTS idx_sys_configs_lookup
  ON system_configurations(institution_id, campus_id, config_type, scope_type, scope_id, approval_status);

CREATE INDEX IF NOT EXISTS idx_sys_configs_effective
  ON system_configurations(institution_id, config_type, effective_from, effective_to)
  WHERE approval_status = 'approved';

-- Enforce immutability once approved (changes must create version_number + 1)
CREATE OR REPLACE FUNCTION navis_guard_approved_configuration()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF OLD.approval_status IN ('approved', 'superseded', 'archived') THEN
    IF NEW.definition IS DISTINCT FROM OLD.definition
       OR NEW.config_type IS DISTINCT FROM OLD.config_type
       OR NEW.schema_version IS DISTINCT FROM OLD.schema_version
       OR NEW.scope_type IS DISTINCT FROM OLD.scope_type
       OR NEW.scope_id IS DISTINCT FROM OLD.scope_id
       OR NEW.version_number IS DISTINCT FROM OLD.version_number
       OR NEW.effective_from IS DISTINCT FROM OLD.effective_from THEN
      RAISE EXCEPTION 'Approved configuration % (v%) is immutable. Create a new version instead.', OLD.config_key, OLD.version_number;
    END IF;
    -- Only lifecycle transitions (approved -> superseded/archived, superseded -> archived) are permitted
    IF NEW.approval_status NOT IN ('approved', 'superseded', 'archived') THEN
      RAISE EXCEPTION 'Invalid lifecycle transition from % to % for configuration %.', OLD.approval_status, NEW.approval_status, OLD.config_key;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sys_configs_immutability ON system_configurations;
CREATE TRIGGER trg_sys_configs_immutability
  BEFORE UPDATE ON system_configurations
  FOR EACH ROW EXECUTE FUNCTION navis_guard_approved_configuration();

DROP TRIGGER IF EXISTS trg_sys_configs_no_delete ON system_configurations;
CREATE TRIGGER trg_sys_configs_no_delete
  BEFORE DELETE ON system_configurations
  FOR EACH ROW EXECUTE FUNCTION navis_block_immutable_mutation();

DROP TRIGGER IF EXISTS trg_sys_configs_updated_at ON system_configurations;
CREATE TRIGGER trg_sys_configs_updated_at
  BEFORE UPDATE ON system_configurations
  FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. CONFIGURATION AUDIT HISTORY (APPEND-ONLY)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS configuration_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  configuration_id UUID NOT NULL REFERENCES system_configurations(id) ON DELETE RESTRICT,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  event_type VARCHAR(30) NOT NULL
    CHECK (event_type IN ('created', 'updated_draft', 'submitted', 'approved', 'rejected', 'superseded', 'archived')),
  actor_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  remarks TEXT,
  definition_snapshot JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_config_audit_config ON configuration_audit_logs(configuration_id, created_at DESC);

DROP TRIGGER IF EXISTS trg_config_audit_immutable ON configuration_audit_logs;
CREATE TRIGGER trg_config_audit_immutable
  BEFORE UPDATE OR DELETE ON configuration_audit_logs
  FOR EACH ROW EXECUTE FUNCTION navis_block_immutable_mutation();

-- ----------------------------------------------------------------------------
-- 4. OBJECT STORAGE FILE REGISTRY (BOLT CLOUD / S3 STORAGE BACKED)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS stored_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID REFERENCES campuses(id) ON DELETE RESTRICT,
  bucket_name VARCHAR(80) NOT NULL,
  object_key TEXT NOT NULL,
  original_filename VARCHAR(255) NOT NULL,
  mime_type VARCHAR(120) NOT NULL,
  byte_size BIGINT NOT NULL CHECK (byte_size > 0),
  sha256_checksum VARCHAR(64) NOT NULL,
  sensitivity_level VARCHAR(20) NOT NULL DEFAULT 'internal'
    CHECK (sensitivity_level IN ('public', 'internal', 'confidential', 'medical', 'psychological')),
  uploaded_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (bucket_name, object_key)
);

CREATE INDEX IF NOT EXISTS idx_stored_files_inst ON stored_files(institution_id, campus_id, sensitivity_level);
