-- ============================================================================
-- NAVIS EIMS V3 — MIGRATION 0013
-- Coordinated CR-001 Dynamic Charge Catalog & Targeted Student Charges,
-- Official Transcript Requests (F81/F82), Immutable Document Issuances,
-- Dual-Control Financial Correction Requests, and Receipt Release Controls
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. DYNAMIC CHARGE CATALOG & REPEATABLE OTHER CHARGE RULES (CR-001)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS charge_catalog_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  code VARCHAR(40) NOT NULL,
  name VARCHAR(160) NOT NULL,
  description TEXT,
  category VARCHAR(40) NOT NULL DEFAULT 'Miscellaneous'
    CHECK (category IN ('Miscellaneous', 'Laboratory', 'Facility', 'Special', 'Administrative')),
  default_basis VARCHAR(20) NOT NULL DEFAULT 'flat'
    CHECK (default_basis IN ('flat', 'per_unit')),
  default_amount NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (default_amount >= 0),
  status VARCHAR(20) NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'inactive')),
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, code)
);

CREATE TABLE IF NOT EXISTS tuition_other_charge_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  tuition_rate_schedule_id UUID NOT NULL REFERENCES tuition_rate_schedules(id) ON DELETE CASCADE,
  charge_catalog_item_id UUID NOT NULL REFERENCES charge_catalog_items(id) ON DELETE RESTRICT,
  basis VARCHAR(20) NOT NULL DEFAULT 'flat'
    CHECK (basis IN ('flat', 'per_unit')),
  amount NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
  applicability VARCHAR(60) NOT NULL DEFAULT 'All Students',
  sort_order INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tuition_rate_schedule_id, charge_catalog_item_id)
);

-- ----------------------------------------------------------------------------
-- 2. TARGETED STUDENT CHARGES (CR-001 — DEDUPLICATED, IDEMPOTENT, IMMUTABLE)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS targeted_charge_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID REFERENCES campuses(id) ON DELETE RESTRICT,
  term_id UUID NOT NULL REFERENCES academic_terms(id) ON DELETE RESTRICT,
  charge_catalog_item_id UUID NOT NULL REFERENCES charge_catalog_items(id) ON DELETE RESTRICT,
  idempotency_key VARCHAR(120) NOT NULL,
  targeting_mode VARCHAR(30) NOT NULL
    CHECK (targeting_mode IN ('individual', 'multi_select', 'section_group', 'program')),
  target_criteria_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  amount_per_student NUMERIC(12,2) NOT NULL CHECK (amount_per_student > 0),
  recipient_count INT NOT NULL CHECK (recipient_count > 0),
  total_batch_amount NUMERIC(14,2) NOT NULL CHECK (total_batch_amount > 0),
  due_date DATE,
  remarks TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'posted'
    CHECK (status IN ('posted', 'partially_reversed', 'reversed')),
  posted_by_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  posted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, idempotency_key)
);

CREATE TABLE IF NOT EXISTS targeted_charge_recipients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  batch_id UUID NOT NULL REFERENCES targeted_charge_batches(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  charge_catalog_item_id UUID NOT NULL REFERENCES charge_catalog_items(id) ON DELETE RESTRICT,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  due_date DATE,
  remarks TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'posted'
    CHECK (status IN ('posted', 'settled', 'reversed')),
  reversal_reason TEXT,
  reversed_by_user_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  reversed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Strictly prevents duplicate posting of the same batch to the same student
  UNIQUE (batch_id, student_id),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id)
);

CREATE INDEX IF NOT EXISTS idx_targeted_charge_recipients_student
  ON targeted_charge_recipients(institution_id, student_id, status);

-- Prevent hard deletion of posted targeted charges (use auditable reversal instead)
DROP TRIGGER IF EXISTS trg_targeted_charge_batches_no_delete ON targeted_charge_batches;
CREATE TRIGGER trg_targeted_charge_batches_no_delete
  BEFORE DELETE ON targeted_charge_batches
  FOR EACH ROW EXECUTE FUNCTION navis_block_immutable_mutation();

