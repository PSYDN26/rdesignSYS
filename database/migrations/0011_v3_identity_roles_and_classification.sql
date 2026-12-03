-- ============================================================================
-- NAVIS EIMS V3 — MIGRATION 0011
-- Identity, Role Alignment (D-01), Maritime Cadet Classification & Permission Sync
-- Additive corrective migration on top of 0001–0010 (DO NOT edit 0001–0010).
-- ============================================================================

-- 1. Preserve Maritime Cadet as a student classification attribute (not an RBAC role)
ALTER TABLE students
  ADD COLUMN IF NOT EXISTS student_program_classification VARCHAR(40) NOT NULL DEFAULT 'regular_student'
    CHECK (student_program_classification IN ('regular_student', 'maritime_cadet', 'bridging_student', 'transferee_cadet'));

-- 2. Link applications to authenticated applicant users for self-service applicant portal RLS
ALTER TABLE applications
  ADD COLUMN IF NOT EXISTS applicant_user_id UUID REFERENCES users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_applications_applicant_user
  ON applications(institution_id, applicant_user_id)
  WHERE applicant_user_id IS NOT NULL;

-- 3. Align canonical V3 baseline products (adding student_portal & applicant_portal products)
INSERT INTO products (code, name, description)
VALUES
  ('product:portal:view', 'Institutional Staff Portal', 'Shared institutional operational portal access'),
  ('product:student_portal:view', 'Student Self-Service Portal', 'Dedicated student portal screens and own-record views'),
  ('product:applicant_portal:view', 'Applicant Admissions Portal', 'Dedicated applicant portal screens and exam workflow'),
  ('product:registrar:view', 'Registrar & Curriculum Operations', 'Academic catalog, enrollment runs, sections, facilities, and confirmation'),
  ('product:finance:view', 'Finance, Tuition & Cashiering', 'Tuition setup, financial assessments, targeted charges, and cashier POS'),
  ('product:admissions:view', 'Admissions & Guidance Testing', 'Entrance exam authoring, referrals, aptitude evaluation, and migration'),
  ('product:faculty:view', 'Faculty Class Operations', 'Class rosters, grading, and readiness monitoring')
ON CONFLICT (code) DO NOTHING;

