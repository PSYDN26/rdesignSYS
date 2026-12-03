# NAVIS EIMS V2.0 — Multi-Campus Bolt.new / Bolt Cloud Database Guide

> **Deployment Flow:** GitHub (`PSYDN26/rdesignSYS`) -> **Bolt.new** (Bolt Cloud built-in PostgreSQL, Auth, Edge/API Functions, and Object Storage)  
> **Tenancy Model:** Multi-Institution + **Multi-Campus** (`institutions` -> `campuses`)  
> **Database Engine:** PostgreSQL 15+ (fully compatible with Bolt Cloud / Supabase PostgreSQL and standard PostgreSQL)

---

## 1. SQL Migration Execution Order

Apply the SQL files in `database/migrations/` strictly in numerical order (`0001` through `0009`). Every migration is written idempotently (`IF NOT EXISTS`, `CREATE OR REPLACE`, `DROP TRIGGER IF EXISTS`) and requires **no superuser-only extensions**.

| Order | File | Tables / Objects Created | Master & Supporting Workflows |
|---:|---|---|---|
| 1 | `database/migrations/0001_institutions_campuses_rbac.sql` | `institutions`, `campuses`, `users`, `user_sessions`, `staff_profiles`, `products`, `institution_products`, `roles`, `permissions`, `role_permissions`, `user_role_assignments`, `audit_logs`, `navis_set_updated_at()`, `navis_block_immutable_mutation()` | Platform Foundation, Multi-Campus Tenancy, Three-Tier RBAC/ABAC |
| 2 | `database/migrations/0002_configuration_engine_and_files.sql` | `configuration_schemas`, `system_configurations`, `configuration_audit_logs`, `stored_files`, `navis_guard_approved_configuration()` | Shared Configuration Engine & Object Storage Registry |
| 3 | `database/migrations/0003_admissions_exams_aptitude.sql` | `applications`, `exams`, `exam_revisions`, `exam_answer_keys`, `exam_attempts`, `aptitude_referrals`, `aptitude_evaluations`, `legacy_exam_migrations`, `legacy_migration_items` | `SWF-01`–`SWF-05` (Reconciled Gates 1–5 + Fixed Legacy Index) |
| 4 | `database/migrations/0004_academic_catalog_and_sections.sql` | `programs`, `campus_programs`, `subjects`, `subject_prerequisites`, `curricula`, `curriculum_subjects`, `academic_terms`, `enrollment_runs`, `enrollment_run_offerings`, `course_sections`, `section_schedules`, `section_slot_quotas`, `navis_prevent_prerequisite_cycle()` | `WF-004` (Curriculum Setup), `WF-005` (Enrollment Setup), `WF-007` (Faculty Assignment) |
| 5 | `database/migrations/0005_students_biodata_and_documents.sql` | `students`, `student_profiles`, `student_medical_records`, `student_documents` | `WF-001A` (New Student Biodata & 8-Doc Repo), Medical Isolation |
| 6 | `database/migrations/0006_clearance_and_enrollment.sql` | `student_clearances`, `clearance_signatory_decisions`, `student_enrollments`, `enrollment_section_items`, `academic_transcript_records` | `WF-001A` (New Student), `WF-001B` (Old Student Clearance, Evaluation & COE) |
| 7 | `database/migrations/0007_finance_pos_pn_permits.sql` | `tuition_rate_schedules`, `student_assessments`, `assessment_line_items`, `receipt_series`, `cashier_shifts`, `financial_transactions`, `official_receipts`, `promissory_notes`, `exam_permits`, `navis_guard_issued_assessment()`, `navis_prevent_receipt_series_overlap()`, `navis_allocate_next_receipt_number()` | `WF-002` (Normal Exam Payment), `WF-003` (Promissory Note), `WF-005` (Tuition), `WF-006` (Cashier POS & OR Locking) |
| 8 | `database/migrations/0008_dynamic_grading_engine.sql` | `section_grading_assignments`, `student_period_grades`, `student_final_grades`, `grade_import_batches`, `grade_change_requests`, `navis_guard_locked_final_grade()` | `WF-007` (Dynamic N-Period Grading, Batch Export/Import, Locked Final Grades) |
| 9 | `database/migrations/0009_rls_policies_bolt_cloud.sql` | `navis_current_user_id()`, `navis_has_permission()`, Row-Level Security policies across 14 sensitive & campus-scoped tables | Bolt Cloud / Supabase RLS Security Enforcement |

### Optional Development Seed (Non-Production Only)
- `database/seeds/0001_dev_seed_multicampus.sql` — Seeds 1 dev institution, 2 campuses (`MAIN` & `NORTH`), all 6 products, separated `product`/`screen`/`operation` permissions, 9 roles, 4 core JSON Schemas, and 1 sample 3-period `GRADING_POLICY`. Refuses to execute if `app.environment = 'production'`.

> **Legacy File Notice:** The original `database/schema.sql` is superseded by `database/migrations/0001`–`0009` and should be archived/removed once Bolt Cloud migrations are verified.

---

## 2. Multi-Campus Isolation Rules

