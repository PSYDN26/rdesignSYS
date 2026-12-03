# NAVIS EIMS V3 — Implementation Progress Register

> **Source of Truth:** `PSYDN26/rdesignSYS` (`origin/main`)  
> **Architecture Directive:** `NAVIS_V3_Screen_Architecture/05-implementation-prompts.md`  
> **Reconciliation Plan:** `docs/NAVIS_V3_ARCHITECTURE_RECONCILIATION.md`  
> **Last Updated:** 2026-12-03 (`CR-003` Faculty Grade Encoding & Registrar Submission Control implemented & verified on `feat/prompt-03a-prep`)

---

## Status Definitions
- `PENDING` — Not started; waiting on predecessor prompt and/or owner sign-off.
- `IN_PROGRESS` — Currently under active implementation.
- `BLOCKED` — Halted pending owner decision or external dependency.
- `IMPLEMENTED` — Code/docs written; verification checks pending.
- `VERIFIED` — All mandatory checks passed and changes committed to GitHub.

---

## Master Progress Overview

| Prompt / Change ID | Title | Status | Branch / Commit | Blocking / Open Owner Decisions |
|---|---|---|---|---|
| **PROMPT-01** | Reconcile roles and screens (plan first) | `VERIFIED` | `main` (`38b3b04`) | `D-01`, `D-07` **APPROVED**; `D-02`–`D-06`, `D-08` open |
| **PROMPT-02** | Build role-specific page containers | `VERIFIED` | `main` (`4c89031`) | Independent ChatGPT review pending (per PR #1 `TASK_QUEUE.json`) |
| **CR-002** | Shared workspace horizontal edge spacing & dedicated Accounting Officer Assessment route | `VERIFIED` *(Frontend/UI)* | `feat/prompt-03a-prep` (`850362a`) | Live Supabase persistence follows `PROMPT-03C` (`D-08`) |
| **CR-001** | Facilities & Rooms, Registered Faculty, Full-Page Section Scheduling, Dynamic Other Charges & Targeted Charges | `VERIFIED` *(Frontend + Ordered Migrations `0012`–`0013`)* | `feat/prompt-03a-prep` (`850362a`) | Live Supabase persistence & RLS tests follow `PROMPT-03B/03C` (`D-08`) |
| **CLIENT-CONFIRM** | Client Workflow Confirmation Mode — Batches 1–5 (65 routed pages, 86/87 synthetic UI + 1 deferred live gateway contract) | `VERIFIED` *(Synthetic Client Review UI — Not Live Production)* | `feat/prompt-03a-prep` (`cd91bf4`) | All unapproved policies (`D-02`–`D-06`) remain illustrative/inactive; 6 deferred staff roles labeled Design-Review Preview (`D-01`); live DB blocked on `D-08` |
| **CR-003** | Faculty Grade Encoding & Registrar Submission Control (individual/bulk deadlines, auto-lock, late submission authorization, strict role separation) | `VERIFIED` *(Frontend/UI + Local Additive Migration `0017`)* | `feat/prompt-03a-prep` | Live Supabase persistence & PostgreSQL trigger/RLS execution follow `PROMPT-03B/03C` (`D-08`) |
| **PROMPT-03** | Implement Supabase data and authorization (`03A` local prep complete; `03B/03C` blocked on `D-08`) | `BLOCKED` *(03A Local Complete; 03C Remote Blocked)* | `feat/prompt-03a-prep` | **`D-08` BLOCKED** (Supabase MCP not connected in Antigravity; target unverified & remote writes unauthorized); `D-03`–`D-06` inactive/fail-closed pending owner approval |
| **PROMPT-04** | Integrate online payments | `PENDING` | — | Depends on `PROMPT-03`; requires `D-02`, `D-06` |
| **PROMPT-05** | Academic record and curriculum viewers | `PENDING` | — | Depends on `PROMPT-02`, `PROMPT-03`; requires `D-05` |
| **PROMPT-06** | Verify and release | `PENDING` | — | Depends on `PROMPT-02`–`PROMPT-05`; production deployment requires separate authorization |

---

## PROMPT-01 — Reconcile roles and screens (plan first)

- **Prompt Identifier:** `PROMPT-01`
- **Implementation Status:** `VERIFIED`
- **Completed Tasks:**
  1. Synced local repository with `origin/main` (`675e42c`) and read all 10 files in `NAVIS_V3_Screen_Architecture/`.
  2. Reconciled all **87 logical feature IDs** (`F01`–`F78` preserved; `F79`–`F87` V3 extensions) against `src/` and `database/`.
  3. Mapped all 18 V3 data/security entities against the existing **62-table** migration baseline (`database/migrations/0001`–`0010` + dev seed).
  4. Documented **14 confirmed conflicts (`C-01`–`C-14`)** and **8 owner decisions (`D-01`–`D-08`)** in `docs/NAVIS_V3_ARCHITECTURE_RECONCILIATION.md`.
  5. Updated `ARCHITECTURE.md` and created `NAVIS_V3_IMPLEMENTATION_PROGRESS.md`.
- **Pending Tasks:** None.
- **Modified Files:**
  - `docs/NAVIS_V3_ARCHITECTURE_RECONCILIATION.md`
  - `NAVIS_V3_IMPLEMENTATION_PROGRESS.md`
  - `ARCHITECTURE.md`
- **Database Changes:** None.
- **Test Results:** `oxlint` (`0 warnings, 0 errors`), `vite build` (`PASS`), 8-role baseline nav check (`PASS`), 11 SQL files / 62 tables (`PASS`), 87/87 feature matrix check (`PASS`).
- **Git Commit Identifier:** `38b3b04` (`docs(v3): complete Prompt 01 architecture reconciliation and progress register`).
- **Dependencies:** `NAVIS_V3_Screen_Architecture/` (`675e42c`).
- **Decisions That Require Owner Approval:** `D-01` and `D-07` **APPROVED**; `D-02`–`D-06` and `D-08` remain **OPEN / PENDING**.

---

## PROMPT-02 — Build role-specific page containers

- **Prompt Identifier:** `PROMPT-02`
- **Implementation Status:** `VERIFIED` *(Independent ChatGPT review pending per `.rskye/TASK_QUEUE.json`)*
- **Completed Tasks:**
  1. Recorded Owner Decisions **`D-01`** (9 approved baseline roles; 6 proposed staff roles deferred) and **`D-07`** (Legacy Migration: Guidance operate, Executive VP approve, Registrar view status only) in `docs/NAVIS_V3_ARCHITECTURE_RECONCILIATION.md` and `NAVIS_V3_IMPLEMENTATION_PROGRESS.md`.
  2. Renamed general RBAC role `cadet` → `student` across `src/data/examMockData.js`, `src/navigation/NavigationRegistry.js`, `navigation-config.json`, `src/components/SystemSettings.jsx`, and `src/App.jsx`; added `applicant` role; preserved **Maritime Cadet** strictly as an institutional classification (`studentTrackClassification: 'Maritime Cadet'`, badge in Student Dashboard/views).
  3. Built dedicated, isolated **Student Portal** (`src/components/portal/StudentPortalViews.jsx` — 20 routes) and **Applicant Portal** (`src/components/portal/ApplicantPortalViews.jsx` — 16 routes) containers with shared presentational blocks (`src/components/portal/PortalSharedComponents.jsx`, `src/components/portal/portal.css`) adhering to the SCMBT 4-point grid and clearly labeling synthetic/simulated features.
  4. Removed all staff operational page keys (`enrollment.clearance`, `enrollment.evaluation`, `registrar.enrollment_confirm`, `accounting.tuition`, `cashier.pos`, `system.settings`) from Student and Applicant navigation trees, permissions, TopBar settings gear, and Command Search results.
  5. Updated `navigation-config.json` (`schema_version: 2`) to match `NAVIS_V3_Screen_Architecture/02-portal-navigation.json` 1:1 (Student: 6 root items; Applicant: 6 root items; all submenus ≤ 6 actionable items + generated Back = max 7).
  6. Disabled production mock role switching via `isDemoRoleSwitchAllowed(...)` in `src/services/portalDomainService.js`, `src/App.jsx`, `src/components/CommandSearchModal.jsx`, and `src/components/SystemSettings.jsx` (verified in built production bundle: `0` role switcher controls rendered).
  7. Separated Evaluator subject/section recommendations from Registrar validation & confirmation via shared `subjectRecommendations` store (`src/data/examMockData.js`), `portalDomainService.js` guards, `src/components/InterimEvaluationHub.jsx`, and the new **Evaluator Subject Recommendations Queue** in `src/components/RegistrarEnrollmentConfirm.jsx`.
  8. Applied Owner Decision **`D-07`** in `src/navigation/NavigationRegistry.js`, `navigation-config.json`, `src/services/portalDomainService.js`, and `src/components/GuidanceLegacyMigration.jsx` (`guidance` = operate, `executive_vp` = approve, `registrar` = view status only).
  9. Added repeatable frontend verification suite `tests/prompt02.verification.mjs` covering all 9 baseline roles, portal isolation, subject modification prohibition, D-07 permissions, production role-switch restriction, command search filtering, and published-only grade projection.
- **Pending Tasks:** None for Prompt 02. (Database persistence, Supabase RLS, server-side exam scoring, payment webhooks, and full Registrar academic/curriculum viewers proceed in Prompts 03–05.)
- **Modified Files:**
  - `navigation-config.json` *(updated — 9 roles, Student & Applicant V3 trees, D-07 Legacy Migration)*
  - `src/navigation/NavigationRegistry.js` *(updated — 36 dedicated portal pages, 9-role permission matrix, audience metadata)*
  - `src/data/examMockData.js` *(updated — `cadet` → `student`, `applicant` role, Maritime Cadet classification, Evaluator recommendation store, portal self-service synthetic stores)*
  - `src/services/portalDomainService.js` *(created — frontend authorization guards, Evaluator/Registrar split, D-07 mode helper, production role-switch lock, published-only student projection)*
  - `src/components/portal/portal.css` *(created — SCMBT 4-point grid portal & bond-paper viewer styles)*
  - `src/components/portal/PortalSharedComponents.jsx` *(created — shared presentational portal components)*
  - `src/components/portal/StudentPortalViews.jsx` *(created — dedicated 20-route Student Portal container)*
  - `src/components/portal/ApplicantPortalViews.jsx` *(created — dedicated 16-route Applicant Portal container)*
  - `src/components/InterimEvaluationHub.jsx` *(updated — Evaluator recommendation submission & load guard)*
  - `src/components/RegistrarEnrollmentConfirm.jsx` *(updated — Evaluator Subject Recommendations Queue for Registrar validation & confirmation)*
  - `src/components/GuidanceLegacyMigration.jsx` *(updated — D-07 role mode gating for Guidance/EVP/Registrar)*
  - `src/App.jsx` *(updated — audience-based portal routing, production role-switch lock, role propagation)*
  - `src/components/TopBar.jsx` *(updated — `showSettingsButton` authorization guard, classification tooltip)*
  - `src/components/CommandSearchModal.jsx` *(updated — production role-switch lock)*
  - `src/components/SystemSettings.jsx` *(updated — 9 baseline roles, 6 deferred roles note, production role-switch lock)*
  - `tests/prompt02.verification.mjs` *(created — automated 10-suite frontend verification test)*
  - `docs/NAVIS_V3_ARCHITECTURE_RECONCILIATION.md` *(updated — recorded D-01 & D-07 approvals)*
  - `NAVIS_V3_IMPLEMENTATION_PROGRESS.md` *(updated — Prompt 02 verification record)*
- **Resolved Conflicts (Frontend Layer):**
  - `C-01` (Frontend): `cadet` renamed to `student`, `applicant` added, Maritime Cadet preserved as classification *(DB seed update remains for Prompt 03)*.
  - `C-02`: All 5 staff operational pages removed from portal navigation & permissions.
  - `C-03`: Production mock role switching disabled (`isDemoRoleSwitchAllowed` statically `false` in `vite build`).
  - `C-04` (Frontend): Applicant Portal now has dedicated `Take Exam`, `Results`, `Referral Slip`, `Aptitude Schedule` pages *(server-side scoring & client answer-key removal remain for Prompt 03)*.
  - `C-05` (Frontend): Evaluator submits recommendations; Registrar validates & confirms in Confirmation queue *(relational `subject_recommendations` table & atomic RPC remain for Prompt 03)*.
  - `C-11`: Legacy Migration D-07 access implemented for Guidance (operate), EVP (approve), and Registrar (status read-only).
- **Remaining Conflicts (Scheduled for Prompts 03–05):**
  - `C-04` (Backend): Remove client-bundled `EXAM_ANSWER_KEYS` (`examMockData.js:332`) & unguarded `handleQuickFill` (`ApplicantExamRunner.jsx:419,426`) and grade server-side (Prompt 03).
  - `C-05` / `C-06` (Backend): Add `subject_recommendations` table and atomic `navis_confirm_enrollment_and_convert_applicant` RPC (Prompt 03).
  - `C-07` (Critical DB): Fix `pol_final_grades_read` RLS in `0009` + harden `navis_current_user_id()` (`auth.uid()`, `search_path`) & `navis_has_permission()` (`search_path`) + full deny-by-default RLS & grants (Prompt 03).
  - `C-08`: Reconcile frontend vs. SQL seed permission codes (Prompt 03).
  - `C-09` / `C-10` / `C-13`: Add `students.program_classification`, applicant-to-student biodata linkage, and `student_curriculum_assignments` table (Prompt 03).
  - `C-12`: Replace staff `portal.dashboard` (`MainContent.jsx`) placeholder with Executive/Staff Institutional Dashboard (Prompt 03/05).
- **Database Changes:** None (strictly frontend & verification in Prompt 02; existing 11 SQL files / 62 tables verified untouched).
- **Test Results *(Frontend Authorization & Build Verification — Does NOT verify Supabase RLS)*:**
  - `npm run lint` (`oxlint`): **PASS** — `0 warnings and 0 errors` across 55 files (104 rules).
  - `npm run build` (`vite build`): **PASS** — production bundle built cleanly (`dist/`).
  - `node tests/prompt02.verification.mjs`: **PASS** — **10/10 frontend test suites passed (0 failures)**.
  - Headless Chromium E2E Check (Production `vite preview` + Dev `vite`): **PASS** — Production build rendered `0` role-switcher controls; Student & Applicant portals rendered `0` Settings gears; Student `Academic Record` rendered `0` Print/Export buttons and `0` unpublished `NAV 102` rows; D-07 `Guidance`, `Executive VP`, and `Registrar` verified.
  - Existing SQL Baseline Check: **PASS** — 11 SQL files, 62 tables, 16 valid JSONB schema blocks untouched.
- **Git Commit Identifier:** `4c89031` (`feat(v3): implement Prompt 02 9-role portal containers, Student/Applicant isolation, Evaluator-Registrar split, D-07 migration guards, and frontend tests`).
- **Dependencies:** `PROMPT-01` (`38b3b04`, `VERIFIED`) + Owner Approvals `D-01` & `D-07`.
- **Decisions That Require Owner Approval Before Prompt 03:** `D-03`, `D-04`, `D-05`, `D-06`, `D-08` (and `D-02` for Prompt 04).

---

## CR-002 — Workspace Edge Spacing & Dedicated Accounting Officer Assessment Route

- **Change Identifier:** `CR-002`
- **Implementation Status:** `VERIFIED` *(Frontend UI, Role Separation & Chromium Inset Checks; live persistence follows `PROMPT-03C`)*
- **Completed Tasks:**
  1. Applied shared workspace horizontal/vertical edge spacing (`padding: 16px 16px 48px` desktop, `12px 12px 96px` mobile `<= 768px`) on `.prod-fullwidth-workspace` in `src/index.css` and stripped duplicate/zero horizontal padding across all 18 child page CSS wrappers.
  2. Verified matching-viewport Chromium measurements (`1440×900` expanded & collapsed sidebar, `1024×768` tablet, `390×844` mobile): Accounting Officer > Assessment changed from `0px` left / `9px` right (touching sidebar) to **`16px` left / `16px` right** desktop and **`12px` left / `12px` right** mobile with `0` horizontal overflow and `0` runtime errors.
  3. Created dedicated financial-only `src/components/AccountingAssessmentWorkspace.jsx` (`accounting.assessment` / `accounting-assessment`) consuming read-only Registrar-confirmed subject summaries, dynamic other charges, and assigned targeted charges — removing `enrollment.evaluation` (`InterimEvaluationHub.jsx`) from `accounting_officer` and `cashier`.
- **Modified / Created Files:** `src/index.css`, 18 component CSS wrappers, `src/components/AccountingAssessmentWorkspace.jsx`, `src/components/CR001CR002Workspaces.css`, `src/navigation/NavigationRegistry.js`, `navigation-config.json`, `src/App.jsx`.

---

## CR-001 — Facilities/Rooms, Registered Faculty, Full-Page Section Scheduling, Dynamic Charges & Targeted Charges

- **Change Identifier:** `CR-001`
- **Implementation Status:** `VERIFIED` *(Frontend + Shared Domain Service + Ordered SQL Migrations `0012`–`0013`; live DB persistence & RLS tests follow `PROMPT-03B/03C`)*
- **Completed Tasks:**
  1. Built `src/services/cr001DomainService.js` implementing Campus → Facility → Bookable Room master data (referencing & deactivation warnings, hard deletion block on referenced rooms), registered active faculty filtering (no free-text instructors), normalized multi-row `Mon`–`Sun` weekday + Start/End time schedule validation with room/instructor/section conflict checks (adjacent intervals allowed) + room capacity checks, dynamic Charge Catalog & repeatable other-charge rows with immutable issued assessment snapshots, and Targeted Charges with empty-filter zero-selection safety, deduplication, preview, idempotency, student-scoped visibility, and auditable reversals.
  2. Created `src/components/InstitutionFacilitiesSetup.jsx` (`institution.facilities` under `registrar`, 7 root items ≤ 7).
  3. Upgraded `src/components/RegistrarSectionSetup.jsx` to a full-page Create/Edit Section form with `Mon`–`Sun` pills, separate Start/End time inputs, Campus-filtered Room dropdown, Registered Faculty dropdown, repeatable schedule rows, and conflict/capacity feedback.
  4. Upgraded `src/components/AccountingTuitionSetup.jsx` to replace hardcoded other-charge fields with a dynamic repeatable charge list + Charge Catalog Manager.
  5. Created `src/components/AccountingTargetedCharges.jsx` (`accounting.targeted_charges` under `accounting_officer`, 5 root items ≤ 7) and wired assigned-only targeted charge visibility into `src/components/portal/PortalSharedComponents.jsx` and `src/components/CashierRegisterPOS.jsx`.
  6. Coordinated CR-001 relational tables (`facilities`, `facility_rooms`, `section_schedules` FKs & conflict trigger, `charge_catalog_items`, `tuition_other_charge_rules`, `targeted_charge_batches`, `targeted_charge_recipients`) into ordered migrations `0012`–`0013` and RLS policies in `0016`.

---

## PROMPT-03 — Implement Supabase data and authorization

- **Prompt Identifier:** `PROMPT-03` (`03A` Local Prep Complete / `03B` Local Stack / `03C` Remote Authorized Migration)
- **Implementation Status:** `BLOCKED` *(Phase `03A` safe local deliverables implemented & verified; Phase `03B`/`03C` blocked pending `D-08` Supabase MCP connection & owner authorization)*
- **Completed Tasks (Phase 03A Local Deliverables):**
  1. Synced `origin/docs/rskye-pipeline-prompt03` (`b663619`) and read all `.rskye/` governance files including `PROMPT-03.md` Sections 01–23 + Appendix A (`CR-001`) + `CR-002`; kept PR #1 and PR #2 open & unmerged.
  2. Authored ordered additive PostgreSQL migrations **`0011`–`0016`** in `database/migrations/` without altering `0001`–`0010`: identity/classification/permissions sync (`0011`), facilities/schedules/enrollment/curriculum/published grades (`0012`), charge catalog/targeted charges/transcripts/dual-control financial corrections (`0013`), provider-neutral payment checkout/webhooks (`0014`), fail-closed policy schemas with zero active unapproved values (`0015`), and hardened `SECURITY DEFINER` helpers (`SET search_path = public, pg_temp`, JWT-first `navis_current_user_id()`), `pol_final_grades_read` published-only fix, deny-by-default RLS, `security_invoker = true` views, and atomic RPCs (`0016`).
  3. Removed client-exposed `EXAM_ANSWER_KEYS` export from `src/data/examMockData.js` and isolated dev sandbox scoring/quick-fill behind bare `import.meta.env.DEV` in `src/components/ApplicantExamRunner.jsx`; verified `dist/assets/*.js` contains `0` answer keys, `0` dev quick-fill controls, and `0` service-role keys.
  4. Added `.env.example` (public variable names only) and fail-closed `src/services/supabaseClient.js` scaffold.
  5. Added repeatable automated verification suite `tests/prompt03a_cr001_cr002.verification.mjs` and published `.rskye/reports/implementation/PROMPT-03A-CR001-CR002-REPORT.md`.
- **Pending Tasks:**
  1. **Unblock `D-08` Read-Only MCP Inspection:** Owner connects Supabase plugin/MCP in Antigravity so project name, project ref ID, environment classification, and remote migration history can be verified read-only.
  2. **Phase 03B (Disposable Local PostgreSQL / Supabase Stack):** Execute fresh install + upgrade migrations (`0001`–`0016`) and live authenticated multi-user RLS integration tests.
  3. **Phase 03C (Remote Non-Production Target — ONLY after explicit owner authorization):** Apply reviewed migrations `0011`–`0016`, wire live Supabase queries replacing synthetic stores, and run Supabase security/performance advisors.
- **Database Changes:** Authored local ordered SQL migrations `0011`–`0016` (16 migration files total; `0001`–`0010` untouched). **Zero remote migrations executed.**
- **Test Results *(Frontend, Build, Static SQL & Chromium Verification — Live Supabase RLS NOT YET EXECUTED)*:**
  - `npm run lint` (`oxlint`): **PASS** (`0 warnings, 0 errors`, 60 files).
  - `npm run build` (`vite build`): **PASS** + zero answer-key / service-role leaks in `dist/assets/*.js`.
  - `node tests/prompt02.verification.mjs`: **PASS** (`10/10`).
  - `node tests/prompt03a_cr001_cr002.verification.mjs`: **PASS** (`9/9`).
  - Playwright Chromium (`1440×900` expanded & collapsed, `1024×768`, `390×844`): **PASS** (`0` page errors; `16px` desktop / `12px` mobile equal insets).
  - Live Supabase MCP inspection & DB RLS execution: **BLOCKED / NOT EXECUTED (`D-08`)**.
- **Git Commit Identifier:** `feat/prompt-03a-prep` (verified local checkpoint on top of `1d8b05d` / `main` `4c89031`; PR #1 & PR #2 remain unmerged).
- **Decisions That Require Owner Approval:** `D-08` (connect Supabase MCP + verify target + explicit remote migration authorization), `D-03`, `D-04`, `D-05`, `D-06` (policy activation values remain inactive/fail-closed), `D-02` (deferred to Prompt 04).

---

## CR-003 — Faculty Grade Encoding & Registrar Submission Control

- **Change Request Identifier:** `CR-003`
- **Implementation Status:** `VERIFIED` *(Frontend/UI, Role/Navigation Guards & Local Additive Migration `0017` — Live Supabase Execution Pending `D-08`)*
- **Completed Tasks:**
  1. Separated grade authority in `src/navigation/NavigationRegistry.js`, `navigation-config.json`, `src/App.jsx`, and `src/components/MainContent.jsx`:
     - Removed `screen:faculty_grading:view` and `faculty.grading` from `registrar`; added dedicated `registrar.grade_submission_control` (`registrar-grade-submission-control`) under `Registrar > Grading > Submission Control` with `screen:grade_submission_control:view` and `operate:grade_submission_control`.
     - Granted `operate:grade_encoding` and `submit:grades` exclusively to `faculty`.
  2. Implemented CR-003 grade submission window state machine & role-guarded domain services in `src/services/clientWorkflowStore.js`:
     - `evaluateSubmissionWindowState(...)` enforces automatic locking once `baseDeadline` or `extendedDeadline` passes (`AUTO_LOCKED_DEADLINE` / `AUTO_LOCKED_EXPIRED`), manual Registrar lock (`LOCKED_MANUAL`), post-submission lock (`LOCKED_SUBMITTED`), and authorized late windows (`OPEN_LATE_AUTHORIZED`).
     - Faculty-only `guardedUpdateGradebookScore`, `guardedImportBatchGradeCsv`, `guardedUpdateConditionalGrade`, `guardedSubmitSectionGrades`, and `guardedPublishGradebookEntries` reject non-faculty roles (`FORBIDDEN_ROLE_ACTION`) and locked/expired windows (`SUBMISSION_WINDOW_LOCKED`).
     - Registrar-only `guardedSetSubmissionDeadline`, `guardedLockSubmissionWindow`, `guardedUnlockSubmissionWindow`, `guardedAuthorizeLateSubmission` (strictly requiring written reason ≥ 5 chars + valid future extended deadline), and atomic `guardedBulkSubmissionWindowControl` reject Faculty attempts (`FORBIDDEN_ROLE_ACTION`) and preserve all student grades, revision history, and immutable audit logs.
  3. Upgraded `src/components/FacultyGradingWorkspace.jsx` with live submission window status banners, per-period lock badges, disabled encoding/import/conditional/submit controls when locked, explicit `Submit Period Grades` flow, read-only Registrar deadlines in Tab 2, and preserved grade revision + window audit logs.
  4. Built dedicated `src/components/RegistrarGradeSubmissionControl.jsx` with KPI summary strip, bulk multi-window control workbench, individual deadline/lock/unlock/late-submission authorization forms, strictly read-only section grade summary (zero grade edit controls), and immutable submission control audit trail.
  5. Authored local additive PostgreSQL migration `database/migrations/0017_v3_cr003_grade_submission_windows.sql` (local only — zero remote execution) and updated `NAVIS_V3_Screen_Architecture/01-screen-matrix.md`, `NAVIS_V3_Screen_Architecture/04-integrated-workflows.md`, and `docs/CLIENT_WORKFLOW_CONFIRMATION_CHECKLIST.md`.
- **Modified / Added Files:**
  - `src/navigation/NavigationRegistry.js`
  - `navigation-config.json`
  - `src/App.jsx`
  - `src/components/MainContent.jsx`
  - `src/services/clientWorkflowStore.js`
  - `src/components/FacultyGradingWorkspace.jsx`
  - `src/components/RegistrarGradeSubmissionControl.jsx` *(created)*
  - `database/migrations/0017_v3_cr003_grade_submission_windows.sql` *(created — local only)*
  - `tests/cr003.verification.mjs` *(created)*
  - `tests/prompt03a_cr001_cr002.verification.mjs` *(updated for additive migration 0017)*
  - `NAVIS_V3_Screen_Architecture/01-screen-matrix.md`
  - `NAVIS_V3_Screen_Architecture/04-integrated-workflows.md`
  - `docs/CLIENT_WORKFLOW_CONFIRMATION_CHECKLIST.md`
  - `.rskye/reports/implementation/CR-003-GRADING-SUBMISSION-CONTROL-REPORT.md` *(created)*
- **Database Changes:** Authored local additive migration `0017_v3_cr003_grade_submission_windows.sql` (17 ordered SQL files total; `0001`–`0016` untouched). **Zero remote migrations executed.**
- **Test Results *(Frontend, Build, Static SQL & Chromium E2E — Live Supabase RLS Pending `D-08`)*:**
  - `npm run lint` (`oxlint`): **PASS** (`0 warnings, 0 errors`, 72 files).
  - `npm run build` (`vite build`): **PASS** (`dist/` built cleanly; zero answer-key / service-role leaks).
  - `node tests/prompt02.verification.mjs`: **PASS** (`10/10`).
  - `node tests/prompt03a_cr001_cr002.verification.mjs`: **PASS** (`9/9`).
  - `node tests/cr003.verification.mjs`: **PASS** (`6/6`).
  - Playwright Chromium E2E (`1440×900`): **PASS** — Verified Registrar `Submission Control` (`0` grade edit inputs, late auth validation error without reason, live late auth unlock, blocked `?page=faculty-grading`), Faculty `Grading Desk` (auto-locked Prelim disabled inputs, open Midterm edit + submit → `Submitted & Locked`), `16px` workspace padding, and `0` page errors.
- **Git Commit Identifier:** `feat/prompt-03a-prep` (not merged to `main`).
- **Dependencies:** Preserves all `PROMPT-02`, `CR-001`, `CR-002`, `PROMPT-03A`, and Client Workflow Confirmation Mode features.

---

## PROMPT-04 — Integrate online payments

- **Prompt Identifier:** `PROMPT-04`
- **Implementation Status:** `PENDING`
- **Completed Tasks:** None yet.
- **Pending Tasks:**
  1. Build provider-neutral payment adapter & sandbox integration contract (zero live activation without owner approval).
  2. Wire server-derived checkout creation, provider-hosted redirect, raw-body webhook signature verification, event deduplication, atomic ledger posting/allocation/receipt issuance, and Accounting reconciliation (`F86`, `F87`).
  3. Run sandbox test suite (success, cancel, delayed webhook, duplicate webhook, invalid signature, amount mismatch, refund/reversal).
- **Modified Files:** None yet.
- **Database Changes:** Uses Prompt 03 payment gateway tables.
- **Test Results:** Not yet executed.
- **Git Commit Identifier:** Pending.
- **Dependencies:** `PROMPT-03` (`VERIFIED`).
- **Decisions That Require Owner Approval:** `D-02`, `D-06`.

---

## PROMPT-05 — Academic record and curriculum viewers

- **Prompt Identifier:** `PROMPT-05`
- **Implementation Status:** `PENDING`
- **Completed Tasks:** None yet.
- **Pending Tasks:**
  1. Extract standalone reusable `AcademicDocumentHeader`, `AcademicRecordTable`, and `CurriculumTable` components backed by authorized Supabase APIs.
  2. Build Registrar Academic Record selector + Official Transcript Request processing & issuance (`F80`–`F82`).
  3. Finalize Student view-only `Academic Record`, Curriculum-only mode, and assigned Curriculum Progress mode (`F83`, `F84`).
- **Modified Files:** None yet.
- **Database Changes:** Uses Prompt 03 transcript & curriculum assignment tables.
- **Test Results:** Not yet executed.
- **Git Commit Identifier:** Pending.
- **Dependencies:** `PROMPT-02` (`VERIFIED`), `PROMPT-03` (`VERIFIED`).
- **Decisions That Require Owner Approval:** `D-05`.

---

## PROMPT-06 — Verify and release

- **Prompt Identifier:** `PROMPT-06`
- **Implementation Status:** `PENDING`
- **Completed Tasks:** None yet.
- **Pending Tasks:**
  1. Full 9-role (+ any newly approved roles) and 87-feature end-to-end verification, database RLS suite, matching-viewport before/after screenshots, and Vercel Preview + non-production Supabase verification.
- **Modified Files:** None yet.
- **Database Changes:** None.
- **Test Results:** Not yet executed.
- **Git Commit Identifier:** Pending.
- **Dependencies:** `PROMPT-02`–`PROMPT-05` (`VERIFIED`).
- **Decisions That Require Owner Approval:** Separate authorization before production migrations, live payment activation, or production deployment.
