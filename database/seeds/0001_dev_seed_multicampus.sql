-- ============================================================================
-- NAVIS EIMS V2.0 — DEVELOPMENT SEED DATA (MULTI-CAMPUS)
-- WARNING: SYNTHETIC DEVELOPMENT DATA ONLY. DO NOT RUN IN PRODUCTION.
-- ============================================================================

DO $$
BEGIN
  IF current_setting('app.environment', true) = 'production' THEN
    RAISE EXCEPTION 'Refusing to execute development seed script in production environment.';
  END IF;
END $$;

-- ----------------------------------------------------------------------------
-- 1. INSTITUTION & TWO SYNTHETIC CAMPUSES (MULTI-CAMPUS VERIFICATION)
-- ----------------------------------------------------------------------------
INSERT INTO institutions (id, code, name, short_name, status)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'SCMBT-DEV',
  'Southwestern College of Maritime, Business and Technology (Dev)',
  'SCMBT',
  'active'
) ON CONFLICT (code) DO NOTHING;

INSERT INTO campuses (id, institution_id, code, name, campus_type, city, province, timezone)
VALUES
  (
    '22222222-2222-2222-2222-222222222201',
    '11111111-1111-1111-1111-111111111111',
    'MAIN',
    'SCMBT Main Campus',
    'main',
    'Subic Bay',
    'Zambales',
    'Asia/Manila'
  ),
  (
    '22222222-2222-2222-2222-222222222202',
    '11111111-1111-1111-1111-111111111111',
    'NORTH',
    'SCMBT North Maritime Branch',
    'branch',
    'Olongapo City',
    'Zambales',
    'Asia/Manila'
  )
ON CONFLICT (institution_id, code) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 2. PRODUCTS & INSTITUTION PRODUCT ENTITLEMENTS
-- ----------------------------------------------------------------------------
INSERT INTO products (code, name, description) VALUES
  ('ADMISSIONS', 'Admissions & Guidance', 'Entrance exam bank, applicant runner, referrals, RPM aptitude, legacy migration'),
  ('REGISTRAR', 'Registrar & Academic Operations', 'Subjects, curricula, enrollment runs, sections, clearance, evaluation, COE'),
  ('FINANCE', 'Accounting & Cashier Operations', 'Tuition schedules, immutable assessments, OR series, shared POS, promissory notes, exam permits'),
  ('FACULTY', 'Faculty Roster & Grading', 'Class rosters, exam permit verification, dynamic policy-driven grading'),
  ('STUDENT_PORTAL', 'Student & Applicant Portal', 'Biodata, 8-doc repository, clearances, assessments, permits, grades'),
  ('ADMIN', 'System Administration', 'Configuration registry, RBAC, campus management, audit logs')
ON CONFLICT (code) DO NOTHING;

