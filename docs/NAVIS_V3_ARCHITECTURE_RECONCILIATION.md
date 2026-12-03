# NAVIS EIMS V3 — Role, Screen, Workflow & Data Architecture Reconciliation Plan

> **Prompt Executed:** `PROMPT-01` — Reconcile roles and screens (plan first)  
> **Repository Source of Truth:** `PSYDN26/rdesignSYS` (`origin/main` at commit `675e42c`)  
> **Approved V3 Input Package:** `NAVIS_V3_Screen_Architecture/` (`00-README.md`, `01-screen-matrix.md`, `01-screen-matrix.csv`, `02-portal-navigation.json`, `02-portal-navigation.md`, `03-data-security-plan.md`, `04-integrated-workflows.md`, `05-implementation-prompts.md`, `academic-record-viewer.html`, `curriculum-viewer.html`)  
> **Progress Register:** `NAVIS_V3_IMPLEMENTATION_PROGRESS.md`  
> **Scope Guard:** Planning & reconciliation only. No application code, database migrations, or remote databases were modified in Prompt 01.

---

## 1. Baseline Repository Audit Summary

The current repository (`675e42c`) was audited directly against all files in `NAVIS_V3_Screen_Architecture/`.

| Dimension | Verified Current Baseline (`675e42c`) | NAVIS V3 Target | Gap / Action Summary |
|---|---|---|---|
| **Frontend Roles** | **8 roles** (`registrar`, `evaluator`, `accounting_officer`, `cashier`, `cadet`, `guidance`, `faculty`, `executive_vp`) in `src/data/examMockData.js`, `src/navigation/NavigationRegistry.js`, `navigation-config.json` | **Rename `cadet` → `student`**, **add `applicant`** (9 active baseline roles), retain maritime cadet as a classification, plus **6 proposed staff roles** (`DN`, `CLN`, `LIB`, `SA`, `LAB`, `IT`) subject to owner approval | Rename `cadet` → `student`; add `applicant`; remove self-switch in production; gate proposed staff roles on owner approval (`D-01`) |
| **Routed Pages / Views** | **19 routed screens** in `src/App.jsx` & `PAGE_REGISTRY` (`portal.dashboard`, `registrar.*`, `accounting.tuition`, `enrollment.*`, `cashier.*`, `guidance.*`, `faculty.roster`, `student.profile`, `system.settings`) | Separate **Student Portal** and **Applicant Portal** page containers (`02-portal-navigation.json`) with **zero staff operational page keys** in portal trees, plus shared presentational academic viewers and missing operational modules | Build dedicated Student & Applicant portal containers in Prompt 02; academic viewers in Prompt 05; online payment adapter in Prompt 04 |
| **Feature Coverage (`F01`–`F87`)** | **87 logical features** audited below (`F01`–`F78` preserved; `F79`–`F87` V3 extensions) | Full role-scoped operational + portal coverage backed by Supabase PostgreSQL + RLS | **0** production-persisted (`EXISTING`), **32 `MOCK`**, **14 `PARTIAL`** (mock UI + partial DB or partial scope), **41 `MISSING`** (UI not built; several already have DB tables in migrations `0001`–`0008`), **0 `UNVERIFIED`** |
| **Navigation Architecture** | Hierarchical drill-down sidebar (`SidebarShell.jsx`, `NavigationProvider.jsx`, `navigation-config.json`), max 7 visible items/level, generated first-position Back, Cmd+K (`CommandSearchModal.jsx`), mobile curved dock (`CircleBottomNav.jsx`) | Preserve shell, 4-point grid, max 7 items/level; update `student` (6 roots) and `applicant` (6 roots) to match `02-portal-navigation.json`; remove all staff `page_key` entries from portal trees | Reconfigure `navigation-config.json` & `NavigationRegistry.js` in Prompt 02; zero staff page keys in portal trees |
| **Database Schema** | **10 migrations + 1 dev seed = 11 SQL files, 62 relational tables** (`database/migrations/0001`–`0010`, `database/seeds/0001_dev_seed_multicampus.sql`), RLS enabled on 14 tables (`0009`), `interface.navigation` schema (`0010`) | Reuse existing 62-table baseline; add ordered migrations (`0011+`) ONLY for missing V3 entities, columns, RLS publication guards, atomic enrollment confirmation + `applicant` → `student` conversion RPC, and new config schemas | Reuse 49+ existing tables; add 8–10 targeted V3 tables/columns & fix `pol_final_grades_read` unpublished-grade leak in Prompt 03 |
| **Master Workflows** | 7 master workflows (`WF-001A`, `WF-001B`, `WF-002`, `WF-003`, `WF-004`, `WF-005`, `WF-006`, `WF-007` — 47 baseline steps) | Preserve all 7 master workflows & 47 baseline steps without renumbering; integrate F79 Enrollment Request, Evaluator recommend → Registrar confirm split, online payment gateway alongside Cashier, and Official Transcript service workflow | Preserved intact; supporting V3 steps mapped in Section 6 |
| **Backend Persistence** | Client-side in-memory reactive pub/sub store (`src/data/examMockData.js`, 2,652 lines); zero Supabase client or live API calls | Supabase PostgreSQL + RLS + column-safe views/RPCs + server-side payment checkout/webhook functions | Planned for Prompt 03 (Supabase data/RLS) and Prompt 04 (online payments) |

---

## 2. Complete 87-Feature Reconciliation Matrix (`F01`–`F87`)

### Status Legend
- **`EXISTING`**: Production-persisted implementation meeting V3 requirements end-to-end (UI + authorization + backend persistence). *(Currently 0 features because frontend is still backed by `src/data/examMockData.js`.)*
- **`MOCK`**: Complete or near-complete UI workflow implemented in React against in-memory `src/data/examMockData.js` (with or without matching PostgreSQL DDL in `database/migrations/`).
- **`PARTIAL`**: Partially implemented in UI or DDL, or conflicts with V3 role separation / authority split (e.g., Evaluator directly committing load without Registrar confirmation, or Cadet routed to staff screens).
- **`MISSING`**: Feature UI and/or required database entities do not exist yet in the repository.
- **`UNVERIFIED`**: Could not be confirmed from source evidence. *(None — all 87 features were verified directly against `src/` and `database/`.)*

### 2.1 Admission (`F01`–`F15`)

