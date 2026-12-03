-- ============================================================================
-- NAVIS EIMS V2.0 — MIGRATION 0007
-- Immutable Finance Ledger, Typed Tuition Schedules, Transaction-Safe OR Series,
-- Shared Cashier POS, Promissory Notes & Exam Permits
-- Covers Master Workflows WF-002, WF-003, WF-005 & WF-006 (Multi-Campus Ready)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. TYPED TUITION & FEE RATE SCHEDULES (GATE 11 / WF-005)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tuition_rate_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  -- NULL campus_id = institution-wide default; non-NULL = campus-specific rate
  campus_id UUID REFERENCES campuses(id) ON DELETE RESTRICT,
  program_id UUID NOT NULL REFERENCES programs(id) ON DELETE RESTRICT,
  term_id UUID REFERENCES academic_terms(id) ON DELETE RESTRICT,
  -- Declarative applicability rules & installment schedule live in JSONB config
  tuition_policy_config_id UUID REFERENCES system_configurations(id) ON DELETE RESTRICT,
  version_number INT NOT NULL DEFAULT 1 CHECK (version_number >= 1),
  tuition_per_unit NUMERIC(12,2) NOT NULL CHECK (tuition_per_unit >= 0),
  misc_fee NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (misc_fee >= 0),
  lab_fee_per_unit NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (lab_fee_per_unit >= 0),
  registration_fee NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (registration_fee >= 0),
  installment_charge NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (installment_charge >= 0),
  downpayment_rate NUMERIC(5,4) NOT NULL DEFAULT 0.3000 CHECK (downpayment_rate >= 0 AND downpayment_rate <= 1),
  effective_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  effective_to TIMESTAMPTZ,
  approval_status VARCHAR(25) NOT NULL DEFAULT 'draft'
    CHECK (approval_status IN ('draft', 'pending_approval', 'approved', 'superseded', 'archived')),
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  approved_by UUID REFERENCES users(id) ON DELETE RESTRICT,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id),
  CHECK (effective_to IS NULL OR effective_to > effective_from)
);

CREATE INDEX IF NOT EXISTS idx_tuition_schedules_lookup
  ON tuition_rate_schedules(institution_id, campus_id, program_id, approval_status);

-- ----------------------------------------------------------------------------
-- 2. IMMUTABLE ISSUED STUDENT ASSESSMENTS (GATE 13 / WF-001A & WF-001B)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS student_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  assessment_number VARCHAR(60) NOT NULL,
  enrollment_id UUID NOT NULL REFERENCES student_enrollments(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  term_id UUID NOT NULL REFERENCES academic_terms(id) ON DELETE RESTRICT,
  tuition_rate_schedule_id UUID NOT NULL REFERENCES tuition_rate_schedules(id) ON DELETE RESTRICT,
  tuition_policy_config_id UUID REFERENCES system_configurations(id) ON DELETE RESTRICT,
  payment_plan VARCHAR(20) NOT NULL DEFAULT 'installment'
    CHECK (payment_plan IN ('full', 'installment', 'scholarship_sponsored')),
  gross_amount NUMERIC(12,2) NOT NULL CHECK (gross_amount >= 0),
  discount_amount NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (discount_amount >= 0),
  installment_charge NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (installment_charge >= 0),
  net_assessment NUMERIC(12,2) NOT NULL CHECK (net_assessment >= 0),
  status VARCHAR(25) NOT NULL DEFAULT 'issued'
    CHECK (status IN ('issued', 'superseded', 'voided')),
  supersedes_assessment_id UUID REFERENCES student_assessments(id) ON DELETE RESTRICT,
  issued_by_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Frozen snapshot of rates, units, and calculation breakdown at issuance time
  calculation_snapshot JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, assessment_number),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id)
);

CREATE INDEX IF NOT EXISTS idx_student_assessments_student_term
  ON student_assessments(institution_id, campus_id, student_id, term_id, status);

