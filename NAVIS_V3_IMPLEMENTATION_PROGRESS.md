# NAVIS EIMS V3 — Implementation Progress Register

> **Source of Truth:** `PSYDN26/rdesignSYS` (`origin/main`)  
> **Architecture Directive:** `NAVIS_V3_Screen_Architecture/05-implementation-prompts.md`  
> **Reconciliation Plan:** `docs/NAVIS_V3_ARCHITECTURE_RECONCILIATION.md`  
> **Last Updated:** 2026-12-02 (Baseline synced from `origin/main` `675e42c`)

---

## Status Definitions
- `PENDING` — Not started; waiting on predecessor prompt and/or owner sign-off.
- `IN_PROGRESS` — Currently under active implementation.
- `BLOCKED` — Halted pending owner decision or external dependency.
- `IMPLEMENTED` — Code/docs written; verification checks pending.
- `VERIFIED` — All mandatory checks passed and changes committed to GitHub.

---

## Master Progress Overview

| Prompt ID | Title | Status | Branch / Commit | Blocking / Open Owner Decisions |
|---|---|---|---|---|
| **PROMPT-01** | Reconcile roles and screens (plan first) | `VERIFIED` | `main` (Prompt 01 commit; base `675e42c`) | `D-01`–`D-08` recorded for owner review before Prompt 02–05 |
| **PROMPT-02** | Build role-specific page containers | `PENDING` | — | Awaiting Prompt 01 review & approval (`D-01`, `D-07`) |
| **PROMPT-03** | Implement Supabase data and authorization | `PENDING` | — | Depends on `PROMPT-02`; requires `D-03`, `D-04`, `D-08` |
| **PROMPT-04** | Integrate online payments | `PENDING` | — | Depends on `PROMPT-03`; requires `D-02`, `D-06` |
| **PROMPT-05** | Academic record and curriculum viewers | `PENDING` | — | Depends on `PROMPT-02`, `PROMPT-03`; requires `D-05` |
| **PROMPT-06** | Verify and release | `PENDING` | — | Depends on `PROMPT-02`–`PROMPT-05`; production deployment requires separate authorization |

---

## PROMPT-01 — Reconcile roles and screens (plan first)

- **Prompt Identifier:** `PROMPT-01`
- **Implementation Status:** `VERIFIED`
- **Completed Tasks:**
  1. Synced local repository with `origin/main` (`675e42c` — `Adding for new architectural plan`).
  2. Read all 10 files in `NAVIS_V3_Screen_Architecture/` (`00-README.md`, `01-screen-matrix.md`, `01-screen-matrix.csv`, `02-portal-navigation.json`, `02-portal-navigation.md`, `03-data-security-plan.md`, `04-integrated-workflows.md`, `05-implementation-prompts.md`, `academic-record-viewer.html`, `curriculum-viewer.html`).
  3. Inspected `src/App.jsx`, `src/components/Sidebar.jsx`, `src/components/TopBar.jsx`, `src/components/SystemSettings.jsx`, `src/components/CommandSearchModal.jsx`, `src/components/CircleBottomNav.jsx`, `src/data/examMockData.js`, `navigation-config.json`, `src/navigation/*`, all 19 page components in `src/components/`, and all 11 SQL files (`database/migrations/0001`–`0010` + `database/seeds/0001_dev_seed_multicampus.sql`).
  4. Reconciled all **87 logical feature IDs** (`F01`–`F78` preserved; `F79`–`F87` V3 extensions): **0 `EXISTING`**, **22 `MOCK`**, **22 `PARTIAL`**, **43 `MISSING`**, **0 `UNVERIFIED`**.
  5. Documented the `cadet` → `student` role rename, `applicant` role addition, maritime cadet classification preservation, single-account conversion (`F85`), and portal-vs-staff separation plan in `docs/NAVIS_V3_ARCHITECTURE_RECONCILIATION.md`.
  6. Mapped all 18 V3 data/security entities against the existing **62-table** migration baseline (reuse-first; zero duplicate tables).
  7. Logged **14 confirmed conflicts (`C-01`–`C-14`)** and **8 open decisions requiring owner approval (`D-01`–`D-08`)**.
  8. Updated authoritative project architecture reference (`ARCHITECTURE.md`) and created `NAVIS_V3_IMPLEMENTATION_PROGRESS.md`.
- **Pending Tasks:**
  - Present Prompt 01 reconciliation results and open decisions (`D-01`–`D-08`) to the project owner before starting Prompt 02.
- **Modified Files:**
  - `docs/NAVIS_V3_ARCHITECTURE_RECONCILIATION.md` *(created)*
  - `NAVIS_V3_IMPLEMENTATION_PROGRESS.md` *(created)*
  - `ARCHITECTURE.md` *(updated)*