DROP TRIGGER IF EXISTS trg_targeted_charge_recipients_no_delete ON targeted_charge_recipients;
CREATE TRIGGER trg_targeted_charge_recipients_no_delete
  BEFORE DELETE ON targeted_charge_recipients
  FOR EACH ROW EXECUTE FUNCTION navis_block_immutable_mutation();

-- ----------------------------------------------------------------------------
-- 3. OFFICIAL TRANSCRIPT REQUESTS (F81 / F82) & IMMUTABLE DOCUMENT ISSUANCES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS transcript_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  requested_by_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  request_number VARCHAR(60) NOT NULL,
  purpose VARCHAR(160) NOT NULL,
  copies_requested INT NOT NULL DEFAULT 1 CHECK (copies_requested >= 1),
  remarks TEXT,
  fee_policy_config_id UUID REFERENCES system_configurations(id) ON DELETE RESTRICT,
  fee_amount NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (fee_amount >= 0),
  status VARCHAR(30) NOT NULL DEFAULT 'submitted'
    CHECK (status IN ('submitted', 'for_payment', 'paid', 'processing', 'ready_for_release', 'released', 'rejected', 'cancelled')),
  processed_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  released_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, request_number),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id)
);

CREATE TABLE IF NOT EXISTS official_document_issuances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  document_type VARCHAR(40) NOT NULL
    CHECK (document_type IN ('COR', 'OFFICIAL_RECEIPT', 'EXAM_PERMIT', 'OFFICIAL_TRANSCRIPT', 'REFERRAL_SLIP', 'CLEARANCE_SLIP')),
  document_number VARCHAR(80) NOT NULL,
  source_record_id UUID NOT NULL,
  verification_hash VARCHAR(128) NOT NULL,
  issued_by_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_revoked BOOLEAN NOT NULL DEFAULT FALSE,
  revoked_reason TEXT,
  content_snapshot JSONB NOT NULL,
  UNIQUE (institution_id, document_type, document_number),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id)
);

DROP TRIGGER IF EXISTS trg_official_document_issuances_no_delete ON official_document_issuances;
CREATE TRIGGER trg_official_document_issuances_no_delete
  BEFORE DELETE ON official_document_issuances
  FOR EACH ROW EXECUTE FUNCTION navis_block_immutable_mutation();

-- ----------------------------------------------------------------------------
-- 4. DUAL-CONTROL FINANCIAL CORRECTION REQUESTS (F85) & RECEIPT RELEASE COLUMNS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS financial_correction_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  target_type VARCHAR(30) NOT NULL
    CHECK (target_type IN ('financial_transaction', 'official_receipt', 'student_assessment', 'targeted_charge')),
  target_record_id UUID NOT NULL,
  correction_kind VARCHAR(30) NOT NULL
    CHECK (correction_kind IN ('void', 'reversal', 'adjustment', 'reissue')),
  amount_delta NUMERIC(12,2) NOT NULL,
  reason TEXT NOT NULL,
  policy_config_id UUID REFERENCES system_configurations(id) ON DELETE RESTRICT,
  requester_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  approver_user_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  status VARCHAR(25) NOT NULL DEFAULT 'pending_approval'
    CHECK (status IN ('pending_approval', 'approved', 'rejected', 'executed', 'cancelled')),
  approved_at TIMESTAMPTZ,
  executed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Strict Dual-Control Invariant: requester cannot approve their own financial correction
  CHECK (approver_user_id IS NULL OR requester_user_id <> approver_user_id),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id)
);

ALTER TABLE official_receipts
  ADD COLUMN IF NOT EXISTS release_status VARCHAR(25) NOT NULL DEFAULT 'released'
    CHECK (release_status IN ('pending_release', 'released', 'voided')),
  ADD COLUMN IF NOT EXISTS released_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS released_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL;

DROP TRIGGER IF EXISTS trg_charge_catalog_items_updated_at ON charge_catalog_items;
CREATE TRIGGER trg_charge_catalog_items_updated_at BEFORE UPDATE ON charge_catalog_items FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_transcript_requests_updated_at ON transcript_requests;
CREATE TRIGGER trg_transcript_requests_updated_at BEFORE UPDATE ON transcript_requests FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_financial_correction_requests_updated_at ON financial_correction_requests;
CREATE TRIGGER trg_financial_correction_requests_updated_at BEFORE UPDATE ON financial_correction_requests FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();