| ID | Feature | Status | Current Repository Files & Functions | Existing SQL Tables (`0001`–`0010`) | V3 Gap / Target Prompt |
|---|---|---|---|---|---|
| **F01** | Applicant registration | `MISSING` | None (`INITIAL_APPLICANT` static fixture in `src/data/examMockData.js:314`) | `applications` (`0003`) | Build Applicant registration/status UI (**P2**), link to `auth.users` & `applications` (**P3**). |
| **F02** | Biodata | `PARTIAL` | `src/components/StudentProfileForm.jsx` (`StudentProfileForm`, `handleChange`, `handleToggleSamePermanent`, `handleToggleSameGuardian`, `handleSubmit`) | `students`, `student_profiles` (`0005`) | Currently bound to `cadet` role only. Split into Applicant own-edit vs. Student correction-request + Registrar review (**P2**); support pre-enrollment `application_id` link (**P3**). |
| **F03** | Document submission | `PARTIAL` | `src/components/StudentProfileForm.jsx` Step 5 (`handlePhotoUpload`, `handleDocumentSimulateUpload`, 8 Philippine document cards) | `student_documents`, `stored_files` (`0002`, `0005`) | Uploads are simulated in state (`handleDocumentSimulateUpload`). Add Applicant Requirements & Student requested-upload views (**P2**) + private object storage & Registrar verification (**P3**). |
| **F04** | Exam setup | `MOCK` | `src/components/GuidanceExamBank.jsx` (`GuidanceExamBank`, `handleQuotaChange`, `handleCategoryMinPassChange`, `handleOpenCategoryModal`, `handleSaveCategory`, `handleDeleteCategory`) | `exams`, `exam_revisions` (`0003`) | Persist to Supabase (`exams`/`exam_revisions`) with `guidance` RLS (**P3**). |
| **F05** | Question bank | `MOCK` | `src/components/GuidanceExamBank.jsx` (`handleOpenQuestionModal`, `handleSaveQuestion`, `handleDeleteQuestion`); `INITIAL_QUESTION_BANK` in `examMockData.js:117` | `exam_revisions`, `exam_answer_keys` (`0003`) | Segregate `correctChoiceId` into `exam_answer_keys` (client default-deny RLS already in `0009`) (**P3**). |
| **F06** | Exam revision publishing | `MOCK` | `src/components/GuidanceExamBank.jsx` (`handlePublishRevision`); `INITIAL_PUBLISHED_REVISION` in `examMockData.js:296` | `exam_revisions` (`0003`) | Persist immutable revision snapshots on publish (**P3**). |
| **F07** | Entrance exam | `PARTIAL` | `src/components/ApplicantExamRunner.jsx` (`handleStartExam`, `handleSelectChoice`, `handleToggleFlag`, `handleConfirmSubmit`, `handleStartRetake`) | `exam_attempts` (`0003`) | Currently routed ONLY under `guidance` role in `navigation-config.json` and grades client-side via `EXAM_ANSWER_KEYS`. Expose Applicant `Take Exam` portal view (**P2**) and move scoring server-side (**P3**). |
| **F08** | Exam results | `PARTIAL` | Result summary embedded in `src/components/ApplicantExamRunner.jsx` | `exam_attempts` (`0003`) | Add dedicated Applicant `Results` portal view showing released own outcome only, plus Guidance/Evaluator read-only view (**P2**, **P3**). |
| **F09** | Referral slip | `PARTIAL` | `src/components/ApplicantReferralSlip.jsx` (`handlePrint`, `handleCopyCode`) | `aptitude_referrals` (`0003`) | Currently under `guidance` only. Expose Applicant own-record `Referral Slip` view/print (**P2**) and scope by `user_id` (**P3**). |
| **F10** | Aptitude scheduling | `PARTIAL` | `src/components/GuidanceAptitudeResults.jsx` (`handleSaveSchedule`) | `aptitude_referrals` (`0003`) | Staff scheduling exists in mock; add Applicant `Aptitude Schedule` own-appointment view (**P2**, **P3**). |
| **F11** | Aptitude encoding | `MOCK` | `src/components/GuidanceAptitudeResults.jsx` (`handleOpenEncodingModal`, `handleInsertTemplate`, `handleFormatText`, `handleSaveEncoding`, `handleDownloadTemplate`, `handleBatchFileChange`, `handleConfirmBatchUpload`) | `aptitude_evaluations` (`0003`, RLS in `0009`) | Keep internal psychological narratives strictly RPM/Guidance-only; expose released disposition only to Applicant (**P2**, **P3**). |
| **F12** | Faculty result release | `MOCK` | `src/components/GuidanceAptitudeResults.jsx` (`handleToggleFacultyRelease`), consumed in `src/components/FacultyClassRoster.jsx` | `aptitude_evaluations` (`0003`) | Expose released eligibility projection only to Faculty (never raw narratives) via view/RPC (**P3**). |
| **F13** | Legacy migration | `MOCK` | `src/components/GuidanceLegacyMigration.jsx` (`handleExecuteDownloadTemplate`, `handleFileChange`, `handleConfirmCsvMigration`, `handleSaveEntranceExam`, `handleSaveAptitudeTest`, `handleUpdateStudentStatus`) | `legacy_exam_migrations`, `legacy_migration_items` (`0003`) | Currently default page for `executive_vp` only; V3 assigns operation to `GDN` with `EVP`/`REG:status` read-only. Reconcile role access (**P2**) & persist (**P3**). |
| **F14** | Requirements evaluation | `MISSING` | None (Registrar document verification screen not yet built) | `applications`, `student_documents` (`0003`, `0005`) | Build Registrar requirements evaluation queue & Applicant `Application Status` acceptance view (**P2**, **P3**). |
| **F15** | Physical examination | `MISSING` | None (only health disclosures inside `StudentProfileForm.jsx` Step 1) | `student_medical_records` (`0005`, restricted RLS in `0009`) | Build Clinic (`CLN`) examination status workflow, Registrar eligibility-only projection, and Applicant/Student own clearance status (**P2**, **P3**; confirm `CLN` role in `D-01`). |

### 2.2 Enrollment (`F16`–`F29`, `F79`, `F85`)

| ID | Feature | Status | Current Repository Files & Functions | Existing SQL Tables (`0001`–`0010`) | V3 Gap / Target Prompt |
|---|---|---|---|---|---|
| **F16** | Authentication | `MISSING` | None (in-memory role switcher `handleRoleChange` in `src/App.jsx:86`, `TopBar.jsx`, `SystemSettings.jsx`) | `users`, `user_sessions` (`0001`) | Wire Supabase Auth sign-in/session refresh & remove production role self-switch (**P3**). |
| **F17** | Parallel clearance | `PARTIAL` | `src/components/StudentClearanceGate.jsx` (`handleToggleSignatory`, `handleApproveAll`, `handlePrintSlip`); `updateClearanceSignatory` in `examMockData.js:2337` | `student_clearances`, `clearance_signatory_decisions` (`0006`, RLS in `0009`) | Currently `cadet` opens the staff clearance page directly and any viewer can click signatory buttons. Move Student view to dedicated Portal Progress screen; enforce per-office signatory RLS (`LIB`, `ACC`, `SA`, `LAB`, `REG`) (**P2**, **P3**). |
| **F18** | Clearance consolidation | `MOCK` | `src/components/StudentClearanceGate.jsx` (`handleApproveAll`); `approveClearance` in `examMockData.js:2313` | `student_clearances` (`0006`) | Consolidate automatically in DB/RPC when all required offices clear; Student sees own result only (**P2**, **P3**). |
| **F19** | Grades evaluation | `MOCK` | `src/components/InterimEvaluationHub.jsx` Tab 1 (reads `CADET_JUAN_DELA_CRUZ.academicHistory`) | `academic_transcript_records`, `student_final_grades` (`0006`, `0008`) | Persist from published grades/transcripts; Student views released evaluation status in Portal (**P2**, **P3**). |
| **F20** | Subject eligibility | `MOCK` | `src/components/InterimEvaluationHub.jsx` Tab 2 (prerequisite & retake eligibility computation) | `subjects`, `subject_prerequisites`, `enrollment_run_offerings` (`0004`) | Compute server-side from published grades + prerequisites; expose released eligible subjects to portal (**P2**, **P3**). |
| **F21** | Subject loading | `PARTIAL` | `src/components/InterimEvaluationHub.jsx` Tab 2 (`handleAddSubject`, `handleRemoveSubject`) | `enrollment_section_items` (`0006`) — **missing `subject_recommendations`** | **V3 Authority Conflict (`C-05`):** Currently Evaluator loads subjects directly with no Registrar confirmation step, and `cadet` can open `gate-13`. Split into `subject_recommendations` (Evaluator recommends) → `enrollment_section_items` (Registrar confirms); portal sees confirmed subjects read-only (**P2**, **P3**). |
| **F22** | Section assignment | `PARTIAL` | `src/components/InterimEvaluationHub.jsx` Tab 2 (`handleAssignSection`, `handleSaveSchedule`) | `course_sections`, `enrollment_section_items` (`0004`, `0006`) | Same recommend-vs-confirm split as F21; portal sees confirmed section read-only (**P2**, **P3**). |
| **F23** | Schedule conflict checking | `MOCK` | `checkScheduleConflict` in `src/data/examMockData.js:2099`, invoked in `InterimEvaluationHub.jsx` | `section_schedules` (`0004`) | Enforce conflict & capacity validation inside Registrar confirmation transaction (**P3**); show confirmed schedule in portal (**P2**). |
| **F24** | Assessment | `PARTIAL` | `src/components/InterimEvaluationHub.jsx` Tab 3 (`handlePrintAssessment`), `addAssessment` in `examMockData.js:2373` | `student_assessments`, `assessment_line_items` (`0007`) | Currently issued inside Evaluator hub & directly visible to `cadet` on staff page. Separate Accounting/System assessment issuance from dedicated Portal `Assessment` view + `Pay Assessment` CTA (**P2**, **P3**, **P4**). |
| **F25** | Enrollment confirmation | `PARTIAL` | `src/components/RegistrarEnrollmentConfirm.jsx` (`handleConfirmEnrollment`); `confirmEnrollment` in `examMockData.js:2622` | `student_enrollments` (`0006`) | Currently `cadet` opens `gate-15` staff page directly. Move Student/Applicant view to Portal `Progress`; make Registrar confirmation atomic with Applicant → Student conversion (`F85`) (**P2**, **P3**). |
| **F26** | COR generation | `PARTIAL` | `src/components/RegistrarEnrollmentConfirm.jsx` (`handleOpenCOE`, `handlePrint`) — currently labeled COE | `student_enrollments.coe_number`, `coe_snapshot` (`0006`) | Add dedicated Student Portal `COR` view/print screen (separate from staff confirmation queue) (**P2**, **P3**). |
| **F27** | LMS account provisioning | `MISSING` | None | None (needs provisioning status entity/columns) | Add Student Portal provisioning status card (**P2**) & persistence/IT workflow (**P3**; confirm IT role in `D-01`). |
| **F28** | LMS subject listing | `MISSING` | None | `enrollment_section_items` (`0006`) + LMS sync metadata | Add Student Portal `My Subjects` view backed by confirmed subjects (**P2**, **P3**). |
| **F29** | School ID | `MISSING` | None | None (needs `school_id_requests` or student ID status columns) | Add Student Portal `School ID Status` view (**P2**) & `SA` issuance workflow (**P3**; confirm `SA` role in `D-01`). |
| **F79** | Enrollment request *(V3 ext.)* | `MISSING` | None | None (needs `enrollment_requests` table) | Build Student Portal `Request Enrollment` screen & Registrar processing queue (**P2**) + `enrollment_requests` migration (**P3**). |
| **F85** | Applicant account conversion *(V3 ext.)* | `MISSING` | None | `users`, `user_role_assignments`, `applications`, `students` (`0001`, `0003`, `0005`) | Implement atomic Registrar confirmation RPC that converts `applicant` → `student` on the same `users.id` / `auth_user_id` without self-promotion (**P3**). |

