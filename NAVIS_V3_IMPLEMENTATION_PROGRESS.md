# NAVIS EIMS V3 — Implementation Progress Register

> **Source of Truth:** `PSYDN26/rdesignSYS` (`origin/main`)  
> **Architecture Directive:** `NAVIS_V3_Screen_Architecture/05-implementation-prompts.md`  
> **Reconciliation Plan:** `docs/NAVIS_V3_ARCHITECTURE_RECONCILIATION.md`  
> **Last Updated:** 2026-12-02 (Prompt 02 verified on top of `38b3b04`)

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
| **PROMPT-01** | Reconcile roles and screens (plan first) | `VERIFIED` | `main` (`38b3b04`) | `D-01`, `D-07` **APPROVED**; `D-02`–`D-06`, `D-08` pending |
| **PROMPT-02** | Build role-specific page containers | `VERIFIED` | `main` (Prompt 02 commit on top of `38b3b04`) | None (`D-01`, `D-07` applied; pending items parameterized/simulated) |
| **PROMPT-03** | Implement Supabase data and authorization | `PENDING` | — | Requires owner confirmation on `D-03`, `D-04`, `D-05`, `D-06`, `D-08` |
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
- **Decisions That Require Owner Approval:** `D-01` and `D-07` **APPROVED**; `D-02`–`D-06` and `D-08` remain **PENDING**.

---

## PROMPT-02 — Build role-specific page containers

- **Prompt Identifier:** `PROMPT-02`
- **Implementation Status:** `VERIFIED`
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
  - `C-04` (Backend): Remove client-bundled `EXAM_ANSWER_KEYS` and grade server-side (Prompt 03).
  - `C-05` / `C-06` (Backend): Add `subject_recommendations` table and atomic `navis_confirm_enrollment_and_convert_applicant` RPC (Prompt 03).
  - `C-07` (Critical DB): Fix `pol_final_grades_read` RLS in `0009` to require `publication_status = 'published'` (Prompt 03).
  - `C-08`: Reconcile frontend vs. SQL seed permission codes (Prompt 03).
  - `C-09` / `C-10` / `C-13`: Add `students.program_classification`, applicant-to-student biodata linkage, and `student_curriculum_assignments` table (Prompt 03).
  - `C-12`: Replace staff `portal.dashboard` (`MainContent.jsx`) placeholder with Executive/Staff Institutional Dashboard (Prompt 03/05).
- **Database Changes:** None (strictly frontend & verification in Prompt 02; existing 11 SQL files / 62 tables verified untouched).
- **Test Results *(Frontend Authorization & Build Verification — Does NOT verify Supabase RLS)*:**
  - `npm run lint` (`oxlint`): **PASS** — `0 warnings and 0 errors` across 55 files (104 rules).
  - `npm run build` (`vite build`): **PASS** — production bundle built cleanly (`dist/`).
  - `node tests/prompt02.verification.mjs`: **PASS** — **10/10 frontend test suites passed (0 failures)**:
    1. D-01 9 baseline roles active (no general `cadet` RBAC role; Maritime Cadet preserved as classification).
    2. All 9 roles pass navigation schema validation, ≤7 items/level including Back, 0 duplicates, 0 unauthorized, 0 missing authorized pages.
    3. Student & Applicant trees match `NAVIS_V3_Screen_Architecture/02-portal-navigation.json` 1:1.
    4. Static `Back` rejection & empty-group pruning verified.
    5. Student & Applicant isolation verified (0 staff page keys; cross-portal access denied).
    6. Subject modification prohibition verified (`student`/`applicant` = `none`, `evaluator` = `recommend` only, `registrar` = `confirm`).
    7. D-07 Legacy Migration permissions verified (`guidance` = `operate`, `executive_vp` = `approve`, `registrar` = `status_readonly`, portal = `denied`).
    8. Production role-switch restriction verified (`isDemoRoleSwitchAllowed({ DEV: false, PROD: true }) === false`).
    9. Command Search permission filtering verified (0 staff pages leaked on staff queries).
    10. Published-only grade projection verified (unpublished draft `NAV 102` excluded).
  - Headless Chromium E2E Check (Production `vite preview` + Dev `vite`): **PASS** — Production build rendered `0` role-switcher controls; Student & Applicant portals rendered `0` Settings gears; Student `Academic Record` rendered `0` Print/Export buttons and `0` unpublished draft `NAV 102` rows; D-07 `Guidance` (Upload CSV visible), `Executive VP` (Approval Mode), and `Registrar` (View-Only Mode) verified visually.
  - Existing SQL Baseline Check: **PASS** — 11 SQL files, 62 tables, 16 valid JSONB schema blocks untouched.
- **Git Commit Identifier:** `main` (Prompt 02 commit on top of `38b3b04`; exact SHA recorded in `git log` and backfilled on Prompt 03 start).
- **Dependencies:** `PROMPT-01` (`38b3b04`, `VERIFIED`) + Owner Approvals `D-01` & `D-07`.
- **Decisions That Require Owner Approval Before Prompt 03:** `D-03`, `D-04`, `D-05`, `D-06`, `D-08` (and `D-02` for Prompt 04).

---

## PROMPT-03 — Implement Supabase data and authorization

- **Prompt Identifier:** `PROMPT-03`
- **Implementation Status:** `PENDING`
- **Completed Tasks:** None yet.
- **Pending Tasks:**
  1. Inspect isolated non-production Supabase project / local PostgreSQL target in read-only mode first (`D-08`).
  2. Author ordered migrations (`0011+`) reusing existing 62 tables and adding missing V3 entities only (`enrollment_requests`, `subject_recommendations`, `student_curriculum_assignments`, `transcript_requests`, `official_document_issuances`, `payment_checkout_sessions`, `payment_gateway_events`, `payment_allocations`), `students.program_classification`, `student_final_grades.publication_status`, applicant-to-student linkage, and `PAYMENT_GATEWAY_SETTINGS` / `DOCUMENT_LAYOUT_CONFIG` schemas.
  3. Canonicalize SQL seed permission codes (`C-08`) and seed `applicant` role.
  4. Fix `pol_final_grades_read` RLS (`C-07`) and create column-safe `SECURITY INVOKER` views/RPCs.
  5. Implement atomic `navis_confirm_enrollment_and_convert_applicant` RPC (`F25`, `F85`) with session/claim refresh and anti-self-promotion checks.
  6. Execute true database-level RLS security tests (stale sessions, cross-student isolation, unpublished-grade denial, applicant conversion, prohibited portal writes, concurrent section capacity) against the isolated dev DB.
- **Modified Files:** None yet.
- **Database Changes:** Planned ordered migrations `0011+` (none applied yet).
- **Test Results:** Not yet executed.
- **Git Commit Identifier:** Pending.
- **Dependencies:** `PROMPT-02` (`VERIFIED`).
- **Decisions That Require Owner Approval:** `D-03`, `D-04`, `D-05`, `D-06`, `D-08`.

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
