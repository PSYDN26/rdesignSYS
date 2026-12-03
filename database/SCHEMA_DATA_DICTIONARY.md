# NAVIS EIMS V2.0 — Complete Database Schema & Field Data Dictionary

> **Source of Truth:** `database/migrations/0001` through `0009`  
> **Scope:** 60 Relational/Hybrid Tables, 7 PL/pgSQL Guard/Lock Functions, and 14 RLS-Protected Tables across Multi-Campus NAVIS EIMS.

---

## 1. Multi-Campus Tenancy, Identity & RBAC (`0001_institutions_campuses_rbac.sql`)

### `institutions`
| Field | Type | Constraints | Purpose |
|---|---|---|---|
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | Institution identifier |
| `code` | `VARCHAR(30)` | `NOT NULL`, `UNIQUE` | Short institution code (e.g., `SCMBT`) |
| `name` | `VARCHAR(200)` | `NOT NULL` | Legal institutional name |
| `short_name` | `VARCHAR(60)` | `NOT NULL` | Display acronym |
| `status` | `VARCHAR(20)` | `CHECK (active, inactive, suspended)` | Tenant status |
| `metadata` | `JSONB` | `NOT NULL DEFAULT '{}'` | Non-critical institutional branding/contact metadata |
| `created_at`, `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | Lifecycle timestamps |

### `campuses`
| Field | Type | Constraints | Purpose |
|---|---|---|---|
| `id` | `UUID` | `PK` | Campus identifier |
| `institution_id` | `UUID` | `FK -> institutions(id)` | Owning institution |
| `code` | `VARCHAR(30)` | `UNIQUE(institution_id, code)` | Campus code (`MAIN`, `NORTH`, etc.) |
| `name` | `VARCHAR(200)` | `NOT NULL` | Campus display name |
| `campus_type` | `VARCHAR(30)` | `CHECK (main, branch, satellite, training_center)` | Classification |
| `address_line`, `city`, `province` | `TEXT` / `VARCHAR(100)` | Nullable | Physical location |
| `timezone` | `VARCHAR(64)` | `DEFAULT 'Asia/Manila'` | Campus local timezone for schedules & OR dates |
| `is_active` | `BOOLEAN` | `DEFAULT TRUE` | Active flag |

### `users`, `user_sessions`, `staff_profiles`
- **`users`**: `id`, `institution_id`, `home_campus_id`, `auth_user_id (UNIQUE — Bolt Cloud / Supabase Auth link)`, `email (UNIQUE per institution)`, `password_hash`, `display_name`, `account_type (staff|faculty|student|applicant|system)`, `is_active`, `mfa_enabled`, `last_login_at`.
- **`user_sessions`**: `id`, `user_id`, `token_hash (UNIQUE)`, `ip_address`, `user_agent`, `expires_at`, `revoked_at`, `created_at`.
- **`staff_profiles`**: `user_id (PK, FK)`, `institution_id`, `employee_number (UNIQUE per institution)`, `department_code`, `office_code`, `position_title`, `prc_rpm_license_number`, `prc_license_valid_until`, `is_active`.

### `products`, `institution_products`, `roles`, `permissions`, `role_permissions`, `user_role_assignments`
- **`products`**: `code (PK)`, `name`, `description`, `is_active`.
- **`institution_products`**: `(institution_id, product_code) PK`, `is_enabled`, `enabled_at`.
- **`roles`**: `id (PK)`, `institution_id`, `code (UNIQUE per institution)`, `title`, `department_code`, `is_system_role`, `description`.
- **`permissions`**: `code (PK)`, `product_code (FK)`, `permission_kind (product|screen|operation)`, `resource_key`, `action_key`, `description`.
- **`role_permissions`**: `(role_id, permission_code) PK`, `granted_at`.
- **`user_role_assignments`**: `id (PK)`, `institution_id`, `user_id`, `role_id`, `campus_id (NULL = all campuses)`, `office_code`, `department_code`, `effective_from`, `effective_to`, `assigned_by`.

### `audit_logs` (Append-Only Trigger Protected)
- Fields: `id`, `institution_id`, `campus_id`, `actor_user_id`, `actor_display_name`, `action_type`, `target_table`, `target_id`, `sensitivity_class (standard|financial|academic|medical|psychological|security)`, `details (JSONB)`, `ip_address`, `created_at`.

---

## 2. Shared Configuration Engine & Files (`0002_configuration_engine_and_files.sql`)

### `configuration_schemas`
- Fields: `id`, `config_type`, `schema_version`, `json_schema (JSONB)`, `description`, `is_active`, `created_by`, `created_at`. `UNIQUE(config_type, schema_version)`.

### `system_configurations` (Immutability Trigger on Approved Versions)
| Field | Type | Constraints | Purpose |
|---|---|---|---|
| `id` | `UUID` | `PK` | Configuration version identity |
| `institution_id` | `UUID` | `FK -> institutions(id)` | Institutional owner |
| `campus_id` | `UUID` | `FK -> campuses(id)`, Nullable | Optional campus-level override |
| `config_key` | `VARCHAR(100)` | `UNIQUE(institution_id, config_key, version_number)` | Logical configuration key |
| `config_type` | `VARCHAR(60)` | `FK -> configuration_schemas` | Policy type (`GRADING_POLICY`, `TUITION_POLICY`, etc.) |
| `scope_type` | `VARCHAR(30)` | `CHECK (institution, campus, department, program, term, section)` | Scope granularity |
| `scope_id` | `UUID` | Nullable | Scoped entity UUID |
| `version_number` | `INT` | `>= 1` | Sequential version number |
| `schema_version` | `VARCHAR(30)` | `FK -> configuration_schemas` | Validated schema version |
| `definition` | `JSONB` | `NOT NULL` | Declarative policy JSON (no executable code) |
| `approval_status` | `VARCHAR(25)` | `draft|pending_approval|approved|rejected|superseded|archived` | Approval workflow state |
| `effective_from`, `effective_to` | `TIMESTAMPTZ` | `effective_to > effective_from` | Active validity window |
| `supersedes_config_id` | `UUID` | `FK -> system_configurations(id)` | Prior version link |
| `created_by`, `approved_by` | `UUID` | `FK -> users(id)` | Creator & approver accountability |
| `approved_at`, `rejection_remarks` | `TIMESTAMPTZ` / `TEXT` | Checked when `approved` | Approval metadata |

### `configuration_audit_logs` (Append-Only) & `stored_files`
- **`configuration_audit_logs`**: `id`, `configuration_id`, `institution_id`, `event_type`, `actor_user_id`, `remarks`, `definition_snapshot (JSONB)`, `created_at`.
- **`stored_files`**: `id`, `institution_id`, `campus_id`, `bucket_name`, `object_key`, `original_filename`, `mime_type`, `byte_size (>0)`, `sha256_checksum`, `sensitivity_level (public|internal|confidential|medical|psychological)`, `uploaded_by`, `is_deleted`, `created_at`.

---

## 3. Admissions, Exams, Aptitude & Legacy Migration (`0003_admissions_exams_aptitude.sql`)

- **`applications`**: `id`, `institution_id`, `campus_id`, `user_id`, `application_number`, `applicant_type`, name fields, `email`, `contact_number`, `target_program_code`, `shs_strand`, `application_status`.
- **`exams`**: `id`, `institution_id`, `campus_id`, `exam_code`, `title`, `description`, `is_active`, `created_by`.
- **`exam_revisions`**: `id`, `institution_id`, `exam_id`, `exam_policy_config_id`, `revision_number`, `exam_type (official_100|demo_10)`, `time_limit_seconds`, `overall_passing_score NUMERIC(5,2)`, `max_retakes`, `categories (JSONB)`, `questions (JSONB — NO answer keys)`, `status`, `published_by`, `published_at`.
- **`exam_answer_keys`** *(RLS Default-Deny)*: `revision_id (PK, FK)`, `institution_id`, `answer_keys (JSONB)`.
- **`exam_attempts`**: `id`, `institution_id`, `campus_id`, `application_id`, `revision_id`, `attempt_number`, `started_at`, `expires_at`, `submitted_at`, `status`, `shuffled_item_order (JSONB)`, `submitted_answers (JSONB)`, `category_scores (JSONB)`, `total_score NUMERIC(5,2)`, `passed BOOLEAN`.
- **`aptitude_referrals`**: `id`, `institution_id`, `campus_id`, `application_id (UNIQUE)`, `referral_code`, `referral_date`, `scheduled_test_date`, `scheduled_session`, `testing_room`, `referral_status`, `is_released_to_faculty`, `released_by`, `released_at`.
- **`aptitude_evaluations`** *(Restricted Psychological RLS)*: `referral_id (PK, FK)`, `institution_id`, `campus_id`, `encoded_by_rpm_user_id`, `rpm_license_snapshot`, `encoded_at`, `evaluation_mode (structured|narrative)`, `raw_score`, `total_items`, `percentile_rank NUMERIC(5,2)`, `stanine (1..9)`, `iq_equivalent`, `qualitative_interpretation`, `narrative_evaluation_encrypted`, `admission_recommendation`, `conditional_endorsement_by`, `conditional_endorsed_at`, `conditional_remarks`.
- **`legacy_exam_migrations`** & **`legacy_migration_items`**: Header (`batch_reference`, `source_description`, `source_file_id`, `status`, `total_records_count`, `approved_by_evp_user_id`, `evp_decision_at`, `evp_remarks`, `evp_digital_signature_hash`) + normalized per-student items (`student_number`, `full_name`, `program_code`, `test_type`, `exam_version_code`, `test_date`, `score_pct`, `stanine`, `recommendation`, `original_rpm_name`, `raw_payload JSONB`).

---

## 4. Academic Catalog, Terms, Enrollment Runs & Sections (`0004_academic_catalog_and_sections.sql`)

- **`programs`** & **`campus_programs`**: `programs(id, institution_id, code, name, department_code, degree_level, is_active)` + campus offering join table `campus_programs(campus_id, program_id, institution_id, is_offered)`.
- **`subjects`** & **`subject_prerequisites`**: `subjects(id, institution_id, code, title, lecture_units NUMERIC(4,2), lab_units NUMERIC(4,2), total_units GENERATED, description, is_active)` + `subject_prerequisites(subject_id, required_subject_id, relation_type)` guarded by acyclic trigger `navis_prevent_prerequisite_cycle()`.
- **`curricula`** & **`curriculum_subjects`**: Versioned `curricula(id, institution_id, program_id, version_code, effective_academic_year, approval_status, approved_by, approved_at)` + `curriculum_subjects(curriculum_id, subject_id, year_level, semester_code, is_elective)`.
- **`academic_terms`**, **`enrollment_runs`**, **`enrollment_run_offerings`**: Term calendar + campus-scoped enrollment runs (`uq_enrollment_runs_active_per_campus_term`) + offered subjects join table.
- **`course_sections`**, **`section_schedules`**, **`section_slot_quotas`**: Sections (`section_code`, `faculty_user_id`, `grading_policy_config_id`, `max_capacity`, `enrolled_count`, `status`) + normalized meeting times (`day_of_week`, `start_time`, `end_time`, `room_code`, `session_kind`) + preferential priority slot reservations (`priority_tag`, `reserved_slots`, `consumed_slots`, `release_at`).

---

## 5. Students, Biodata, Medical Records & Documents (`0005_students_biodata_and_documents.sql`)

- **`students`**: `id`, `institution_id`, `campus_id`, `user_id`, `application_id`, `student_number`, `program_id`, `curriculum_id`, `year_level`, `student_classification`, `priority_tags (JSONB)`, `academic_standing`, `is_active`.
- **`student_profiles`**: `student_id (PK)`, `institution_id`, `campus_id`, `biodata_policy_config_id`, `photo_file_id`, typed Step 1 personal fields (`surname`, `first_name`, `middle_name`, `extension_name`, `date_of_birth`, `place_of_birth`, `sex`, `civil_status`, `citizenship`, `religion`, `mobile_number`, `email_address`, `philsys_id_number`, `lrn_number`), `family_background (JSONB)`, `address_information (JSONB)`, `educational_background (JSONB)`, `digital_oath_accepted`, `digital_oath_accepted_at`, `custom_fields (JSONB)`, `completion_percent`.
- **`student_medical_records`** *(Restricted Medical RLS)*: `student_id (PK)`, `institution_id`, `campus_id`, `blood_type`, `height_cm`, `weight_kg`, `medical_disclosures_encrypted`, `medical_clearance_status`, `examined_by_user_id`, `examined_at`, `medical_certificate_file_id`.
- **`student_documents`**: `id`, `institution_id`, `campus_id`, `student_id`, `document_type_code`, `file_id (FK -> stored_files)`, `verification_status`, `verified_by`, `verified_at`, `remarks`.

---

## 6. Clearances, Enrollments & Transcripts (`0006_clearance_and_enrollment.sql`)

- **`student_clearances`**: `id`, `institution_id`, `campus_id`, `student_id`, `term_id`, `clearance_policy_config_id`, `overall_status`, `cleared_at`, `override_by_user_id`, `override_reason`.
- **`clearance_signatory_decisions`**: `id`, `clearance_id`, `institution_id`, `campus_id`, `office_code`, `decision_status (pending|cleared|hold)`, `decided_by_user_id`, `remarks`, `decided_at`. `UNIQUE(clearance_id, office_code)`.
- **`student_enrollments`**: `id`, `institution_id`, `campus_id`, `student_id`, `term_id`, `enrollment_run_id`, `program_id`, `curriculum_id`, `year_level`, `enrollment_type (new|old|transferee|returnee)`, `clearance_id`, `evaluated_by_user_id`, `evaluated_at`, `status`, `total_units`, `coe_number`, `confirmed_by_user_id`, `confirmed_at`, `coe_snapshot (JSONB)`.
- **`enrollment_section_items`**: `id`, `institution_id`, `campus_id`, `enrollment_id`, `section_id`, `subject_id`, `units`, `used_priority_tag`, `registration_status`.
- **`academic_transcript_records`**: Historical grades for returning-student curriculum audit (`student_id`, `subject_id`, snapshots, `units_earned`, `final_numeric_grade`, `final_grade_point`, `letter_grade`, `remark`, `source_kind`).

---

## 7. Finance, Cashier POS, Promissory Notes & Exam Permits (`0007_finance_pos_pn_permits.sql`)

- **`tuition_rate_schedules`**: Typed `NUMERIC(12,2)` rates (`tuition_per_unit`, `misc_fee`, `lab_fee_per_unit`, `registration_fee`, `installment_charge`) + `downpayment_rate NUMERIC(5,4)` + `tuition_policy_config_id` + effective dates & approval workflow.
- **`student_assessments`** *(Immutability Trigger)* & **`assessment_line_items`** *(Append-Only)*: Immutable billed totals (`gross_amount`, `discount_amount`, `installment_charge`, `net_assessment`), `tuition_rate_schedule_id`, `supersedes_assessment_id`, `calculation_snapshot (JSONB)`, and typed line items.
- **`receipt_series`** *(Non-Overlap Trigger + `navis_allocate_next_receipt_number()` Row-Lock)*: `id`, `institution_id`, `campus_id`, `cashier_user_id`, `series_prefix`, `start_number`, `end_number`, `next_number`, `status`, `allocated_by`, `allocated_at`.
- **`cashier_shifts`**: `id`, `institution_id`, `campus_id`, `cashier_user_id`, `opened_at`, `closed_at`, `opening_float`, `closing_declared`, `status`, `reconciled_by`.
- **`financial_transactions`** *(Append-Only Trigger)*: `id`, `institution_id`, `campus_id`, `student_id`, `assessment_id`, `shift_id`, `idempotency_key (UNIQUE)`, `transaction_type (payment|reversal|adjustment|refund)`, `payment_category`, `payment_mode`, `payment_reference_no`, `amount NUMERIC(12,2)`, `amount_tendered`, `change_given`, `reference_transaction_id`, `reason`, `posted_by_user_id`, `approved_by_user_id`, `posted_at`.
- **`official_receipts`**: `id`, `institution_id`, `campus_id`, `transaction_id (UNIQUE)`, `receipt_series_id`, `receipt_number (UNIQUE per campus)`, `status (issued|void_requested|voided)`, `void_requested_by`, `void_approved_by`, `void_reversal_transaction_id`, `void_reason`, `voided_at`, `receipt_snapshot (JSONB)`, `issued_at`.
- **`promissory_notes`** (`WF-003`): `id`, `institution_id`, `campus_id`, `pn_number`, `student_id`, `assessment_id`, `term_id`, `exam_period_code`, `pn_policy_config_id`, `promised_amount`, `partial_payment_required`, `partial_payment_tx_id`, `settlement_tx_id`, `due_date`, `status`, `requested_by_user_id`, `approved_by_user_id`, `decided_at`, `remarks`.
- **`exam_permits`** (`WF-002` & `WF-003`): `id`, `institution_id`, `campus_id`, `permit_number`, `student_id`, `term_id`, `exam_period_code`, `permit_type (normal|promissory_note)`, `transaction_id`, `promissory_note_id`, `status`, `issued_by_user_id`, `issued_at`, `expires_at`, `revoked_reason`.

---

## 8. Dynamic Grading Engine (`0008_dynamic_grading_engine.sql`)

> **Zero Fixed Grading Period Columns:** Periods are modeled dynamically as rows keyed by `period_code` against the bound `GRADING_POLICY` version.

- **`section_grading_assignments`**: `id`, `institution_id`, `campus_id`, `section_id (UNIQUE)`, `grading_policy_config_id`, `grading_policy_version`, `policy_version_snapshot (JSONB)`, `assigned_by_user_id`, `assigned_at`, `locked_at`.
- **`student_period_grades`**: `id`, `institution_id`, `campus_id`, `enrollment_section_item_id`, `student_id`, `section_id`, `grading_policy_config_id`, `period_code`, `period_order`, `component_scores (JSONB)`, `computed_period_grade NUMERIC(6,2)`, `status (draft|submitted|locked)`, `encoded_by_user_id`, `submitted_at`. `UNIQUE(enrollment_section_item_id, period_code)`.
- **`student_final_grades`** *(Lock Trigger Protected)*: `id`, `institution_id`, `campus_id`, `enrollment_section_item_id (UNIQUE)`, `student_id`, `subject_id`, `section_id`, `term_id`, `grading_policy_config_id`, `numeric_grade NUMERIC(6,2)`, `grade_point NUMERIC(4,2)`, `letter_grade VARCHAR(10)`, `remark (PASSED|FAILED|INC|DRP|UW|NG)`, `is_locked`, `submitted_by_user_id`, `submitted_at`, `posted_by_registrar_id`, `posted_at`.
- **`grade_import_batches`**: `id`, `institution_id`, `campus_id`, `section_id`, `grading_policy_config_id`, `expected_policy_version`, `uploaded_file_id`, `uploaded_by_user_id`, `total_rows`, `valid_rows`, `error_rows`, `validation_report (JSONB)`, `status`, `committed_at`.
- **`grade_change_requests`**: `id`, `institution_id`, `campus_id`, `final_grade_id`, `previous_values (JSONB)`, `requested_values (JSONB)`, `reason`, `supporting_file_id`, `requested_by_user_id`, `reviewed_by_dean_id`, `approved_by_registrar_id`, `status`, `decided_at`.