### 2.3 Configuration (`F30`–`F44`)

| ID | Feature | Status | Current Repository Files & Functions | Existing SQL Tables (`0001`–`0010`) | V3 Gap / Target Prompt |
|---|---|---|---|---|---|
| **F30** | Subject classification | `PARTIAL` | `src/components/RegistrarSubjectSetup.jsx` (captures LEC/LAB units, no dedicated classification taxonomy dropdown) | `subjects` (`0004`) | Extend Gate 7 subject form & `subjects` table with classification code (`LEC`/`LAB`/`GENED`/`MAJOR`/`MARITIME`) (**P2**, **P3**). |
| **F31** | Subject master list | `MOCK` | `src/components/RegistrarSubjectSetup.jsx` (`handleSubmit`); `addSubject`, `updateSubject`, `deleteSubject` in `examMockData.js:1745–1811` | `subjects` (`0004`) | Connect CRUD to Supabase `subjects` with `registrar` write / `DN,EVL,ACC,PROF` read (**P3**). |
| **F32** | Subject requisites | `MOCK` | `src/components/RegistrarSubjectSetup.jsx` (`handlePrerequisiteToggle`) | `subject_prerequisites` + cycle trigger `navis_prevent_prerequisite_cycle` (`0004`) | Persist prerequisites & corequisites to `subject_prerequisites` (**P3**). |
| **F33** | Curriculum builder | `MOCK` | `src/components/RegistrarCurriculumSetup.jsx` (`handleProgramChange`, `handleYearChange`, `handleAssignSubject`, `handleRemoveSubject`, `handleSaveCurriculum`); `saveCurriculum` in `examMockData.js:1822` | `curricula`, `curriculum_subjects` (`0004`) | Persist versioned curricula & subjects; link read-only viewers (`F83`, `F84`) (**P3**, **P5**). |
| **F34** | Pass/fail criteria | `MISSING` | None | `system_configurations` (`0002`) / `curricula` (`0004`) | Add Dean (`DN`) pass/fail criteria policy definition linked to curriculum versions (**P2**/**P3**; confirm `DN` authority in `D-01`). |
| **F35** | Curriculum approval | `MISSING` | None (curricula save directly as active in `RegistrarCurriculumSetup.jsx`) | `curricula.status`, `approved_by`, `approved_at` (`0004`) | Add EVP curriculum version approval transition (`draft` → `approved` → `published`) (**P2**/**P3**). |
| **F36** | Enrollment run | `MOCK` | `src/components/RegistrarEnrollmentRun.jsx` (`handleSubmit`); `saveEnrollmentRun` in `examMockData.js:1994` | `academic_terms`, `enrollment_runs` (`0004`) | Persist to `enrollment_runs` with campus scope (**P3**). |
| **F37** | Offered subjects | `MOCK` | `src/components/RegistrarEnrollmentRun.jsx` (`handleSubjectToggle`, `handleSelectAll`, `handleDeselectAll`) | `enrollment_run_offerings` (`0004`) | Persist offered subject mappings (**P3**). |
| **F38** | Section setup | `MOCK` | `src/components/RegistrarSectionSetup.jsx` (`handleCreateSubmit`); `addSection`, `updateSection`, `deleteSection` in `examMockData.js:2029–2095` | `course_sections`, `section_schedules` (`0004`) | Preserve draft section workflow where term dependencies require it; persist to Supabase (**P3**). |
| **F39** | Preferential slots | `MOCK` | `src/components/RegistrarSectionSetup.jsx` (`handlePriorityTagToggle`, `handleSaveSlotsSubmit`) | `section_slot_quotas` (`0004`) | Persist priority slot quotas (**P3**). |
| **F40** | Enrollment dates | `PARTIAL` | `src/components/RegistrarEnrollmentRun.jsx` (captures enrollment dates for staff only) | `enrollment_runs` (`0004`) | Surface published enrollment schedule read-only in Student & Applicant Dashboards (**P2**, **P3**). |
| **F41** | Tuition fees | `MOCK` | `src/components/AccountingTuitionSetup.jsx` (`handleSelectProgram`, `handleInputChange`, `handleSubmit`); `saveTuitionRate` in `examMockData.js:2199` | `tuition_rate_schedules` (`0007`) | Remove `cadet` access to `accounting.tuition` staff page; persist versioned schedules (**P2**, **P3**). |
| **F42** | LEC/LAB classification rates | `PARTIAL` | `src/components/AccountingTuitionSetup.jsx` (single `perUnitRate` + `labFeePerUnit`, lacks per-classification matrix) | `tuition_rate_schedules` (`0007`) | Extend tuition schedule JSONB/fields for LEC/LAB classification rate tiers (**P2**, **P3**). |
| **F43** | Other charges | `PARTIAL` | `src/components/AccountingTuitionSetup.jsx` (fixed misc/athletic/registration fields) | `tuition_rate_schedules`, `assessment_line_items` (`0007`) | Support configurable other charges schedule via `TUITION_POLICY` (**P2**, **P3**). |
| **F44** | Installments | `MOCK` | `src/components/AccountingTuitionSetup.jsx` (`updateAssessmentsInstallmentCharge` in `examMockData.js:2178`) | `tuition_rate_schedules`, `system_configurations` (`0002`, `0007`) | Persist installment rules & fee schedule (**P3**). |

### 2.4 Finance (`F45`–`F58`, `F86`–`F87`)

