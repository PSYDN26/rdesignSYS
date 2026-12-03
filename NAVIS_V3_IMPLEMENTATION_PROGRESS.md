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
| **PROMPT-01** | Reconcile roles and screens (plan first) | `VERIFIED` | `main` (`38b3b04`) | `D-01`, `D-07` **APPROVED**; `D-02`–`D-06`, `D-08` open |
| **PROMPT-02** | Build role-specific page containers | `VERIFIED` | `main` (`4c89031`) | Independent ChatGPT review pending (per PR #1 `TASK_QUEUE.json`) |
| **PROMPT-03** | Implement Supabase data and authorization (`03A` prep in progress; `03C` blocked) | `BLOCKED` | `feat/prompt-03a-prep` (prep commit on top of `4c89031`) | **`D-08` BLOCKED** (Supabase MCP not connected in Antigravity; target unverified & remote writes unauthorized); `D-03`–`D-06` proposed structures pending confirmation |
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

## PROMPT-03 — Implement Supabase data and authorization

- **Prompt Identifier:** `PROMPT-03` (`03A` Preparation & Read-Only Audit / `03B` Local Integration / `03C` Remote Authorized Migration)
- **Implementation Status:** `BLOCKED` *(Phase 03A read-only inspection & PR #1 review complete; blocked on `D-08` Supabase MCP connection in Antigravity and owner decisions `D-03`–`D-06` + `D-08`)*
- **Completed Tasks (Phase 03A Prep):**
  1. Activated RSKYE VIBECODING Pipeline: fetched `origin/docs/rskye-pipeline-prompt03` (`845fbb2`) and read all 5 `.rskye/` files verbatim (`SKILL.md`, `AGENT_PROTOCOL.md`, `DECISION_REGISTER.md`, `TASK_QUEUE.json`, and complete `.rskye/instructions/PROMPT-03.md`).
  2. Reviewed Pull Request #1 (`docs: establish RSKYE agent pipeline and full NAVIS Prompt 03`, DRAFT, `+250 / -0`, `MERGEABLE`, documentation-only; NOT merged per instructions).
  3. Performed read-only MCP & VM tooling inspection: confirmed **no Supabase MCP/plugin is connected in this Antigravity session** (`Connected plugins: github` only; `supabase` exists in catalog but unconnected); verified Docker `29.10.0` is available locally, `supabase` CLI / `psql` not preinstalled, and zero database secrets/env vars exposed.
  4. Audited `database/migrations/0001`–`0010` and `src/` against `.rskye/instructions/PROMPT-03.md`: identified `0009` `SECURITY DEFINER` (`search_path` / `app.current_user_id` GUC precedence / legacy `request.jwt.claim.sub`), partial RLS/grants across 62 tables, `pol_final_grades_read` leak, `C-08` permission drift, and `ApplicantExamRunner.jsx` / `EXAM_ANSWER_KEYS` client exposure.
  5. Re-verified `main` (`4c89031`) baseline (`oxlint` 0/0, `vite build` pass, `tests/prompt02.verification.mjs` 10/10 pass).
  6. Authored `.rskye/reports/implementation/PROMPT-03A-PREP-REPORT.md` on feature branch `feat/prompt-03a-prep` without modifying `main` or `docs/rskye-pipeline-prompt03`.
- **Pending Tasks:**
  1. **Unblock `D-08` Read-Only MCP Inspection:** Owner connects Supabase plugin/MCP in Antigravity so project name, project ref ID, environment classification, and remote migration history can be verified read-only.
  2. **Phase 03A Completion:** Author ordered corrective migrations `0011`–`0016`, local Supabase CLI alignment, Supabase client & domain service migration plan, and remove client-bundled `EXAM_ANSWER_KEYS` from production build.
  3. **Phase 03B (Disposable Local Supabase Stack):** Execute fresh install + upgrade migrations and full authenticated multi-user RLS security tests (anonymous, cross-student, cross-campus, unpublished grades, prohibited writes, applicant conversion, capacity contention, rollback, answer-key protection).
  4. **Phase 03C (Remote Non-Production Target — ONLY after explicit owner authorization):** Apply reviewed migrations `0011`–`0016` and run remote integration tests & Supabase security/performance advisors.
- **Modified Files (Branch `feat/prompt-03a-prep`):**
  - `.rskye/reports/implementation/PROMPT-03A-PREP-REPORT.md` *(created)*
  - `NAVIS_V3_IMPLEMENTATION_PROGRESS.md` *(updated)*
- **Database Changes:** **None** (strictly read-only inspection; zero remote or local migrations executed).
- **Test Results:**
  - `npm run lint` (`oxlint`): **PASS** (`0 warnings, 0 errors`, `1.1s`).
  - `npm run build` (`vite build`): **PASS** (`2.25s`).
  - `node tests/prompt02.verification.mjs`: **PASS** (`10/10` frontend assertions).
  - Remote Supabase MCP inspection & database RLS integration tests: **BLOCKED / NOT EXECUTED** (Supabase MCP not connected in Antigravity; `D-08` target unverified).
- **Git Commit Identifier:** `feat/prompt-03a-prep` (prep commit on top of `main` `4c89031`; PR #1 remains unmerged at `845fbb2`).
- **Dependencies:** `PROMPT-02` (`4c89031`, `VERIFIED`), PR #1 review/merge decision, Supabase MCP connection (`D-08`).
- **Decisions That Require Owner Approval:** `D-08` (connect Supabase MCP + verify target + explicit remote migration authorization), `D-03`, `D-04`, `D-05`, `D-06` (policy structures & activation values; all remain inactive/fail-closed until approved).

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