-- 4. Canonical V3 permissions catalog synced with NavigationRegistry.js (resolves Conflict C-08)
INSERT INTO permissions (code, product_code, description)
VALUES
  -- Core staff screens & operations
  ('screen:dashboard:view', 'product:portal:view', 'View Institutional Dashboard'),
  ('screen:system_settings:view', 'product:portal:view', 'View System Settings & Role Matrix'),
  ('screen:subjects:view', 'product:registrar:view', 'View Subject Master List'),
  ('operate:subjects', 'product:registrar:view', 'Create and update Subject Master List'),
  ('screen:curriculum:view', 'product:registrar:view', 'View Curriculum Builder'),
  ('operate:curriculum', 'product:registrar:view', 'Create and update Curricula'),
  ('approve:curriculum', 'product:registrar:view', 'Approve Curriculum versions'),
  ('screen:enrollment_runs:view', 'product:registrar:view', 'View Enrollment Runs'),
  ('operate:enrollment_runs', 'product:registrar:view', 'Create and manage Enrollment Runs'),
  ('screen:sections:view', 'product:registrar:view', 'View Section Management'),
  ('operate:sections', 'product:registrar:view', 'Create and manage Sections and Schedules'),
  ('screen:facilities:view', 'product:registrar:view', 'View Facilities & Bookable Rooms (CR-001)'),
  ('operate:facilities', 'product:registrar:view', 'Manage Facilities & Bookable Rooms (CR-001)'),
  ('screen:clearance:view', 'product:registrar:view', 'View Parallel Clearance'),
  ('operate:clearance:registrar', 'product:registrar:view', 'Operate Registrar Clearance'),
  ('operate:clearance:evaluator', 'product:registrar:view', 'Operate Evaluator Clearance'),
  ('screen:evaluation:view', 'product:registrar:view', 'View Interim Academic Evaluation Hub'),
  ('operate:evaluation', 'product:registrar:view', 'Operate Academic Evaluation Hub'),
  ('recommend:subject_load', 'product:registrar:view', 'Recommend subjects and sections (Evaluator)'),
  ('confirm:subject_load', 'product:registrar:view', 'Validate and confirm subject load (Registrar)'),
  ('screen:enrollment_confirm:view', 'product:registrar:view', 'View Enrollment Confirmation & COR'),
  ('operate:enrollment_confirm', 'product:registrar:view', 'Confirm Enrollment and issue COR'),
  ('approve:enrollment_confirm', 'product:registrar:view', 'Approve official Enrollment Confirmation'),
  -- Finance & Accounting (CR-001 + CR-002 separated from academic evaluation)
  ('screen:tuition:view', 'product:finance:view', 'View Tuition & Dynamic Charges Setup'),
  ('operate:tuition', 'product:finance:view', 'Configure Tuition and Dynamic Charge Catalog'),
  ('approve:tuition', 'product:finance:view', 'Approve Tuition Rate Schedules'),
  ('screen:accounting_assessment:view', 'product:finance:view', 'View Financial Assessment & Billing Desk (CR-002)'),
  ('operate:accounting_assessment', 'product:finance:view', 'Prepare and issue Financial Assessments (CR-002)'),
  ('screen:targeted_charges:view', 'product:finance:view', 'View Targeted Student Charges (CR-001)'),
  ('operate:targeted_charges', 'product:finance:view', 'Post and reverse Targeted Student Charges (CR-001)'),
  ('screen:receipt_series:view', 'product:finance:view', 'View Official Receipt Series'),
  ('operate:receipt_series', 'product:finance:view', 'Allocate Official Receipt Series'),
  ('screen:cashier_pos:view', 'product:finance:view', 'View Cashier Register POS'),
  ('operate:cashier_pos', 'product:finance:view', 'Post payments and issue Official Receipts'),
  ('operate:financial_correction:request', 'product:finance:view', 'Request financial correction/reversal'),
  ('approve:financial_correction', 'product:finance:view', 'Approve financial correction (dual control)'),
  -- Admissions & Guidance (D-07 Legacy Migration split)
  ('screen:exam_bank:view', 'product:admissions:view', 'View Entrance Exam Bank'),
  ('operate:exam_bank', 'product:admissions:view', 'Author Entrance Exam Bank items'),
  ('approve:exam_revision', 'product:admissions:view', 'Publish Entrance Exam Revisions'),
  ('screen:applicant_exam:view', 'product:admissions:view', 'Administer Entrance Examination'),
  ('screen:referral_slip:view', 'product:admissions:view', 'Issue Guidance Referral Slips'),
  ('screen:aptitude_results:view', 'product:admissions:view', 'View RPM Aptitude Results'),
  ('operate:aptitude_results', 'product:admissions:view', 'Encode RPM Aptitude Results'),
  ('screen:legacy_migration:view', 'product:admissions:view', 'View Legacy Exam Migration Status (D-07)'),
  ('operate:legacy_migration', 'product:admissions:view', 'Operate Legacy Exam Migration (Guidance, D-07)'),
  ('approve:legacy_migration', 'product:admissions:view', 'Approve Legacy Exam Migration (EVP, D-07)'),
  -- Faculty
  ('screen:faculty_roster:view', 'product:faculty:view', 'View Class Roster Sheet'),
  ('operate:faculty_roster', 'product:faculty:view', 'Manage Class Roster and Grading'),
  -- Dedicated Student Portal
  ('screen:student_dashboard:view', 'product:student_portal:view', 'View Student Dashboard'),
  ('screen:student_enrollment_request:view', 'product:student_portal:view', 'View Student Enrollment Request'),
  ('screen:student_enrollment_progress:view', 'product:student_portal:view', 'View Student Enrollment Progress'),
  ('screen:student_assessment:view', 'product:student_portal:view', 'View Student Own Assessment'),
  ('screen:student_cor:view', 'product:student_portal:view', 'View Student Own COR'),
  ('screen:student_subjects:view', 'product:student_portal:view', 'View Student Confirmed Subjects'),
  ('screen:student_schedule:view', 'product:student_portal:view', 'View Student Class Schedule'),
  ('screen:student_grades:view', 'product:student_portal:view', 'View Student Published Grades'),
  ('screen:student_academic_record:view', 'product:student_portal:view', 'View Student Academic Record'),
  ('screen:student_curriculum_progress:view', 'product:student_portal:view', 'View Student Curriculum Progress'),
  ('screen:student_pay_assessment:view', 'product:student_portal:view', 'View Student Pay Assessment'),
  ('screen:student_statements:view', 'product:student_portal:view', 'View Student Statements'),
  ('screen:student_payment_history:view', 'product:student_portal:view', 'View Student Payment History'),
  ('screen:student_receipts:view', 'product:student_portal:view', 'View Student Official Receipts'),
  ('screen:student_promissory_notes:view', 'product:student_portal:view', 'View Student Promissory Notes'),
  ('screen:student_exam_permits:view', 'product:student_portal:view', 'View Student Exam Permits'),
  ('screen:student_transcript_request:view', 'product:student_portal:view', 'View Student Transcript Request'),
  ('screen:student_request_status:view', 'product:student_portal:view', 'View Student Document Request Status'),
  ('screen:student_school_id:view', 'product:student_portal:view', 'View Student School ID Status'),
  ('screen:student_profile:view', 'product:student_portal:view', 'View Student Own Profile'),
  ('operate:enrollment_request:own', 'product:student_portal:view', 'Submit Own Enrollment Request'),
  ('operate:promissory_note:request_own', 'product:student_portal:view', 'Request Own Promissory Note'),
  ('operate:transcript_request:own', 'product:student_portal:view', 'Request Own Official Transcript'),
  ('operate:student_profile:correction_request', 'product:student_portal:view', 'Request Own Biodata Correction'),
  ('operate:portal_payment:checkout_own', 'product:student_portal:view', 'Initiate Own Online Payment Checkout'),
  -- Dedicated Applicant Portal
  ('screen:applicant_dashboard:view', 'product:applicant_portal:view', 'View Applicant Dashboard'),
  ('screen:applicant_biodata:view', 'product:applicant_portal:view', 'View Applicant Biodata Form'),
  ('screen:applicant_requirements:view', 'product:applicant_portal:view', 'View Applicant Requirements'),
  ('screen:applicant_status:view', 'product:applicant_portal:view', 'View Applicant Status'),
  ('screen:applicant_take_exam:view', 'product:applicant_portal:view', 'Take Entrance Examination'),
  ('screen:applicant_exam_results:view', 'product:applicant_portal:view', 'View Own Released Exam Results'),
  ('screen:applicant_referral_slip:view', 'product:applicant_portal:view', 'View Own Guidance Referral Slip'),
  ('screen:applicant_aptitude_schedule:view', 'product:applicant_portal:view', 'View Own Aptitude Schedule'),
  ('screen:applicant_enrollment_progress:view', 'product:applicant_portal:view', 'View Applicant Enrollment Progress'),
  ('screen:applicant_confirmed_subjects:view', 'product:applicant_portal:view', 'View Applicant Confirmed Subjects'),
  ('screen:applicant_schedule:view', 'product:applicant_portal:view', 'View Applicant Class Schedule'),
  ('screen:applicant_assessment:view', 'product:applicant_portal:view', 'View Applicant Assessment'),
  ('screen:applicant_pay_assessment:view', 'product:applicant_portal:view', 'Pay Applicant Assessment'),
  ('screen:applicant_payment_history:view', 'product:applicant_portal:view', 'View Applicant Payment History'),
  ('screen:applicant_curricula:view', 'product:applicant_portal:view', 'Browse Published Curricula'),
  ('screen:applicant_profile:view', 'product:applicant_portal:view', 'View Applicant Profile'),
  ('operate:applicant_biodata:own', 'product:applicant_portal:view', 'Submit Own Applicant Biodata'),
  ('operate:applicant_requirements:own', 'product:applicant_portal:view', 'Upload Own Applicant Requirements'),
  ('operate:applicant_exam:take_own', 'product:applicant_portal:view', 'Take Own Entrance Exam Attempt')
ON CONFLICT (code) DO NOTHING;