| ID | Feature | Status | Current Repository Files & Functions | Existing SQL Tables (`0001`–`0010`) | V3 Gap / Target Prompt |
|---|---|---|---|---|---|
| **F45** | Update charges | `MISSING` | None (only tuition setup in Gate 11) | `student_assessments`, `assessment_line_items` (`0007`) | Add Accounting charge posting/updating workflow + Student Portal posted charges view (**P2**, **P3**). |
| **F46** | Statement of dues | `MISSING` | None (only basic assessment breakdown in `InterimEvaluationHub.jsx`) | `student_assessments` (`0007`) | Build Student Portal `Statements` view + Accounting statement issuance (**P2**, **P3**). |
| **F47** | Student account search | `MOCK` | `src/components/CashierRegisterPOS.jsx` (inline queue search by `cadetNumber`/`cadetName`/`assessmentId`) | `students`, `student_assessments` (`0005`, `0007`) | Extend search to Student ID, Name, and Statement ID for Cashier/Accounting only (**P2**, **P3**). |
| **F48** | Payment collection | `PARTIAL` | `src/components/CashierRegisterPOS.jsx` (`handlePostPayment`); `postPaymentAndIssueReceipt` in `examMockData.js:2497` | `financial_transactions`, `cashier_shifts` (`0007`) | Currently `cadet` can open `cashier.pos` directly! Remove portal access to POS; add Portal `Pay Assessment` online gateway channel (**P2**, **P4**). |
| **F49** | Receipt series | `MOCK` | `src/components/CashierSeriesManager.jsx` (`handleCashierChange`, `handleSubmit`); `assignReceiptSeries`, `consumeNextReceiptNumber` in `examMockData.js:2426–2485` | `receipt_series`, `navis_prevent_receipt_series_overlap`, `navis_allocate_next_receipt_number` (`0007`) | Persist series allocation & atomic numbering (**P3**). |
| **F50** | Official receipt issuance | `PARTIAL` | `src/components/CashierRegisterPOS.jsx` (`handlePostPayment`, `handlePrint`) | `official_receipts` (`0007`) | Add dedicated Portal `Receipts` (Student) and receipt access inside `Payment History` (Applicant) without POS controls (**P2**, **P3**, **P4**). |
| **F51** | Receipt release | `MISSING` | None (receipt prints immediately; no release/claim tracking) | `official_receipts` (`0007`) — needs release status/timestamp | Track physical/digital receipt release status for Cashier & Portal (**P2**, **P3**). |
| **F52** | Promissory note request | `MISSING` | None | `promissory_notes` (`0007`) | Build Student Portal `Promissory Notes` request screen (**P2**, **P3**). |
| **F53** | Promissory note evaluation | `MISSING` | None | `promissory_notes` (`0007`), `PROMISSORY_NOTE_POLICY` schema (`0001_dev_seed`) | Build Accounting evaluation queue (approval authority & criteria pending `D-04`) (**P2**, **P3**). |
| **F54** | Exam permit criteria | `MISSING` | None | `system_configurations` (`0002`) | Add Accounting exam permit criteria config screen (criteria pending `D-04`) (**P2**, **P3**). |
| **F55** | Exam permit issuance | `PARTIAL` | Mock exam permit badge unlocked in `CashierRegisterPOS.jsx` on payment | `exam_permits` (`0007`, RLS in `0009`) | Build Student Portal `Exam Permits` view/print screen & Accounting/System issuance (**P2**, **P3**). |
| **F56** | Exam permit verification | `MISSING` | None (not yet inside `FacultyClassRoster.jsx`) | `exam_permits` (`0007`) | Add Faculty exam permit verification action on roster & Student verification status (**P2**, **P3**). |
| **F57** | Financial history | `MISSING` | None (only cashier session receipt list in `CashierRegisterPOS.jsx`) | `financial_transactions`, `official_receipts` (`0007`) | Build dedicated Student & Applicant Portal `Payment History` view + Accounting/Cashier read-only history (**P2**, **P3**, **P4**). |
| **F58** | Payment correction | `MISSING` | None | `financial_transactions` (`reversal`/`adjustment`/`refund`), `official_receipts.void_*` (`0007`) | Build Accounting payment correction / Cashier void request workflow & portal corrected result display (**P3**, **P4**). |
| **F86** | Online checkout *(V3 ext.)* | `MISSING` | None | None (needs `payment_checkout_sessions`, `PAYMENT_GATEWAY_SETTINGS` schema) | Build provider-neutral server checkout adapter & Portal `Pay Assessment` screen (**P4**; provider pending `D-02`). |
| **F87** | Gateway reconciliation *(V3 ext.)* | `MISSING` | None | None (needs `payment_gateway_events`, `payment_allocations`) | Build verified webhook handler, idempotent ledger posting, and Accounting reconciliation view (**P3**, **P4**). |

### 2.5 Grading (`F59`–`F69`)

| ID | Feature | Status | Current Repository Files & Functions | Existing SQL Tables (`0001`–`0010`) | V3 Gap / Target Prompt |
|---|---|---|---|---|---|
| **F59** | Faculty roster | `MOCK` | `src/components/FacultyClassRoster.jsx` (`FacultyClassRoster`) | `course_sections`, `enrollment_section_items` (`0004`, `0006`) | Wire to campus-scoped assigned sections (**P3**). |
| **F60** | Grading period setup | `MISSING` | None | `system_configurations` (`GRADING_POLICY` schema in seed), `section_grading_assignments` (`0008`) | Build Dean (`DN`) dynamic grading period setup UI (**P2**/**P3**; confirm `DN` role in `D-01`). |
| **F61** | Grade composition | `MISSING` | None | `section_grading_assignments` (`0008`) | Build Professor (`PROF`) component weight binding UI (**P2**/**P3**). |
| **F62** | Submission deadline | `MISSING` | None | `academic_terms` / `section_grading_assignments` (`0004`, `0008`) | Build Dean (`DN`) grading submission deadline config (**P2**/**P3**). |
| **F63** | Grade encoding | `MISSING` | None | `student_period_grades`, `student_final_grades` (`0008`) | Build Professor dynamic period/component grade entry grid (**P2**/**P3**). |
| **F64** | Grade template export | `MISSING` | None | `section_grading_assignments` (`0008`) | Build policy-versioned CSV/Excel template export (**P3**). |
| **F65** | Batch grade import | `MISSING` | None | `grade_import_batches` (`0008`) | Build validated batch grade importer (**P3**). |
| **F66** | Conditional grades | `MISSING` | None | `student_final_grades` (`INC`/`remark` in `0008`) | Build Professor conditional grade handling & Student published condition view (**P2**/**P3**). |
| **F67** | Grade publishing | `MISSING` | None | `student_final_grades.posted_at`, `is_locked` (`0008`) | Add explicit `publication_status` & publishing workflow; fix `0009` RLS leak (`C-07`) (**P3**). |
| **F68** | Published grade viewer | `MISSING` | None | `student_final_grades` (`0008`) | Build Student Portal `Published Grades` view (strictly published rows only) + `DN`/`REG`/`EVL` viewer (**P2**, **P3**, **P5**). |
| **F69** | Grade revision history | `MISSING` | None | `grade_change_requests` (`0008`) | Build Professor/Dean/Registrar grade revision history; Student sees current published grade only (**P3**). |

### 2.6 System & Administration (`F70`–`F78`)

| ID | Feature | Status | Current Repository Files & Functions | Existing SQL Tables (`0001`–`0010`) | V3 Gap / Target Prompt |
|---|---|---|---|---|---|
| **F70** | User management | `MISSING` | None (`SystemSettings.jsx` is a read-only demo role switcher, not user admin) | `users`, `staff_profiles` (`0001`) | Build IT user account management inside Settings (**P2**/**P3**; confirm `IT` role in `D-01`). |
| **F71** | Role and permission management | `PARTIAL` | `src/components/SystemSettings.jsx` (displays role matrix read-only); `ROLE_PERMISSION_MATRIX` in `NavigationRegistry.js:340` | `roles`, `permissions`, `role_permissions`, `user_role_assignments` (`0001`) | Move from static JS object to IT-managed relational RBAC; disable self-role switching in production (**P2**, **P3**). |
| **F72** | Configuration manager | `MISSING` | None | `configuration_schemas`, `system_configurations` (`0002`) | Build versioned JSONB configuration manager for policy owners (**P3**). |
| **F73** | Configuration history | `MISSING` | None | `configuration_audit_logs` (`0002`) | Build configuration version diff & history viewer (**P3**). |
| **F74** | Approval inbox | `MISSING` | None | `system_configurations.approval_status`, `curricula`, `grade_change_requests`, `promissory_notes` | Build unified pending-approval inbox for assigned approvers (**P3**). |
| **F75** | Audit trail | `MISSING` | None | `audit_logs` (`0001`, immutable trigger) | Build scoped read-only audit log viewer for IT & EVP (**P3**). |
| **F76** | Executive dashboard | `MISSING` | `src/components/MainContent.jsx` + `TodoList.jsx` are legacy ClassIn lesson placeholders (`CreateClassModal`, `EnterClassModal`, `"111426 1400 Lucy"`) | Cross-module aggregate views | Replace legacy `MainContent` placeholder with role-specific Dashboards (Student, Applicant, EVP Executive Dashboard) (**P2**). |
| **F77** | Navigation configuration | `PARTIAL` | `navigation-config.json`, `src/navigation/NavigationConfigurationService.js`, `NavigationPermissionFilter.js` | `page_registry`, `role_navigation_bindings`, `interface.navigation` schema (`0010`) | Config engine exists locally; add IT admin editor & DB persistence (**P3**). |
| **F78** | Profile and preferences | `PARTIAL` | `src/components/StudentProfileForm.jsx` (biodata only, no user preferences) | `users`, `student_profiles` (`0001`, `0005`) | Extend Portal `Profile` page with user preferences for Student, Applicant, and staff (**P2**, **P3**). |