INSERT INTO institution_products (institution_id, product_code, is_enabled)
SELECT '11111111-1111-1111-1111-111111111111', code, TRUE FROM products
ON CONFLICT (institution_id, product_code) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 3. SEPARATED PERMISSIONS (PRODUCT vs SCREEN vs OPERATION)
-- ----------------------------------------------------------------------------
INSERT INTO permissions (code, product_code, permission_kind, resource_key, action_key, description) VALUES
  -- Product Access
  ('product:admissions:access', 'ADMISSIONS', 'product', 'admissions', 'access', 'Access Admissions product'),
  ('product:registrar:access', 'REGISTRAR', 'product', 'registrar', 'access', 'Access Registrar product'),
  ('product:finance:access', 'FINANCE', 'product', 'finance', 'access', 'Access Finance product'),
  ('product:faculty:access', 'FACULTY', 'product', 'faculty', 'access', 'Access Faculty product'),
  ('product:student_portal:access', 'STUDENT_PORTAL', 'product', 'student_portal', 'access', 'Access Student Portal product'),
  ('product:admin:access', 'ADMIN', 'product', 'admin', 'access', 'Access Admin product'),

  -- Read-Only Screen Access
  ('screen:subjects:view', 'REGISTRAR', 'screen', 'subjects', 'view', 'View Subject Master List'),
  ('screen:curriculum:view', 'REGISTRAR', 'screen', 'curriculum', 'view', 'View Curriculum Builder'),
  ('screen:enrollment_run:view', 'REGISTRAR', 'screen', 'enrollment_run', 'view', 'View Enrollment Runs'),
  ('screen:sections:view', 'REGISTRAR', 'screen', 'sections', 'view', 'View Section Management'),
  ('screen:clearance:view', 'REGISTRAR', 'screen', 'clearance', 'view', 'View Parallel Clearance Gate'),
  ('screen:interim_evaluation:view', 'REGISTRAR', 'screen', 'interim_evaluation', 'view', 'View Interim Evaluation Hub'),
  ('screen:enrollment_confirm:view', 'REGISTRAR', 'screen', 'enrollment_confirm', 'view', 'View Enrollment Confirmation & COE'),
  ('screen:tuition_setup:view', 'FINANCE', 'screen', 'tuition_setup', 'view', 'View Tuition Rate Setup'),
  ('screen:receipt_series:view', 'FINANCE', 'screen', 'receipt_series', 'view', 'View Receipt Series Manager'),
  ('screen:cashier_pos:view', 'FINANCE', 'screen', 'cashier_pos', 'view', 'View Cashier Register POS'),
  ('screen:promissory_notes:view', 'FINANCE', 'screen', 'promissory_notes', 'view', 'View Promissory Notes'),
  ('screen:faculty_roster:view', 'FACULTY', 'screen', 'faculty_roster', 'view', 'View Faculty Class Roster & Grading'),
  ('screen:exam_bank:view', 'ADMISSIONS', 'screen', 'exam_bank', 'view', 'View Entrance Exam Bank'),
  ('screen:aptitude_results:view', 'ADMISSIONS', 'screen', 'aptitude_results', 'view', 'View Written Aptitude Queue'),
  ('screen:legacy_migration:view', 'ADMISSIONS', 'screen', 'legacy_migration', 'view', 'View Legacy Exam Migration'),
  ('screen:system_settings:view', 'ADMIN', 'screen', 'system_settings', 'view', 'View System Settings & Config Registry'),

  -- Backend Operations
  ('curriculum:subject:create', 'REGISTRAR', 'operation', 'subject', 'create', 'Create subjects'),
  ('curriculum:version:approve', 'REGISTRAR', 'operation', 'curriculum', 'approve', 'Approve curriculum version'),
  ('enrollment:run:activate', 'REGISTRAR', 'operation', 'enrollment_run', 'activate', 'Activate campus enrollment run'),
  ('enrollment:section:write', 'REGISTRAR', 'operation', 'section', 'write', 'Create/update sections and faculty assignment'),
  ('clearance:office:decide', 'REGISTRAR', 'operation', 'clearance', 'decide', 'Approve/hold clearance for assigned office only'),
  ('enrollment:assessment:issue', 'REGISTRAR', 'operation', 'assessment', 'issue', 'Issue immutable student assessment'),
  ('enrollment:confirm:execute', 'REGISTRAR', 'operation', 'enrollment', 'confirm', 'Confirm enrollment and freeze COE'),
  ('finance:tuition_policy:approve', 'FINANCE', 'operation', 'tuition_policy', 'approve', 'Approve versioned tuition schedules'),
  ('cashier:series:allocate', 'FINANCE', 'operation', 'receipt_series', 'allocate', 'Allocate OR series to cashiers'),
  ('cashier:payment:post', 'FINANCE', 'operation', 'payment', 'post', 'Post authorized POS payments and issue OR'),
  ('cashier:receipt:void_approve', 'FINANCE', 'operation', 'receipt', 'void_approve', 'Approve OR void/reversal'),
  ('finance:pn:approve', 'FINANCE', 'operation', 'promissory_note', 'approve', 'Approve/reject promissory notes'),
  ('faculty:permit:verify', 'FACULTY', 'operation', 'exam_permit', 'verify', 'Verify student exam permits on assigned roster'),
  ('grading:entry:write_assigned', 'FACULTY', 'operation', 'grade', 'write_assigned', 'Enter/import grades for assigned sections'),
  ('grading:final:post_registrar', 'REGISTRAR', 'operation', 'grade', 'post_registrar', 'Post/lock final grades as Registrar'),
  ('student:profile:read_any', 'REGISTRAR', 'operation', 'student_profile', 'read_any', 'Read student biodata within campus scope'),
  ('student:document:verify', 'REGISTRAR', 'operation', 'student_document', 'verify', 'Verify uploaded student documents'),
  ('student:medical:read_restricted', 'ADMIN', 'operation', 'student_medical', 'read_restricted', 'Read segregated student medical records'),
  ('student:medical:write_restricted', 'ADMIN', 'operation', 'student_medical', 'write_restricted', 'Write segregated student medical records'),
  ('aptitude:record:encode', 'ADMISSIONS', 'operation', 'aptitude', 'encode', 'Encode RPM psychological evaluation'),
  ('aptitude:record:read_sensitive', 'ADMISSIONS', 'operation', 'aptitude', 'read_sensitive', 'Read restricted RPM psychological narratives'),
  ('migration:batch:approve_evp', 'ADMISSIONS', 'operation', 'migration', 'approve_evp', 'Approve legacy exam migration batch'),
  ('config:registry:draft', 'ADMIN', 'operation', 'configuration', 'draft', 'Create draft system configurations'),
  ('config:registry:approve', 'ADMIN', 'operation', 'configuration', 'approve', 'Approve versioned system configurations')
