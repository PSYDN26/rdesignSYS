-- ============================================================================
-- NAVIS EIMS V3 — MIGRATION 0014
-- Provider-Neutral Payment Checkout Sessions, Signed Gateway Webhook Events,
-- and Payment Allocations (Owner Decision D-02: Provider Selection Deferred)
-- ============================================================================

CREATE TABLE IF NOT EXISTS payment_checkout_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  student_id UUID REFERENCES students(id) ON DELETE RESTRICT,
  application_id UUID REFERENCES applications(id) ON DELETE RESTRICT,
  assessment_id UUID REFERENCES student_assessments(id) ON DELETE RESTRICT,
  initiated_by_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  idempotency_key VARCHAR(120) NOT NULL,
  -- Provider-neutral adapter key (no live provider activated until D-02 approval)
  provider_code VARCHAR(40) NOT NULL DEFAULT 'unconfigured_sandbox',
  provider_session_id VARCHAR(160),
  -- Server-derived payable amount & currency (never trusted from client input)
  currency_code CHAR(3) NOT NULL DEFAULT 'PHP',
  amount_due NUMERIC(12,2) NOT NULL CHECK (amount_due > 0),
  checkout_url TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'created'
    CHECK (status IN ('created', 'pending_provider', 'settled', 'failed', 'expired', 'cancelled')),
  expires_at TIMESTAMPTZ,
  settled_at TIMESTAMPTZ,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, idempotency_key),
  CHECK (student_id IS NOT NULL OR application_id IS NOT NULL),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id)
);

CREATE INDEX IF NOT EXISTS idx_payment_checkout_sessions_owner
  ON payment_checkout_sessions(institution_id, initiated_by_user_id, status);

CREATE TABLE IF NOT EXISTS payment_gateway_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  checkout_session_id UUID REFERENCES payment_checkout_sessions(id) ON DELETE RESTRICT,
  provider_code VARCHAR(40) NOT NULL,
  provider_event_id VARCHAR(160) NOT NULL,
  event_type VARCHAR(80) NOT NULL,
  signature_verified BOOLEAN NOT NULL DEFAULT FALSE,
  payload JSONB NOT NULL,
  processing_status VARCHAR(25) NOT NULL DEFAULT 'received'
    CHECK (processing_status IN ('received', 'processed', 'ignored_duplicate', 'rejected_signature', 'failed')),
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  processed_at TIMESTAMPTZ,
  -- Strict webhook idempotency per provider
  UNIQUE (provider_code, provider_event_id)
);

DROP TRIGGER IF EXISTS trg_payment_gateway_events_no_delete ON payment_gateway_events;
CREATE TRIGGER trg_payment_gateway_events_no_delete
  BEFORE DELETE ON payment_gateway_events
  FOR EACH ROW EXECUTE FUNCTION navis_block_immutable_mutation();

CREATE TABLE IF NOT EXISTS payment_allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  financial_transaction_id UUID NOT NULL REFERENCES financial_transactions(id) ON DELETE RESTRICT,
  student_assessment_id UUID REFERENCES student_assessments(id) ON DELETE RESTRICT,
  targeted_charge_recipient_id UUID REFERENCES targeted_charge_recipients(id) ON DELETE RESTRICT,
  allocated_amount NUMERIC(12,2) NOT NULL CHECK (allocated_amount > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (student_assessment_id IS NOT NULL OR targeted_charge_recipient_id IS NOT NULL),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id)
);

DROP TRIGGER IF EXISTS trg_payment_allocations_immutable ON payment_allocations;
CREATE TRIGGER trg_payment_allocations_immutable
  BEFORE UPDATE OR DELETE ON payment_allocations
  FOR EACH ROW EXECUTE FUNCTION navis_block_immutable_mutation();

DROP TRIGGER IF EXISTS trg_payment_checkout_sessions_updated_at ON payment_checkout_sessions;
CREATE TRIGGER trg_payment_checkout_sessions_updated_at
  BEFORE UPDATE ON payment_checkout_sessions
  FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();