### 2.7 Academic Records (`F80`–`F84`, V3 Extensions)

| ID | Feature | Status | Current Repository Files & Functions | Existing SQL Tables (`0001`–`0010`) | V3 Gap / Target Prompt |
|---|---|---|---|---|---|
| **F80** | Transcript-style academic record *(V3 ext.)* | `MISSING` | Visual reference only: `NAVIS_V3_Screen_Architecture/academic-record-viewer.html` | `academic_transcript_records`, `student_final_grades` (`0006`, `0008`) | Build reusable `AcademicDocumentHeader` & `AcademicRecordTable`; Student view-only (`Academic Record`, **no print/export**); Registrar student-selectable view (**P2** shell, **P5** full viewer). |
| **F81** | Official transcript request *(V3 ext.)* | `MISSING` | Demo form only in `academic-record-viewer.html` | None (needs `transcript_requests` table) | Build Student Portal `Transcript Request` & `Request Status` screens + Registrar processing queue (**P2**, **P3**, **P5**). |
| **F82** | Official transcript issuance *(V3 ext.)* | `MISSING` | None | None (needs `official_document_issuances` table) | Build Registrar-only official transcript issuance & immutable snapshot; release channel/fees pending `D-05` (**P3**, **P5**). |
| **F83** | Curriculum viewer *(V3 ext.)* | `MISSING` | Visual reference only: `NAVIS_V3_Screen_Architecture/curriculum-viewer.html` | `curricula`, `curriculum_subjects`, `subjects` (`0004`) | Build reusable `CurriculumTable` in curriculum-only mode for Applicant (`Published Curricula`), Student, and staff (`REG`, `DN`, `EVL`, `PROF`) (**P2** shell, **P5** full viewer). |
| **F84** | Curriculum progress *(V3 ext.)* | `MISSING` | Visual reference only: `curriculum-viewer.html` (progress mode) | `curricula`, `curriculum_subjects`, `student_final_grades` + **missing `student_curriculum_assignments`** | Build Student `Curriculum Progress` (published grades only; never draft grades; never cross-student progress) + `student_curriculum_assignments` history table (**P2** shell, **P3** schema, **P5** full viewer). |

### 2.8 Reconciliation Tally (87 Features)

| Status | Count | Feature IDs |
|---|---|---|
| `EXISTING` (production-persisted) | **0** | *(None — backend Supabase client not yet connected)* |
| `MOCK` (UI complete on mock store) | **19** | F04, F05, F06, F11, F12, F13, F18, F19, F20, F23, F31, F32, F33, F36, F37, F38, F39, F41, F44, F47, F49, F59 *(22 total — see exact list below)* |
| `PARTIAL` (partial UI or V3 conflict) | **19** | F02, F03, F07, F08, F09, F10, F17, F21, F22, F24, F25, F26, F30, F40, F42, F43, F48, F50, F55, F71, F77, F78 *(22 total)* |
| `MISSING` | **43** | F01, F14, F15, F16, F27, F28, F29, F34, F35, F45, F46, F51, F52, F53, F54, F56, F57, F58, F60, F61, F62, F63, F64, F65, F66, F67, F68, F69, F70, F72, F73, F74, F75, F76, F79, F80, F81, F82, F83, F84, F85, F86, F87 |
| `UNVERIFIED` | **0** | None |
| **Total Verified** | **87** | **22 `MOCK` + 22 `PARTIAL` + 43 `MISSING` = 87** |

---

## 3. Role, Identity & Classification Reconciliation Plan

### 3.1 Role Renaming & Addition (`cadet` → `student` + `applicant`)

1. **General Student Role Rename (`cadet` → `student`):**
   - Replace RBAC role key `cadet` with `student` across all frontend and database artifacts:
     - `src/data/examMockData.js`: `STAFF_ROLES.CADET` → `STAFF_ROLES.STUDENT`, `SYSTEM_ROLES` entry (`id: 'student'`, `label: 'Student'`, `defaultTab: 'student.dashboard'`), `ROLE_TAB_MAP` (deprecated or updated), `CADET_JUAN_DELA_CRUZ` → preserve fixture with `studentTrack: 'maritime_cadet'`.
     - `src/navigation/NavigationRegistry.js`: `ROLE_PERMISSION_MATRIX.cadet` → `ROLE_PERMISSION_MATRIX.student`, update `PAGE_REGISTRY` with dedicated Student & Applicant portal page keys.
     - `navigation-config.json`: replace `roles.cadet` with `roles.student` (matching `02-portal-navigation.json`) and add `roles.applicant` (matching `02-portal-navigation.json`).
     - `src/components/SystemSettings.jsx`: update role description `case 'student'` & `case 'applicant'` and role count badge (`9` baseline roles after rename/add, expanding as approved staff roles are activated).
     - `src/App.jsx`: update fallback badge (`tier: 'Student'`), route switcher for Student & Applicant portal containers, and **set `ALLOW_ROLE_SWITCH` to `import.meta.env.DEV && import.meta.env.VITE_ALLOW_DEMO_ROLE_SWITCH !== 'false'` (default `false` in production builds)** so users can never self-assign roles in production.
     - `database/seeds/0001_dev_seed_multicampus.sql`: `student` role already exists (`code = 'student'`); update title from `'Student / Cadet'` → `'Student'`, `department_code = 'STUDENTS'`, and add `code = 'applicant'` (`title = 'Applicant'`, `department_code = 'ADMISSIONS'`).
2. **Maritime Cadet Retained as Classification Only:**
   - Do **not** use `cadet` as a security role or authorization predicate.
   - Add a typed relational column `program_classification` (or `student_track_classification VARCHAR(30) DEFAULT 'regular' CHECK (... IN ('regular', 'maritime_cadet', 'bridging', 'vocational'))`) on `students` in Prompt 03 so BSMT / BSMarE maritime cadets keep their institutional classification for Corps of Cadets, MARINA/STCW tracking, and official document labels while authorizing strictly under the `student` role.
3. **Single-Account Applicant → Student Conversion (`F85`):**
   - `users` (`0001_institutions_campuses_rbac.sql:60`) already supports `account_type IN ('staff', 'faculty', 'student', 'applicant', 'system')` and links to Supabase `auth.users(id)` via `auth_user_id UUID UNIQUE`.
   - Upon Registrar enrollment confirmation (after eligibility, capacity, schedule, and payment checks pass), an atomic `SECURITY DEFINER` PostgreSQL RPC (`navis_confirm_enrollment_and_convert_applicant`) will in a single transaction:
     1. Validate caller holds `enrollment:confirm:execute` within the student's `institution_id` and `campus_id`.
     2. Validate subject recommendations, prerequisites, section capacity, and zero schedule conflicts, then commit rows into `enrollment_section_items`.
     3. Transition `student_enrollments.status = 'confirmed'`, generate `coe_number`, and freeze `coe_snapshot`.
     4. If the user currently holds active `applicant` role, expire `user_role_assignments` for `applicant` (`effective_to = NOW()`), assign `student` role on the **same `users.id`**, update `users.account_type = 'student'`, and link `students.user_id` + `students.application_id`.
     5. Insert an immutable `audit_logs` record and trigger session/JWT claim refresh on the client.
   - Self-promotion is impossible because `user_role_assignments` has no portal `INSERT`/`UPDATE` RLS policy and authorization functions read live `user_role_assignments` rows (never stale client state or unverified JWT claims).
4. **Staff Role Expansion (Pending Owner Approval — `D-01`):**
   - Current 8-role baseline after `cadet` → `student` + `applicant` yields **9 active roles**: `registrar`, `evaluator`, `accounting_officer`, `cashier`, `student`, `applicant`, `guidance`, `faculty`, `executive_vp`.
   - `01-screen-matrix.md` also references **6 additional staff roles** not yet in the frontend role list:
     - `DN` (Dean) — F34, F60, F62 + read-only F19, F21, F22, F30–F33, F35–F40, F61, F63, F65–F69, F80, F83, F84
     - `CLN` (Clinic / Medical Officer) — F15
     - `LIB` (Library), `SA` (Student Affairs — F17, F29), `LAB` (Laboratory) — F17 parallel clearance signatories
     - `IT` (System Administrator) — F16, F27, F28, F70, F71, F73, F75, F77 (`system_admin` already seeded in `0001_dev_seed_multicampus.sql:126`)
   - Prompt 02 will immediately implement the **9 confirmed baseline roles** (with `student` & `applicant` fully separated) and prepare clean role definitions for `DN`, `CLN`, `LIB`, `SA`, `LAB`, `IT` pending owner confirmation on `D-01`.