| Data Scope | `campus_id` Rule | Tables / Examples |
|---|---|---|
| **Institution-Wide Shared Master Data** | `institution_id` only (or optional `campus_id NULL`) | `programs`, `subjects`, `subject_prerequisites`, `curricula`, `academic_terms`, `products`, `roles`, `configuration_schemas` |
| **Institution Default + Campus Override** | `campus_id NULL` (default) OR `campus_id = <uuid>` (campus override) | `system_configurations`, `tuition_rate_schedules`, `exams`, `user_role_assignments` |
| **Strictly Campus-Scoped Operations** | `campus_id NOT NULL` with composite FK `(institution_id, campus_id) -> campuses(institution_id, id)` | `applications`, `students`, `enrollment_runs`, `course_sections`, `student_clearances`, `student_enrollments`, `student_assessments`, `receipt_series`, `cashier_shifts`, `financial_transactions`, `official_receipts`, `promissory_notes`, `exam_permits`, `student_period_grades`, `student_final_grades` |

### Key Multi-Campus Invariants Enforced in SQL
1. **Cross-Campus Foreign Key Integrity:** Composite foreign keys `(institution_id, campus_id)` guarantee a campus record can never belong to a different institution.
2. **Campus-Isolated Official Receipt Series:** `navis_prevent_receipt_series_overlap()` enforces non-overlapping OR ranges per `(institution_id, campus_id, series_prefix)`. Main Campus and Branch Campus cashiers maintain strictly separate OR sequences.
3. **Campus-Scoped Enrollment Runs:** `uq_enrollment_runs_active_per_campus_term` guarantees at most one active enrollment run per campus per term, allowing different campuses to open/close enrollment independently.
4. **Campus-Scoped Staff Authorization:** `user_role_assignments.campus_id` restricts campus staff (Registrar, Cashier, Evaluator, Faculty) to their assigned campus, while institution executives (`executive_vp`, `system_admin`) hold `campus_id IS NULL` for cross-campus oversight.

---

## 3. Bolt Cloud Integration Blueprint

### 3.1 Authentication Wiring (`auth.users` -> `public.users`)
- Bolt Cloud provisions authentication users in `auth.users`.
- Link each authenticated account to `public.users.auth_user_id`.
- `navis_current_user_id()` in Migration `0009` automatically reads Bolt Cloud / Supabase JWT `request.jwt.claim.sub`, maps it to `public.users.id`, and also supports `SET LOCAL app.current_user_id = '<uuid>'` for server-side Edge Functions and integration tests.

### 3.2 Bolt Cloud Object Storage Buckets
Configure **4 private buckets** in Bolt Cloud Storage (all referenced via `stored_files.bucket_name` + `stored_files.object_key`, accessed exclusively via short-lived signed URLs):

| Bucket Name | Visibility | Sensitivity | Contents | Path Convention |
|---|---|---|---|---|
| `student-media` | Private | `internal` | Cadet 2×2 ID photos | `{institution_id}/{campus_id}/students/{student_id}/photo/{uuid}.{ext}` |
| `student-documents` | Private | `confidential` | 8-Document Biodata Repository (PSA, Form 138, Good Moral, etc.) | `{institution_id}/{campus_id}/students/{student_id}/docs/{doc_type}/{uuid}.pdf` |
| `clinical-records` | Private (Strict) | `medical` / `psychological` | Medical certificates, Ishihara/fitness docs, RPM signed attachments | `{institution_id}/{campus_id}/clinical/{student_id}/{uuid}.pdf` |
| `institutional-batches` | Private | `internal` | Grading batch export/import templates, legacy CSV migration uploads, archived PDFs | `{institution_id}/{campus_id}/batches/{module}/{uuid}.{ext}` |

### 3.3 Server-Only Operations (Must Run in Bolt Cloud Edge Functions / Backend API)
Never invoke these operations directly from browser Supabase/client SDKs:
1. **Entrance Exam Session Start & Grading:** Reads `exam_answer_keys` using server `service_role`, verifies `NOW() <= expires_at`, computes scores, and triggers `aptitude_referrals` on max retake failure.
2. **POS Payment & OR Issuance:** Executes inside a single PostgreSQL transaction calling `navis_allocate_next_receipt_number(series_id)`, inserting into `financial_transactions` + `official_receipts`, and minting `exam_permits` when payment threshold is reached.
3. **Configuration Validation & Approval:** Validates `system_configurations.definition` against `configuration_schemas.json_schema` (Draft 2020-12), validates grading weights sum to `100.00`, and rejects any executable strings.
4. **Grade Batch Import:** Verifies uploaded CSV/XLSX `grading_policy_config_id` and `expected_policy_version` match the section's `section_grading_assignments`, validates component ranges, and commits atomically.
5. **Medical & Psychological Record Decryption + Audit:** Verifies `student:medical:read_restricted` or `aptitude:record:read_sensitive`, writes a mandatory `audit_logs` record, and returns authorized fields only.

---

## 4. Prompt / Checklist When Importing Into Bolt.new

1. Push this repository (`PSYDN26/rdesignSYS`) to GitHub.
2. Import into **Bolt.new** and enable **Bolt Cloud** (PostgreSQL + Auth + Storage).
3. Run `database/migrations/0001` through `0009` in sequence in Bolt Cloud SQL / Migrations.
4. Create the 4 private Storage buckets listed in Section 3.2.
5. Run `database/seeds/0001_dev_seed_multicampus.sql` in the **development** database only.
6. Follow the phased rollout in `docs/NAVIS_EIMS_V2_RECONCILIATION_PLAN.md` (Phase 0 -> Phase 6), replacing `src/data/examMockData.js` one domain at a time while preserving existing React UI components.