- **Database Changes:** None (strictly read-only inspection in Prompt 01; no local or remote DB modifications).
- **Test Results:**
  - `npm run lint` (`oxlint`): **PASS** — `0 warnings, 0 errors` (50 files, 104 rules).
  - `npm run build` (`vite build`): **PASS** — production bundle built cleanly (`dist/`).
  - Navigation & Permission Audit (`NavigationPermissionFilter.js` + `NavigationRegistry.js` + `navigation-config.json`): **PASS** — 8 baseline roles verified (`0` duplicates, `0` unauthorized pages, `0` missing authorized pages, root/submenu ≤ 7 items, static `Back` rejected, empty groups pruned); V3 `02-portal-navigation.json` verified (Student = 6 roots, Applicant = 6 roots, all submenus ≤ 6 children + Back).
  - SQL Baseline Validation (`database/migrations/0001`–`0010` + `database/seeds/0001_dev_seed_multicampus.sql`): **PASS** — 11 SQL files, 62 tables, 16 JSONB schema blocks valid JSON.
  - 87-Feature Matrix Coverage Check: **PASS** — 87/87 feature IDs from `01-screen-matrix.csv` reconciled in `docs/NAVIS_V3_ARCHITECTURE_RECONCILIATION.md` (`0` missing).
- **Git Commit Identifier:** `main` (Prompt 01 planning commit on top of `675e42c`; exact SHA recorded in `git log` and backfilled on Prompt 02 start).
- **Dependencies:** `NAVIS_V3_Screen_Architecture/` package (`675e42c`).
- **Decisions That Require Owner Approval:**
  - **`D-01`**: Confirm activation scope and approval authorities for the 6 proposed staff roles (`DN` Dean, `CLN` Clinic, `LIB` Library, `SA` Student Affairs, `LAB` Laboratory, `IT` System Admin) beyond the 9 baseline roles (`registrar`, `evaluator`, `accounting_officer`, `cashier`, `student`, `applicant`, `guidance`, `faculty`, `executive_vp`).
  - **`D-02`**: Select online payment gateway provider and permitted channels (needed before activating live payments in Prompt 04; provider-neutral adapter planned).
  - **`D-03`**: Confirm exact minimum payment condition required prior to Registrar enrollment confirmation and `applicant` → `student` conversion.
  - **`D-04`**: Confirm Promissory Note approval authority (`ACC`, Finance Head, or `EVP`) and Exam Permit issuance criteria (`F53`, `F54`, `F55`).
  - **`D-05`**: Confirm Official Transcript (`F81`, `F82`) release channel, fees, rejection rules, and service deadlines.
  - **`D-06`**: Confirm payment correction / refund / OR void dual-control approval policy (`F58`, `F87`).
  - **`D-07`**: Confirm Legacy Migration (`F13`) role ownership (`GDN` operational + `EVP` approval sign-off + `REG` status read-only).
  - **`D-08`**: Confirm isolated non-production Supabase / PostgreSQL development target for Prompt 03 migration execution.

---

## PROMPT-02 — Build role-specific page containers

- **Prompt Identifier:** `PROMPT-02`
- **Implementation Status:** `PENDING`
- **Completed Tasks:** None yet.
- **Pending Tasks:**
  1. Rename `cadet` → `student` across `SYSTEM_ROLES`, `STAFF_ROLES`, `NavigationRegistry.js`, `navigation-config.json`, `SystemSettings.jsx`, and `App.jsx`; add `applicant` role; preserve maritime cadet strictly as a classification.
  2. Default `ALLOW_ROLE_SWITCH` to `false` in production builds (`import.meta.env.DEV` only).
  3. Update `navigation-config.json` and `NavigationRegistry.js` to match `02-portal-navigation.json` (Student 6 roots; Applicant 6 roots; max 7 items/level including generated Back; **zero staff page keys** in portal trees).
  4. Build dedicated Student Portal (`src/components/portal/student/*`) and Applicant Portal (`src/components/portal/applicant/*`) page containers covering Dashboard, Enrollment Request, Progress, Assessment, COR, My Subjects, Schedule, Published Grades, Academic Record shell, Curriculum Progress shell, Pay Assessment shell, Statements, Payment History, Receipts, Promissory Notes, Exam Permits, Transcript Request, Request Status, School ID Status, Biodata, Requirements, Application Status, Take Exam, Exam Results, Referral Slip, Aptitude Schedule, Confirmed Subjects, Published Curricula, and Profile/Preferences.
  5. Update Evaluator (`InterimEvaluationHub.jsx`) to create subject/section recommendations and Registrar (`RegistrarEnrollmentConfirm.jsx`) to validate and confirm them (preventing Student/Applicant writes).
  6. Reconcile Legacy Migration (`F13`) role access per `D-07` and replace legacy `MainContent` placeholder with role-appropriate Dashboards.
  7. Add automated tests verifying every allowed and prohibited action, navigation limits, search filtering, and deep-link authorization across all active roles.
- **Modified Files:** None yet.
- **Database Changes:** None yet.
- **Test Results:** Not yet executed.
- **Git Commit Identifier:** Pending.
- **Dependencies:** `PROMPT-01` (`VERIFIED`) + owner confirmation to proceed (`D-01`, `D-07`).
- **Decisions That Require Owner Approval:** `D-01`, `D-07`.

---

## PROMPT-03 — Implement Supabase data and authorization