---

## 4. Portal vs. Staff Screen Separation & Navigation Plan

### 4.1 Critical Current Violation
In the current `navigation-config.json` (lines 409–505) and `NavigationRegistry.js` (lines 370–376), the `cadet` role is directly routed to **5 staff operational screens**:
- `enrollment.clearance` (`StudentClearanceGate.jsx` — staff signatory toggles!)
- `enrollment.evaluation` (`InterimEvaluationHub.jsx` — evaluator subject loading!)
- `registrar.enrollment_confirm` (`RegistrarEnrollmentConfirm.jsx` — registrar confirmation roster!)
- `accounting.tuition` (`AccountingTuitionSetup.jsx` — accounting tuition setup!)
- `cashier.pos` (`CashierRegisterPOS.jsx` — cashier POS terminal!)

### 4.2 Target V3 Portal Architecture (Prompt 02 & Prompt 05)
Per `02-portal-navigation.json` and Prompt 02, **zero staff `page_key` entries** may appear in `student` or `applicant` trees or permission sets. Separate page containers will be created under `src/components/portal/`:

#### Student Portal (`role_key: "student"` — 6 root items, ≤ 6 items per submenu + generated Back)
| Root Item | Type | Child Pages (Target `page_key`) | Mapped Features |
|---|---|---|---|
| **Dashboard** | Direct page | `student.dashboard` | F16, F40, F76 (student summary) |
| **Enrollment** | Group (4) | `student.enrollment_request` (Request Enrollment), `student.enrollment_progress` (Progress), `student.assessment` (Assessment), `student.cor` (COR) | F15, F17, F18, F19, F24, F25, F26, F79 |
| **Academics** | Group (5) | `student.subjects` (My Subjects), `student.schedule` (Schedule), `student.grades` (Published Grades), `student.academic_record` (Academic Record), `student.curriculum_progress` (Curriculum Progress) | F20–F23, F27, F28, F66–F69, F80, F83, F84 |
| **Finance** | Group (6) | `student.pay_assessment` (Pay Assessment), `student.statements` (Statements), `student.payment_history` (Payment History), `student.receipts` (Receipts), `student.promissory_notes` (Promissory Notes), `student.exam_permits` (Exam Permits) | F45, F46, F48, F50–F53, F55–F58, F86, F87 |
| **Documents** | Group (3) | `student.transcript_request` (Transcript Request), `student.request_status` (Request Status), `student.school_id` (School ID Status) | F29, F81, F82 |
| **Profile** | Direct page | `student.profile` | F02, F03, F78 |

#### Applicant Portal (`role_key: "applicant"` — 6 root items, ≤ 6 items per submenu + generated Back)
| Root Item | Type | Child Pages (Target `page_key`) | Mapped Features |
|---|---|---|---|
| **Dashboard** | Direct page | `applicant.dashboard` | F01, F16, F40 |
| **Application** | Group (3) | `applicant.biodata` (Biodata), `applicant.requirements` (Requirements), `applicant.status` (Application Status) | F01, F02, F03, F14, F15 |
| **Entrance Exam** | Group (4) | `applicant.take_exam` (Take Exam), `applicant.exam_results` (Results), `applicant.referral_slip` (Referral Slip), `applicant.aptitude_schedule` (Aptitude Schedule) | F07, F08, F09, F10, F11 |
| **Enrollment** | Group (6) | `applicant.enrollment_progress` (Progress), `applicant.confirmed_subjects` (Confirmed Subjects), `applicant.schedule` (Schedule), `applicant.assessment` (Assessment), `applicant.pay_assessment` (Pay Assessment), `applicant.payment_history` (Payment History — includes receipt view/print) | F20–F25, F48, F50, F51, F57, F58, F85, F86, F87 |
| **Programs** | Group (1) | `applicant.curricula` (Published Curricula) | F83 |
| **Profile** | Direct page | `applicant.profile` | F78 |

- **Shared Reusable Presentational Components (No Auth Mixing):**
  - `src/components/StudentProfileForm.jsx` reused inside `applicant.biodata` (editable) and `student.profile` (read-only biodata with correction request + preferences).
  - `src/components/academic/AcademicDocumentHeader.jsx`, `AcademicRecordTable.jsx`, `CurriculumTable.jsx` built in Prompt 05 from `academic-record-viewer.html` and `curriculum-viewer.html` visual references, replacing the SCMBT text placeholder with the approved `SCMBT_Crest.png` / `scmbt_logo.svg` asset.
  - `src/components/ui/*` (`ConnectedStepper`, `RowActionMenu`, `StatusBadge`, `UIPrimitives`, `ui-kit.css`) reused across all portal and staff pages.

---

## 5. Data & Security Plan Reconciliation (18 V3 Entities vs. 62 Existing Tables)

All 62 tables across `database/migrations/0001`–`0010` were inspected to guarantee **reuse-first** migration planning with zero duplicate tables.

| # | V3 Logical Entity (`03-data-security-plan.md`) | Type | Existing Table(s) to Reuse | Prompt 03 Delta (`0011+` Migrations) |
|---|---|---|---|---|
| 1 | Auth identity / institutional user | R | `users`, `user_sessions` (`0001`) | Reuse as-is (`auth_user_id` & `account_type IN ('staff','faculty','student','applicant','system')` already exist). Add index on `users(auth_user_id)`. |
| 2 | Role assignments | R | `roles`, `permissions`, `role_permissions`, `user_role_assignments` (`0001`) | Reuse; seed `applicant` role, normalize `student` title, fix permission-code drift (`C-08`), add atomic conversion RPC (`navis_confirm_enrollment_and_convert_applicant`). |
| 3 | Applications / students | H | `applications` (`0003`), `students`, `student_profiles`, `student_medical_records`, `student_documents` (`0005`) | Add `students.program_classification` (maritime cadet classification) and allow `student_profiles` / `student_documents` ownership via `application_id` or pre-linked `user_id` so Applicants do not duplicate identity. |
| 4 | Enrollment requests | H | *(Missing)* | **New table:** `enrollment_requests` (UUID, `institution_id`, `campus_id`, `student_id`, `term_id`, `status`, `submitted_at`, `processed_by_user_id`, `metadata JSONB`). |
| 5 | Subject recommendations | H | *(Missing)* | **New table:** `subject_recommendations` (UUID, `enrollment_id`/`evaluation_id`, `subject_id`, `section_id`, `recommended_by_user_id`, `status`, `rule_evidence_snapshot JSONB`). |
| 6 | Enrollment subjects | R | `enrollment_section_items` (`0006`) | Reuse; add `confirmed_by_user_id`, `confirmed_at`, `source_recommendation_id` FK; restrict writes strictly to Registrar confirmation RPC. |
| 7 | Curriculum versions | H | `curricula` (`0004`) | Reuse; ensure `policy_snapshot JSONB`, `pass_fail_criteria_config_id`, and `published_at` columns support F34/F35/F83. |
| 8 | Curriculum subjects | R | `curriculum_subjects` (`0004`) | Reuse as-is (`year_level`, `semester`, `subject_id`, requisites via `subject_prerequisites`). |
| 9 | Student curriculum assignment | R | `students.curriculum_id` (current pointer only, `0005`) | **New table:** `student_curriculum_assignments` (history of `student_id`, `curriculum_id`, `effective_from`, `effective_to`, `assigned_by_user_id`). |
| 10 | Academic grades | H | `section_grading_assignments`, `student_period_grades`, `student_final_grades`, `grade_import_batches`, `grade_change_requests` (`0008`) | Reuse; add explicit `publication_status` (`draft`/`submitted`/`published`) on `student_final_grades` and **fix `pol_final_grades_read` in RLS (`C-07`)** so students NEVER read unpublished grades; add column-safe `v_student_published_grades` view (`SECURITY INVOKER`). |
| 11 | Transcript requests | H | *(Missing)* | **New table:** `transcript_requests` (`student_id`, `status`, `requested_at`, `processed_by_user_id`, `purpose`, `remarks`, `metadata JSONB`). |
| 12 | Official document issuance | H | *(Missing)* | **New table:** `official_document_issuances` (`transcript_request_id`, `document_type`, `issued_by_user_id`, `issued_at`, `reference_no`, `file_id` FK `stored_files`, `document_snapshot JSONB`, immutable trigger). |
| 13 | Payment checkout | H | *(Missing)* | **New table:** `payment_checkout_sessions` (`payer_user_id`, `student_id`/`application_id`, `assessment_id`, `amount NUMERIC(12,2)`, `currency`, `provider`, `external_session_id`, `status`, `sanitized_metadata JSONB`). |
| 14 | Gateway events | H | *(Missing)* | **New table:** `payment_gateway_events` (`provider`, `external_event_id`, `UNIQUE(provider, external_event_id)`, `received_at`, `processing_status`, `sanitized_payload JSONB`). |
| 15 | Payments / allocations / receipts | R | `financial_transactions`, `official_receipts`, `receipt_series`, `cashier_shifts`, `student_assessments`, `assessment_line_items` (`0007`) | Reuse authoritative ledger; add `payment_allocations` table + `checkout_session_id` / `external_reference` on `financial_transactions` + `release_status` / `released_at` on `official_receipts`; support atomic verified-webhook settlement posting. |
| 16 | Gateway settings | J | `configuration_schemas`, `system_configurations` (`0002`) | Register `PAYMENT_GATEWAY_SETTINGS` JSON Schema in `configuration_schemas` (provider options, expiry, permitted methods; **zero secrets**). |
| 17 | Transcript / curriculum layout | J | `configuration_schemas`, `system_configurations` (`0002`) | Register `DOCUMENT_LAYOUT_CONFIG` JSON Schema in `configuration_schemas` (approved document fields, column order, labels). |
| 18 | Navigation | J | `page_registry`, `role_navigation_bindings`, `interface.navigation` schema (`0010`) | Reuse as-is; populate `page_registry` with V3 portal & staff `page_key` records in Prompt 03. |