-- Strictly prevent retroactive mutation of issued assessment amounts
CREATE OR REPLACE FUNCTION navis_guard_issued_assessment()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.gross_amount IS DISTINCT FROM OLD.gross_amount
     OR NEW.discount_amount IS DISTINCT FROM OLD.discount_amount
     OR NEW.installment_charge IS DISTINCT FROM OLD.installment_charge
     OR NEW.net_assessment IS DISTINCT FROM OLD.net_assessment
     OR NEW.tuition_rate_schedule_id IS DISTINCT FROM OLD.tuition_rate_schedule_id
     OR NEW.calculation_snapshot IS DISTINCT FROM OLD.calculation_snapshot THEN
    RAISE EXCEPTION 'Issued assessment % is immutable. Issue a superseding assessment or approved adjustment instead.', OLD.assessment_number;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_student_assessments_immutability ON student_assessments;
CREATE TRIGGER trg_student_assessments_immutability
  BEFORE UPDATE ON student_assessments
  FOR EACH ROW EXECUTE FUNCTION navis_guard_issued_assessment();

DROP TRIGGER IF EXISTS trg_student_assessments_no_delete ON student_assessments;
CREATE TRIGGER trg_student_assessments_no_delete
  BEFORE DELETE ON student_assessments
  FOR EACH ROW EXECUTE FUNCTION navis_block_immutable_mutation();

CREATE TABLE IF NOT EXISTS assessment_line_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES student_assessments(id) ON DELETE RESTRICT,
  item_type VARCHAR(30) NOT NULL
    CHECK (item_type IN ('tuition', 'laboratory', 'miscellaneous', 'registration', 'installment_charge', 'discount', 'other')),
  description VARCHAR(200) NOT NULL,
  quantity NUMERIC(8,2) NOT NULL DEFAULT 1.00 CHECK (quantity >= 0),
  unit_amount NUMERIC(12,2) NOT NULL,
  line_total NUMERIC(12,2) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_assessment_line_items_asm ON assessment_line_items(assessment_id);

DROP TRIGGER IF EXISTS trg_assessment_line_items_immutable ON assessment_line_items;
CREATE TRIGGER trg_assessment_line_items_immutable
  BEFORE UPDATE OR DELETE ON assessment_line_items
  FOR EACH ROW EXECUTE FUNCTION navis_block_immutable_mutation();

-- ----------------------------------------------------------------------------
-- 3. TRANSACTION-SAFE OFFICIAL RECEIPT SERIES (GATE 14A / WF-006)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS receipt_series (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  cashier_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  series_prefix VARCHAR(30) NOT NULL,
  start_number BIGINT NOT NULL CHECK (start_number > 0),
  end_number BIGINT NOT NULL CHECK (end_number >= start_number),
  next_number BIGINT NOT NULL CHECK (next_number >= start_number AND next_number <= end_number + 1),
  status VARCHAR(20) NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'exhausted', 'deactivated')),
  allocated_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  allocated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id)
);

CREATE INDEX IF NOT EXISTS idx_receipt_series_cashier
  ON receipt_series(institution_id, campus_id, cashier_user_id, status);

-- Prevent overlapping OR number ranges within the same institution, campus, and prefix
CREATE OR REPLACE FUNCTION navis_prevent_receipt_series_overlap()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM receipt_series rs
    WHERE rs.institution_id = NEW.institution_id
      AND rs.campus_id = NEW.campus_id
      AND rs.series_prefix = NEW.series_prefix
      AND rs.id <> NEW.id
      AND NEW.start_number <= rs.end_number
      AND NEW.end_number >= rs.start_number
  ) THEN
    RAISE EXCEPTION 'Overlapping receipt series range (%: % - %) on campus %.',
      NEW.series_prefix, NEW.start_number, NEW.end_number, NEW.campus_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_receipt_series_no_overlap ON receipt_series;
CREATE TRIGGER trg_receipt_series_no_overlap
  BEFORE INSERT OR UPDATE ON receipt_series
  FOR EACH ROW EXECUTE FUNCTION navis_prevent_receipt_series_overlap();

-- Concurrency-safe atomic OR number allocator using row-level locking
CREATE OR REPLACE FUNCTION navis_allocate_next_receipt_number(p_series_id UUID)
RETURNS VARCHAR
LANGUAGE plpgsql
AS $$
DECLARE
  v_series receipt_series%ROWTYPE;
  v_allocated_num BIGINT;
  v_formatted_or VARCHAR(80);
