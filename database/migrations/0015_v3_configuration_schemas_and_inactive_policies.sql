-- ============================================================================
-- NAVIS EIMS V3 — MIGRATION 0015
-- Canonical Policy Configuration Schemas (Fail-Closed / Unapproved Values Inactive)
--
-- OWNER DECISION COMPLIANCE:
-- - D-02 (PAYMENT_GATEWAY_SETTINGS): Deferred to Prompt 04 (no provider activated)
-- - D-03 (TUITION_POLICY): Structure proposed only (no thresholds activated)
-- - D-04 (PROMISSORY_NOTE_POLICY, EXAM_PERMIT_POLICY): Structure proposed only
-- - D-05 (TRANSCRIPT_REQUEST_POLICY): Structure proposed only
-- - D-06 (FINANCIAL_CORRECTION_POLICY): Structure proposed only
-- ============================================================================

INSERT INTO configuration_schemas (config_type, schema_version, json_schema, description, is_active)
VALUES
  (
    'TUITION_POLICY',
    'v3.0',
    '{
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "type": "object",
      "required": ["downpayment_minimum_percent", "installment_schedule", "allow_partial_downpayment"],
      "properties": {
        "downpayment_minimum_percent": { "type": "number", "minimum": 0, "maximum": 100 },
        "allow_partial_downpayment": { "type": "boolean" },
        "installment_schedule": {
          "type": "array",
          "items": {
            "type": "object",
            "required": ["period_code", "percent"],
            "properties": {
              "period_code": { "type": "string" },
              "percent": { "type": "number", "minimum": 0, "maximum": 100 }
            }
          }
        }
      }
    }'::jsonb,
    'Institutional tuition downpayment and installment schedule schema (D-03 pending owner confirmation; inactive until approved).',
    TRUE
  ),
  (
    'PROMISSORY_NOTE_POLICY',
    'v3.0',
    '{
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "type": "object",
      "required": ["max_deferral_percent", "approval_role_codes", "max_active_notes_per_term"],
      "properties": {
        "max_deferral_percent": { "type": "number", "minimum": 0, "maximum": 100 },
        "approval_role_codes": { "type": "array", "items": { "type": "string" }, "minItems": 1 },
        "max_active_notes_per_term": { "type": "integer", "minimum": 1 }
      }
    }'::jsonb,
    'Promissory note eligibility and approval authority schema (D-04 pending owner confirmation; inactive until approved).',
    TRUE
  ),
  (
    'EXAM_PERMIT_POLICY',
    'v3.0',
    '{
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "type": "object",
      "required": ["required_paid_percent_by_period", "allow_promissory_override"],
      "properties": {
        "required_paid_percent_by_period": {
          "type": "object",
          "additionalProperties": { "type": "number", "minimum": 0, "maximum": 100 }
        },
        "allow_promissory_override": { "type": "boolean" }
      }
    }'::jsonb,
    'Examination permit release payment threshold schema (D-04 pending owner confirmation; inactive until approved).',
    TRUE
  ),
  (
    'TRANSCRIPT_REQUEST_POLICY',
    'v3.0',
    '{
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "type": "object",
      "required": ["fee_per_copy_php", "require_clearance", "processing_days_sla"],
      "properties": {
        "fee_per_copy_php": { "type": "number", "minimum": 0 },
        "require_clearance": { "type": "boolean" },
        "processing_days_sla": { "type": "integer", "minimum": 1 }
      }
    }'::jsonb,
    'Official Transcript request fee, clearance requirement, and processing SLA schema (D-05 pending owner confirmation; inactive until approved).',
    TRUE
  ),
  (
    'FINANCIAL_CORRECTION_POLICY',
    'v3.0',
    '{
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "type": "object",
      "required": ["dual_control_required", "approver_role_codes", "max_days_for_void"],
      "properties": {
        "dual_control_required": { "type": "boolean", "const": true },
        "approver_role_codes": { "type": "array", "items": { "type": "string" }, "minItems": 1 },
        "max_days_for_void": { "type": "integer", "minimum": 0 }
      }
    }'::jsonb,
    'Dual-control financial void, reversal, and adjustment policy schema (D-06 pending owner confirmation; inactive until approved).',
    TRUE
  ),
  (
    'PAYMENT_GATEWAY_SETTINGS',
    'v3.0',
    '{
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "type": "object",
      "required": ["provider_code", "mode", "webhook_signature_required"],
      "properties": {
        "provider_code": { "type": "string" },
        "mode": { "type": "string", "enum": ["disabled", "sandbox", "live"] },
        "webhook_signature_required": { "type": "boolean", "const": true }
      }
    }'::jsonb,
    'Provider-neutral online payment gateway configuration schema (D-02 deferred to Prompt 04; disabled by default).',
    TRUE
  ),
  (
    'DOCUMENT_LAYOUT_CONFIG',
    'v3.0',
    '{
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "type": "object",
      "required": ["paper_size", "orientation", "signatory_blocks"],
      "properties": {
        "paper_size": { "type": "string", "enum": ["LETTER", "A4", "FOLIO"] },
        "orientation": { "type": "string", "enum": ["portrait", "landscape"] },
        "signatory_blocks": { "type": "array", "items": { "type": "object" } }
      }
    }'::jsonb,
    'Bond-paper institutional printout layout configuration for COR, Official Receipts, Exam Permits, and Referrals.',
    TRUE
  )
ON CONFLICT (config_type, schema_version) DO NOTHING;

-- Helper function: Fail-closed lookup of active approved policy configuration
CREATE OR REPLACE FUNCTION navis_require_active_policy(
  p_institution_id UUID,
  p_config_type VARCHAR,
  p_campus_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_def JSONB;
BEGIN
  SELECT sc.definition
  INTO v_def
  FROM public.system_configurations sc
  WHERE sc.institution_id = p_institution_id
    AND sc.config_type = p_config_type
    AND sc.approval_status = 'approved'
    AND sc.effective_from <= NOW()
    AND (sc.effective_to IS NULL OR sc.effective_to > NOW())
    AND (sc.campus_id IS NULL OR sc.campus_id = p_campus_id)
  ORDER BY (sc.campus_id IS NOT NULL) DESC, sc.version_number DESC
  LIMIT 1;

  IF v_def IS NULL THEN
    RAISE EXCEPTION 'Policy % is not yet approved/active for institution % (fail-closed pending owner decision).',
      p_config_type, p_institution_id;
  END IF;

  RETURN v_def;
END;
$$;