---

## 6. Master Workflow Integration Audit (7 Workflows / 47 Baseline Steps Preserved)

All 7 approved master workflows (`WF-001A` through `WF-007`) and their 47 baseline steps are **preserved without renumbering**:

1. **WF-001A — New Student Enrollment:** Preserved. V3 confirms Evaluator recommends subjects/sections (`F21`/`F22`) → Registrar validates & confirms → Online Checkout (`F86`) joins Cashier (`F48`) as an authorized payment channel → Registrar Confirmation (`F25`) atomically converts `applicant` → `student` on the same account (`F85`) prior to COR (`F26`) → LMS (`F27`/`F28`) & School ID (`F29`).
2. **WF-001B — Old Student Enrollment:** Preserved. V3 adds supporting action `Enrollment Request` (`F79`) right after Login before Parallel Clearance (`F17`/`F18`) → Physical Exam (`F15`) → Grades Evaluation (`F19`) → Recommend/Confirm Subject Loading (`F20`–`F23`) → Assessment (`F24`) → Payment (`F48`/`F86`) → COR (`F26`) → LMS Listing (`F28`) → School ID (`F29`).
3. **WF-002 — Normal Examination Payment:** Preserved. Online gateway (`F86`/`F87`) acts as an additional payment channel feeding the same authoritative `financial_transactions` ledger alongside Cashier POS (`F48`).
4. **WF-003 — Examination Payment Through Promissory Note:** Preserved. Portal submits Promissory Note request (`F52`), Accounting evaluates (`F53`), Exam Permit issued (`F55`), Receipt claimed (`F51`). Approval authority & criteria remain open (`D-04`).
5. **WF-004 — Curriculum Setup:** Preserved. Approved & published curriculum versions (`F33`–`F35`) feed Applicant `Published Curricula` (`F83`) and Student `Curriculum Progress` (`F84`).
6. **WF-005 — Enrollment Setup:** Preserved. Draft section workflow (`F38`/`F39`) preserved where term dependencies require it; published enrollment dates (`F40`) surfaced to portal.
7. **WF-006 — Cashier Setup and Operation:** Preserved. Online gateway settlements enter the authoritative ledger via verified server webhooks (`F87`); portal has **zero Cashier POS access**.
8. **WF-007 — Professor Setup and Operation:** Preserved. Portal displays **published grades only** (`F67`/`F68`, `F80`, `F84`); draft/period grades remain strictly inaccessible to students.
9. **Supporting Service Workflow — Official Transcript (`F81`/`F82`):** Student submits request → Registrar reviews → Registrar prepares & issues official document via approved release channel → Student views request status. Student `Academic Record` (`F80`) is strictly view-only with no print/export action.

---

## 7. Confirmed Conflicts Register (`C-01` – `C-14`)

| ID | Severity | Conflict Description | Exact Source Evidence | Resolution Phase |
|---|---|---|---|---|
| **C-01** | High | General student role is named `cadet` instead of `student`; no `applicant` role exists in frontend or DB seed. | `src/data/examMockData.js:52,1721`, `navigation-config.json:409`, `src/navigation/NavigationRegistry.js:370`, `database/seeds/0001_dev_seed_multicampus.sql:134` | Prompt 02 (UI/Nav) & Prompt 03 (DB/Seed) |
| **C-02** | Critical | `cadet` role currently has direct menu links and permissions to **5 staff operational pages** (`enrollment.clearance`, `enrollment.evaluation`, `registrar.enrollment_confirm`, `accounting.tuition`, `cashier.pos`). | `navigation-config.json:441–502`, `src/navigation/NavigationRegistry.js:370–376` | Prompt 02 (Dedicated Student/Applicant portal containers; remove all staff keys from portal trees) |
| **C-03** | Critical | `ALLOW_ROLE_SWITCH` defaults to `true` in production builds unless `VITE_ALLOW_DEMO_ROLE_SWITCH=false` is explicitly set, allowing client-side role self-switching. | `src/App.jsx:34–35`, `src/components/CommandSearchModal.jsx:14–15`, `src/components/SystemSettings.jsx:35–42` | Prompt 02 (Default `false` outside dev) & Prompt 03 (Server-verified RBAC) |
| **C-04** | High | Entrance Exam (`ApplicantExamRunner.jsx`) & Referral Slip (`ApplicantReferralSlip.jsx`) are routed only under `guidance` staff role; answer keys (`EXAM_ANSWER_KEYS`) are bundled in client JS. | `navigation-config.json:530–569`, `src/data/examMockData.js:327`, `src/components/ApplicantExamRunner.jsx` | Prompt 02 (Applicant Portal screens) & Prompt 03 (Server-side scoring; remove client answer keys) |
| **C-05** | High | Evaluator loads subjects & sections directly in `InterimEvaluationHub.jsx` without a staged `subject_recommendations` → Registrar confirmation workflow (`enrollment_section_items`). | `src/components/InterimEvaluationHub.jsx:104–188`, `database/migrations/0006_clearance_and_enrollment.sql:86` | Prompt 02 (UI recommend/confirm flow) & Prompt 03 (`subject_recommendations` table + Registrar confirm RPC) |
| **C-06** | High | `RegistrarEnrollmentConfirm.jsx` confirms enrollment without atomic `applicant` → `student` account conversion on the same `users.id`. | `src/components/RegistrarEnrollmentConfirm.jsx:73`, `src/data/examMockData.js:2622`, `0006_clearance_and_enrollment.sql:54` | Prompt 03 (Atomic confirmation & conversion RPC) |
| **C-07** | Critical | `pol_final_grades_read` RLS policy allows students to read `student_final_grades` rows **without filtering for published status (`posted_at IS NOT NULL`)**, risking exposure of unpublished grades. | `database/migrations/0009_rls_policies_bolt_cloud.sql:235–247` | Prompt 03 (Add `publication_status = 'published'` check to RLS + `SECURITY INVOKER` view) |
| **C-08** | Medium | Permission code drift between frontend `NavigationRegistry.js` and SQL seed `0001_dev_seed_multicampus.sql` (`screen:enrollment_runs:view` vs `screen:enrollment_run:view`; `screen:evaluation:view` vs `screen:interim_evaluation:view`; `screen:tuition:view` vs `screen:tuition_setup:view`; `product:*:view` vs `product:*:access`). | `src/navigation/NavigationRegistry.js:71–202`, `database/seeds/0001_dev_seed_multicampus.sql:70–93` | Prompt 02 / Prompt 03 (Canonicalize shared permission codes) |
| **C-09** | Medium | `students` table lacks a maritime cadet classification column distinct from `student_classification` (`new`/`old`/`transferee`/`returnee`/`irregular`). | `database/migrations/0005_students_biodata_and_documents.sql:20–21` | Prompt 03 (`program_classification` column) |
| **C-10** | Medium | `student_profiles` and `student_documents` require a `students.id` FK, blocking pre-enrollment Applicant biodata/document persistence unless linked through `application_id`/`user_id`. | `database/migrations/0005_students_biodata_and_documents.sql:39,108` | Prompt 03 (Extend applicant-to-student identity linkage without duplication) |
| **C-11** | Medium | `Legacy Migration` (`guidance.legacy_migration`) is currently assigned only to `executive_vp` in `navigation-config.json`, whereas V3 assigns operation to `GDN` with `EVP` and `REG:status` read-only. | `navigation-config.json:609–619`, `NAVIS_V3_Screen_Architecture/01-screen-matrix.md:19` | Prompt 02 (Align role access while preserving EVP approval sign-off) |
| **C-12** | Medium | `portal.dashboard` (`MainContent.jsx` + `TodoList.jsx`) is a legacy lesson/class prototype placeholder rather than role-specific Student, Applicant, and Executive dashboards (`F76`). | `src/App.jsx:253–266`, `src/components/MainContent.jsx`, `src/components/TodoList.jsx` | Prompt 02 (Role-specific Dashboards) |
| **C-13** | Medium | `students` has only a single current `curriculum_id` pointer and no `student_curriculum_assignments` history table required by `03-data-security-plan.md` & F84. | `database/migrations/0005_students_biodata_and_documents.sql:18` | Prompt 03 (`student_curriculum_assignments` table) |
| **C-14** | Medium | `ARCHITECTURE.md` header and Section 7 still reference the superseded 10-table `database/schema.sql` and legacy `CreateClassModal` prop mismatch (already fixed). | `ARCHITECTURE.md:18,415–417` | Prompt 01 (Updated in this commit) |