BEGIN
  SELECT * INTO v_series
  FROM receipt_series
  WHERE id = p_series_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Receipt series % not found.', p_series_id;
  END IF;

  IF v_series.status <> 'active' THEN
    RAISE EXCEPTION 'Receipt series % is not active (status=%).', p_series_id, v_series.status;
  END IF;

  IF v_series.next_number > v_series.end_number THEN
    RAISE EXCEPTION 'Receipt series % is exhausted.', p_series_id;
  END IF;

  v_allocated_num := v_series.next_number;
  v_formatted_or := v_series.series_prefix || LPAD(v_allocated_num::TEXT, 6, '0');

  UPDATE receipt_series
  SET next_number = v_allocated_num + 1,
      status = CASE WHEN v_allocated_num + 1 > end_number THEN 'exhausted' ELSE 'active' END,
      updated_at = NOW()
  WHERE id = p_series_id;

  RETURN v_formatted_or;
END;
$$;

-- ----------------------------------------------------------------------------
-- 4. CASHIER SHIFTS, APPEND-ONLY FINANCIAL LEDGER & OFFICIAL RECEIPTS (GATE 14B)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cashier_shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  cashier_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  closed_at TIMESTAMPTZ,
  opening_float NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (opening_float >= 0),
  closing_declared NUMERIC(12,2),
  status VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed', 'reconciled')),
  reconciled_by UUID REFERENCES users(id) ON DELETE RESTRICT,
  notes TEXT,
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id)
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_cashier_shifts_open
  ON cashier_shifts(institution_id, campus_id, cashier_user_id)
  WHERE status = 'open';

-- Immutable append-only financial ledger (reversals/adjustments insert offsetting rows)
CREATE TABLE IF NOT EXISTS financial_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  assessment_id UUID REFERENCES student_assessments(id) ON DELETE RESTRICT,
  shift_id UUID REFERENCES cashier_shifts(id) ON DELETE RESTRICT,
  idempotency_key VARCHAR(120) UNIQUE,
  transaction_type VARCHAR(20) NOT NULL
    CHECK (transaction_type IN ('payment', 'reversal', 'adjustment', 'refund')),
  payment_category VARCHAR(35) NOT NULL
    CHECK (payment_category IN (
      'enrollment_downpayment', 'enrollment_full', 'exam_payment',
      'pn_partial', 'pn_settlement', 'misc_fee', 'adjustment_credit', 'reversal_offset'
    )),
  payment_mode VARCHAR(30) NOT NULL
    CHECK (payment_mode IN ('cash', 'gcash', 'bank_transfer', 'check', 'card', 'journal_entry')),
  payment_reference_no VARCHAR(100),
  -- Positive for payments, negative for reversals/refunds/credits
  amount NUMERIC(12,2) NOT NULL CHECK (amount <> 0),
  amount_tendered NUMERIC(12,2),
  change_given NUMERIC(12,2),
  reference_transaction_id UUID REFERENCES financial_transactions(id) ON DELETE RESTRICT,
  reason TEXT,
  posted_by_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  approved_by_user_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  posted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id)
);

CREATE INDEX IF NOT EXISTS idx_fin_tx_student_asm
  ON financial_transactions(institution_id, campus_id, student_id, assessment_id, posted_at DESC);

DROP TRIGGER IF EXISTS trg_financial_transactions_immutable ON financial_transactions;
CREATE TRIGGER trg_financial_transactions_immutable
  BEFORE UPDATE OR DELETE ON financial_transactions
  FOR EACH ROW EXECUTE FUNCTION navis_block_immutable_mutation();