- **Prompt Identifier:** `PROMPT-03`
- **Implementation Status:** `PENDING`
- **Completed Tasks:** None yet.
- **Pending Tasks:**
  1. Inspect isolated dev Supabase / MCP in read-only mode first.
  2. Author ordered migrations (`0011+`) reusing existing 62 tables and adding only missing V3 entities (`enrollment_requests`, `subject_recommendations`, `student_curriculum_assignments`, `transcript_requests`, `official_document_issuances`, `payment_checkout_sessions`, `payment_gateway_events`, `payment_allocations`), `students.program_classification`, `student_final_grades.publication_status`, applicant-to-student profile/document linkage, and `PAYMENT_GATEWAY_SETTINGS` / `DOCUMENT_LAYOUT_CONFIG` schemas.
  3. Canonicalize permission codes between frontend and SQL seed (`C-08`); add `applicant` role seed.
  4. Fix `pol_final_grades_read` RLS (`C-07`) and create column-safe `SECURITY INVOKER` views/RPCs for portal reads.
  5. Implement atomic `navis_confirm_enrollment_and_convert_applicant` RPC (`F25`, `F85`) with session/claim refresh and anti-self-promotion checks.
  6. Test stale sessions, cross-student isolation, unpublished-grade denial, applicant conversion, prohibited portal writes, and concurrent enrollment capacity locks on isolated non-production DB only.
- **Modified Files:** None yet.
- **Database Changes:** Planned ordered migrations `0011+` (none applied yet).
- **Test Results:** Not yet executed.
- **Git Commit Identifier:** Pending.
- **Dependencies:** `PROMPT-02` (`VERIFIED`).
- **Decisions That Require Owner Approval:** `D-01`, `D-03`, `D-04`, `D-05`, `D-08`.

---

## PROMPT-04 — Integrate online payments

- **Prompt Identifier:** `PROMPT-04`
- **Implementation Status:** `PENDING`
- **Completed Tasks:** None yet.
- **Pending Tasks:**
  1. Build provider-neutral payment adapter & sandbox integration contract (zero live activation without owner approval).
  2. Wire Portal `Pay Assessment` page (no Cashier POS controls; server-derived amount & currency from issued assessment).
  3. Build authorized server checkout session creation function and provider-hosted redirect flow.
  4. Build raw-body webhook signature verification, provider reference/currency/amount/settlement validation, deduplication via `payment_gateway_events`, and atomic single-posting to `financial_transactions`, `payment_allocations`, and `official_receipts`.
  5. Build Accounting Gateway Reconciliation view (`F87`) and payment state badges (`Pending`, `Paid`, `Failed`, `Refunded`/`Reversed`).
  6. Execute sandbox test suite (success, cancel, delayed webhook, duplicate webhook, invalid signature, amount mismatch, refund/reversal).
- **Modified Files:** None yet.
- **Database Changes:** Uses `payment_checkout_sessions`, `payment_gateway_events`, `payment_allocations`, and `PAYMENT_GATEWAY_SETTINGS` schema from `PROMPT-03`.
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
  1. Build reusable `AcademicDocumentHeader` (using approved SCMBT crest/logo asset), `AcademicRecordTable`, and `CurriculumTable` components based on `academic-record-viewer.html` and `curriculum-viewer.html`.
  2. Implement Registrar Academic Record view (authorized student selection + Official Transcript Request processing & issuance).
  3. Implement Student own-record `Academic Record` view (published grades only, repeated attempts preserved, **no print or export action**, `Request Official Transcript` workflow, never labeled Official Transcript).
  4. Implement Curriculum-only mode (`Published Curricula` for Applicant & staff) and Progress mode (`Curriculum Progress` for Student's assigned curriculum using published grades only).
  5. Ensure responsive horizontal table scrolling inside bond-paper container, accessible markup, and print CSS restricted to authorized document types only.
- **Modified Files:** None yet.
- **Database Changes:** Uses `student_curriculum_assignments`, `transcript_requests`, `official_document_issuances`, and `DOCUMENT_LAYOUT_CONFIG` from `PROMPT-03`.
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
  1. Run full lint, production build, navigation, and SQL validation suites.
  2. Execute 9-role (+ any newly approved staff roles) and 87-feature verification matrix, reporting any deferred/missing pages transparently.
  3. Execute security/RLS test suite with separate synthetic users (role conversion, recommend/confirm split, payment deduplication, published-grade filtering, transcript permissions, curriculum scope, private file access).
  4. Capture matching-viewport before/after screenshots and record exact test commands and observed outputs.
  5. Push authorized changes to GitHub and verify on Vercel Preview with non-production Supabase (no production migration, live payment activation, or production deployment without separate owner authorization).
- **Modified Files:** None yet.
- **Database Changes:** None (verification only).
- **Test Results:** Not yet executed.
- **Git Commit Identifier:** Pending.
- **Dependencies:** `PROMPT-02`–`PROMPT-05` (`VERIFIED`).
- **Decisions That Require Owner Approval:** Separate authorization before production migrations, live payment activation, or production deployment.