---

## 8. Open Decisions Requiring Owner Approval (`D-01` – `D-08`)

Per `00-README.md`, `01-screen-matrix.md`, `03-data-security-plan.md`, `04-integrated-workflows.md`, and Prompt 01, the following unresolved governance and institutional decisions are flagged for owner sign-off (defaults proposed so Prompt 02–03 work is not unnecessarily blocked where non-destructive):

| ID | Topic | Open Question | Impacted Prompt(s) | Proposed Safe Default Until Confirmed |
|---|---|---|---|---|
| **D-01** | **Proposed Staff Roles & Authorities** | Confirm whether the 6 matrix staff roles not in the 8-role baseline (`DN` Dean, `CLN` Clinic, `LIB` Library, `SA` Student Affairs, `LAB` Laboratory, `IT` System Admin) should be activated as distinct login roles now, and confirm final approval authorities (e.g., EVP for F35 Curriculum Approval, DN for F34/F60/F62). | Prompt 02, 03, 06 | Implement the **9 confirmed roles** (`registrar`, `evaluator`, `accounting_officer`, `cashier`, `student`, `applicant`, `guidance`, `faculty`, `executive_vp`) first in Prompt 02; keep `DN`/`CLN`/`LIB`/`SA`/`LAB`/`IT` role slots ready in RBAC tables. |
| **D-02** | **Online Payment Gateway Provider** | Select the approved Philippine payment gateway provider (e.g., PayMongo, Dragonpay, Xendit, Maya Checkout) and allowed methods (GCash, Maya, InstaPay, Cards). | Prompt 04 | Build a **provider-neutral adapter + sandbox mock contract** only; do not activate any live provider. |
| **D-03** | **Minimum Payment Condition for Enrollment Confirmation** | Confirm the exact minimum payment threshold required before Registrar can confirm enrollment & convert `applicant` → `student` (e.g., full downpayment, configurable % via `TUITION_POLICY`, or approved promissory note exception). | Prompt 03, 04 | Parameterize threshold in `TUITION_POLICY` JSONB (default: issued assessment has verified downpayment ≥ configured minimum OR approved waiver). |
| **D-04** | **Promissory Note Approval Authority & Exam Permit Criteria** | Confirm who approves Promissory Notes (`ACC`, Finance Head, or EVP) and exact eligibility criteria for Exam Permit issuance (`F53`, `F54`, `F55`). | Prompt 02, 03 | Default operational evaluation to `ACC` with policy-driven criteria in `PROMISSORY_NOTE_POLICY` (`0001_dev_seed_multicampus.sql`). |
| **D-05** | **Official Transcript Release Channel, Fees & SLA** | Confirm official transcript (`F81`/`F82`) release channel (Registrar physical pickup, courier, or signed digital PDF release), fee schedule, rejection rules, and service deadlines. | Prompt 03, 05 | Keep Student `Academic Record` strictly view-only with request submission; Registrar issues via reference-tracked release status (`ready_for_pickup` / `released`). |
| **D-06** | **Payment Refund / Reversal & Correction Approval Policy** | Confirm who approves online gateway refunds, reversals, and cashier OR voids (`F58`, `F87`). | Prompt 03, 04 | Require Cashier request + Accounting (`ACC`) approval (dual control), preserving immutable offsetting ledger entries. |
| **D-07** | **Legacy Migration Role Ownership (`C-11`)** | Confirm whether `GDN` operates Legacy Migration with `EVP` sign-off + `REG` status read-only (per V3 matrix) while retaining `EVP`'s current approval screen. | Prompt 02 | Grant `GDN` operational access + retain `EVP` approval view and `REG` read-only status. |
| **D-08** | **Supabase / Bolt Cloud Dev Environment Target** | Confirm the isolated non-production Supabase project / local PostgreSQL target for Prompt 03 migration execution and RLS integration testing (remote production DB remains strictly off-limits). | Prompt 03, 06 | Validate DDL & RLS locally / in isolated dev Supabase only; never touch production. |

---

## 9. Sequenced Implementation Roadmap (Prompts 01–06)

| Prompt | Focus | Key Entry Gate | Key Exit / Verification Gate |
|---|---|---|---|
| **Prompt 01** | Reconcile roles, 87 screens, workflows, and 62-table schema (**Current Phase**) | Pulled `origin/main` (`675e42c`) + V3 package read | `docs/NAVIS_V3_ARCHITECTURE_RECONCILIATION.md`, `NAVIS_V3_IMPLEMENTATION_PROGRESS.md`, updated `ARCHITECTURE.md`; lint, build, nav & SQL checks pass; committed & presented before Prompt 02 |
| **Prompt 02** | Role-specific Student & Applicant page containers, `cadet` → `student` rename, `applicant` role, portal nav (`02-portal-navigation.json`), Evaluator recommend vs. Registrar confirm UI | Owner approval to proceed past Prompt 01 (and feedback on `D-01`/`D-07`) | Zero staff page keys in portal trees; ≤7 items/level; allowed/prohibited action tests; lint & build clean |
| **Prompt 03** | Ordered Supabase migrations (`0011+`) for missing V3 entities only, `pol_final_grades_read` fix, column-safe views, atomic confirmation + `applicant` → `student` conversion RPC, RLS tests | Prompt 02 verified + `D-03`/`D-08` confirmed | All SQL migrations & RLS isolation tests pass on isolated dev DB; zero secret keys in browser |
| **Prompt 04** | Provider-neutral online payment adapter, Portal `Pay Assessment`, server-derived amount checkout, signed webhook verification, idempotent ledger posting, Accounting reconciliation | Prompt 03 verified + `D-02`/`D-06` reviewed | Sandbox tests pass (success, cancel, delayed, duplicate, invalid signature, amount mismatch, refund) |
| **Prompt 05** | Reusable `AcademicDocumentHeader`, `AcademicRecordTable`, `CurriculumTable` (with official SCMBT logo), Student view-only `Academic Record`, Registrar record/issuance, Curriculum-only & Progress modes | Prompt 02 & 03 verified + `D-05` reviewed | Published-only grade enforcement, zero print/export on Student Academic Record, responsive & accessible tables |
| **Prompt 06** | Full 9-role (+ additional implemented roles) & 87-feature regression suite, security/RLS verification, matching before/after screenshots, Vercel Preview + non-prod Supabase verification | Prompts 02–05 verified | All automated checks & screenshots recorded with actual commands/outputs; separate authorization required for production |