CREATE TABLE IF NOT EXISTS official_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  transaction_id UUID NOT NULL UNIQUE REFERENCES financial_transactions(id) ON DELETE RESTRICT,
  receipt_series_id UUID NOT NULL REFERENCES receipt_series(id) ON DELETE RESTRICT,
  receipt_number VARCHAR(80) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'issued' CHECK (status IN ('issued', 'void_requested', 'voided')),
  void_requested_by UUID REFERENCES users(id) ON DELETE RESTRICT,
  void_approved_by UUID REFERENCES users(id) ON DELETE RESTRICT,
  void_reversal_transaction_id UUID REFERENCES financial_transactions(id) ON DELETE RESTRICT,
  void_reason TEXT,
  voided_at TIMESTAMPTZ,
  receipt_snapshot JSONB NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, campus_id, receipt_number),
  CHECK (
    (status = 'voided' AND void_approved_by IS NOT NULL AND void_reversal_transaction_id IS NOT NULL AND void_reason IS NOT NULL)
    OR status <> 'voided'
  )
);

DROP TRIGGER IF EXISTS trg_official_receipts_no_delete ON official_receipts;
CREATE TRIGGER trg_official_receipts_no_delete
  BEFORE DELETE ON official_receipts
  FOR EACH ROW EXECUTE FUNCTION navis_block_immutable_mutation();

-- ----------------------------------------------------------------------------
-- 5. PROMISSORY NOTES (WF-003) & EXAM PERMITS (WF-002 & WF-003)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS promissory_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  pn_number VARCHAR(60) NOT NULL,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  assessment_id UUID NOT NULL REFERENCES student_assessments(id) ON DELETE RESTRICT,
  term_id UUID NOT NULL REFERENCES academic_terms(id) ON DELETE RESTRICT,
  exam_period_code VARCHAR(30) NOT NULL,
  pn_policy_config_id UUID NOT NULL REFERENCES system_configurations(id) ON DELETE RESTRICT,
  promised_amount NUMERIC(12,2) NOT NULL CHECK (promised_amount > 0),
  partial_payment_required NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (partial_payment_required >= 0),
  partial_payment_tx_id UUID REFERENCES financial_transactions(id) ON DELETE RESTRICT,
  settlement_tx_id UUID REFERENCES financial_transactions(id) ON DELETE RESTRICT,
  due_date DATE NOT NULL,
  status VARCHAR(25) NOT NULL DEFAULT 'requested'
    CHECK (status IN ('requested', 'approved', 'rejected', 'awaiting_partial_payment', 'active', 'settled', 'defaulted', 'cancelled')),
  requested_by_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  approved_by_user_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  decided_at TIMESTAMPTZ,
  remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, pn_number),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id)
);

CREATE INDEX IF NOT EXISTS idx_promissory_notes_student_status
  ON promissory_notes(institution_id, campus_id, student_id, term_id, status);

CREATE TABLE IF NOT EXISTS exam_permits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  permit_number VARCHAR(60) NOT NULL,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  term_id UUID NOT NULL REFERENCES academic_terms(id) ON DELETE RESTRICT,
  exam_period_code VARCHAR(30) NOT NULL,
  permit_type VARCHAR(25) NOT NULL CHECK (permit_type IN ('normal', 'promissory_note')),
  transaction_id UUID REFERENCES financial_transactions(id) ON DELETE RESTRICT,
  promissory_note_id UUID REFERENCES promissory_notes(id) ON DELETE RESTRICT,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'expired')),
  issued_by_user_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  revoked_reason TEXT,
  UNIQUE (institution_id, permit_number),
  CHECK (
    (permit_type = 'normal' AND transaction_id IS NOT NULL)
    OR (permit_type = 'promissory_note' AND promissory_note_id IS NOT NULL)
  )
);

-- At most one active permit per student per term per exam period
CREATE UNIQUE INDEX IF NOT EXISTS uq_exam_permits_active
  ON exam_permits(student_id, term_id, exam_period_code)
  WHERE status = 'active';

-- Attach updated_at triggers
DROP TRIGGER IF EXISTS trg_tuition_schedules_updated_at ON tuition_rate_schedules;
CREATE TRIGGER trg_tuition_schedules_updated_at BEFORE UPDATE ON tuition_rate_schedules FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_receipt_series_updated_at ON receipt_series;
CREATE TRIGGER trg_receipt_series_updated_at BEFORE UPDATE ON receipt_series FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_promissory_notes_updated_at ON promissory_notes;
CREATE TRIGGER trg_promissory_notes_updated_at BEFORE UPDATE ON promissory_notes FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();