ON CONFLICT (code) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 4. INSTITUTIONAL ROLES & DEV SYSTEM ADMIN USER
-- ----------------------------------------------------------------------------
INSERT INTO roles (id, institution_id, code, title, department_code, is_system_role) VALUES
  ('33333333-3333-3333-3333-333333333301', '11111111-1111-1111-1111-111111111111', 'system_admin', 'System Administrator', 'IT', TRUE),
  ('33333333-3333-3333-3333-333333333302', '11111111-1111-1111-1111-111111111111', 'registrar', 'Campus Registrar', 'REGISTRAR', TRUE),
  ('33333333-3333-3333-3333-333333333303', '11111111-1111-1111-1111-111111111111', 'evaluator', 'Academic Evaluator', 'REGISTRAR', TRUE),
  ('33333333-3333-3333-3333-333333333304', '11111111-1111-1111-1111-111111111111', 'accounting_officer', 'Accounting Officer', 'FINANCE', TRUE),
  ('33333333-3333-3333-3333-333333333305', '11111111-1111-1111-1111-111111111111', 'cashier', 'Campus Cashier', 'FINANCE', TRUE),
  ('33333333-3333-3333-3333-333333333306', '11111111-1111-1111-1111-111111111111', 'guidance_rpm', 'Guidance RPM Officer', 'GUIDANCE', TRUE),
  ('33333333-3333-3333-3333-333333333307', '11111111-1111-1111-1111-111111111111', 'faculty', 'Professor / Instructor', 'FACULTY', TRUE),
  ('33333333-3333-3333-3333-333333333308', '11111111-1111-1111-1111-111111111111', 'executive_vp', 'Executive Vice President', 'EXECUTIVE', TRUE),
  ('33333333-3333-3333-3333-333333333309', '11111111-1111-1111-1111-111111111111', 'student', 'Student / Cadet', 'CADETS', TRUE)
ON CONFLICT (institution_id, code) DO NOTHING;

INSERT INTO users (id, institution_id, home_campus_id, email, display_name, account_type)
VALUES (
  '44444444-4444-4444-4444-444444444401',
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222201',
  'dev.admin@scmbt.local',
  'Dev System Admin',
  'staff'
) ON CONFLICT (institution_id, email) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 5. REGISTERED CONFIGURATION SCHEMAS (JSON SCHEMA DRAFT 2020-12)
-- ----------------------------------------------------------------------------
INSERT INTO configuration_schemas (config_type, schema_version, json_schema, description, created_by) VALUES
(
  'GRADING_POLICY',
  '1.0.0',
  '{
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    "type": "object",
    "required": ["periods", "passing_numeric_grade", "rounding_decimals"],
    "properties": {
      "passing_numeric_grade": { "type": "number", "minimum": 0, "maximum": 100 },
      "rounding_decimals": { "type": "integer", "minimum": 0, "maximum": 4 },
      "periods": {
        "type": "array",
        "minItems": 1,
        "items": {
          "type": "object",
          "required": ["code", "label", "order", "weight_percent", "components"],
          "properties": {
            "code": { "type": "string", "minLength": 1, "maxLength": 30 },
            "label": { "type": "string", "minLength": 1 },
            "order": { "type": "integer", "minimum": 1 },
            "weight_percent": { "type": "number", "exclusiveMinimum": 0, "maximum": 100 },
            "components": {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "object",
                "required": ["code", "label", "weight_percent", "max_score"],
                "properties": {
                  "code": { "type": "string", "minLength": 1 },
                  "label": { "type": "string", "minLength": 1 },
                  "weight_percent": { "type": "number", "exclusiveMinimum": 0, "maximum": 100 },
                  "max_score": { "type": "number", "exclusiveMinimum": 0 }
                }
              }
            }
          }
        }
      }
    }
  }'::jsonb,
  'Declarative dynamic grading periods & component weights (backend also validates period weights sum=100 and each period component weights sum=100).',
  '44444444-4444-4444-4444-444444444401'
),
(
  'PROMISSORY_NOTE_POLICY',
  '1.0.0',
  '{
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    "type": "object",
    "required": ["eligible_exam_periods", "min_partial_payment_percent", "max_active_per_term", "default_grace_days"],
    "properties": {
      "eligible_exam_periods": { "type": "array", "items": { "type": "string" } },
      "min_partial_payment_percent": { "type": "number", "minimum": 0, "maximum": 100 },
      "max_deferred_amount": { "type": "number", "minimum": 0 },
      "max_active_per_term": { "type": "integer", "minimum": 1 },
      "default_grace_days": { "type": "integer", "minimum": 1 },
      "block_if_prior_default": { "type": "boolean" }
    }
  }'::jsonb,
  'Declarative Promissory Note eligibility & approval criteria (WF-003).',
  '44444444-4444-4444-4444-444444444401'
),
(
  'TUITION_POLICY',
  '1.0.0',
  '{
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    "type": "object",
    "required": ["installment_milestones", "apply_lab_fee_by_lab_units"],
    "properties": {
      "apply_lab_fee_by_lab_units": { "type": "boolean" },
      "installment_milestones": {
        "type": "array",
        "items": {
          "type": "object",
          "required": ["period_code", "cumulative_required_percent"],
          "properties": {
            "period_code": { "type": "string" },
            "cumulative_required_percent": { "type": "number", "minimum": 0, "maximum": 100 }
          }
        }
      }
    }
  }'::jsonb,
  'Declarative tuition applicability and installment milestone rules paired with typed numeric tuition_rate_schedules.',
  '44444444-4444-4444-4444-444444444401'
),
(
  'CLEARANCE_POLICY',
  '1.0.0',
  '{
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    "type": "object",
    "required": ["required_offices", "auto_hold_on_overdue_pn"],
    "properties": {
      "required_offices": { "type": "array", "minItems": 1, "items": { "type": "string" } },
      "auto_hold_on_overdue_pn": { "type": "boolean" }
    }
  }'::jsonb,
  'Declarative required signatory office list and automated hold triggers for WF-001B.',
  '44444444-4444-4444-4444-444444444401'
)
ON CONFLICT (config_type, schema_version) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 6. SAMPLE APPROVED DEV CONFIGURATIONS (NON-BINDING PLACEHOLDERS FOR DEV)
-- ----------------------------------------------------------------------------
INSERT INTO system_configurations (
  id, institution_id, campus_id, config_key, config_type, scope_type, scope_id,
  version_number, schema_version, definition, approval_status, effective_from,
  created_by, approved_by, approved_at
) VALUES (
  '55555555-5555-5555-5555-555555555501',
  '11111111-1111-1111-1111-111111111111',
  NULL,
  'grading.default.3period',
  'GRADING_POLICY',
  'institution',
  '11111111-1111-1111-1111-111111111111',
  1,
  '1.0.0',
  '{
    "passing_numeric_grade": 75.0,
    "rounding_decimals": 2,
    "periods": [
      {
        "code": "P1", "label": "Period 1", "order": 1, "weight_percent": 30,
        "components": [
          { "code": "QUIZ", "label": "Quizzes", "weight_percent": 30, "max_score": 100 },
          { "code": "ACT", "label": "Class Standing & Lab", "weight_percent": 30, "max_score": 100 },
          { "code": "EXAM", "label": "Period Exam", "weight_percent": 40, "max_score": 100 }
        ]
      },
      {
        "code": "P2", "label": "Period 2", "order": 2, "weight_percent": 30,
        "components": [
          { "code": "QUIZ", "label": "Quizzes", "weight_percent": 30, "max_score": 100 },
          { "code": "ACT", "label": "Class Standing & Lab", "weight_percent": 30, "max_score": 100 },
          { "code": "EXAM", "label": "Period Exam", "weight_percent": 40, "max_score": 100 }
        ]
      },
      {
        "code": "P3", "label": "Period 3", "order": 3, "weight_percent": 40,
        "components": [
          { "code": "QUIZ", "label": "Quizzes", "weight_percent": 25, "max_score": 100 },
          { "code": "ACT", "label": "Practical / Capstone", "weight_percent": 35, "max_score": 100 },
          { "code": "EXAM", "label": "Final Exam", "weight_percent": 40, "max_score": 100 }
        ]
      }
    ]
  }'::jsonb,
  'approved',
  NOW(),
  '44444444-4444-4444-4444-444444444401',
  '44444444-4444-4444-4444-444444444401',
  NOW()
) ON CONFLICT (institution_id, config_key, version_number) DO NOTHING;
