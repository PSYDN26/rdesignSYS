# CR-003 Implementation & Verification Report — Faculty Grade Encoding and Registrar Submission Control

- **Branch:** `feat/prompt-03a-prep` (NOT merged to `main`)
- **Scope:** Change Request `CR-003` preserving all `PROMPT-02`, `CR-001`, `CR-002`, `PROMPT-03A`, and Client Workflow Confirmation Mode (Batches 1–5) work.
- **Remote Database Execution:** **NONE** (`0` remote Supabase migrations executed; `D-08` remains blocked).

## 1. Authority Separation Summary
| Capability | Faculty (`faculty`) | Registrar (`registrar`) | Student / Applicant |
|---|---|---|---|
| Encode, edit draft scores, import CSV, manage INC/Conditional, submit & publish grades | **Exclusive** *(strictly while window is `OPEN` or `OPEN_LATE_AUTHORIZED`)* | **Denied** (`FORBIDDEN_ROLE_ACTION`; route & UI read-only) | **Denied** (published grades read-only) |
| Set/update submission deadlines (individual & bulk) | **Denied** (`FORBIDDEN_ROLE_ACTION`; read-only in Tab 2) | **Exclusive** (`operate:grade_submission_control`) | **Denied** |
| Lock / unlock submission windows (individual & bulk) | **Denied** | **Exclusive** (`Registrar > Grading > Submission Control`) | **Denied** |
| Authorize late submission (reason + future extended deadline) | **Denied** | **Exclusive** (strict validation + auto-relock on expiry) | **Denied** |
| View preserved grade revision history & window control audit trail | Read-only (assigned classes) | Read-only (full submission control log + section summary) | Published final grades only |

## 2. Key Files Modified / Added
- `src/navigation/NavigationRegistry.js` — Added `registrar.grade_submission_control`, `screen:grade_submission_control:view`, `operate:grade_submission_control`, `operate:grade_encoding`, `submit:grades`; removed `screen:faculty_grading:view` from `registrar`.
- `navigation-config.json` — Replaced `registrar > Grading > Grading Desk` with `registrar > Grading > Submission Control` (keeps Registrar root at `7` items and `Grading` submenu at `3` items incl. `Back`).
- `src/App.jsx` & `src/components/MainContent.jsx` — Routed `registrar-grade-submission-control` and updated Dashboard queue link.
- `src/services/clientWorkflowStore.js` — Implemented `evaluateSubmissionWindowState`, seeded open/auto-locked/late-authorized/manually-locked windows, Faculty-exclusive guarded grade mutations, Registrar-exclusive individual & bulk window controls, and immutable `gradeSubmissionAuditStore`.
- `src/components/FacultyGradingWorkspace.jsx` — Enforced live submission window state banner, per-period lock badges, disabled controls when locked/expired/submitted, explicit `Submit Period Grades` flow, read-only Registrar deadlines in Tab 2, and preserved audit logs.
- `src/components/RegistrarGradeSubmissionControl.jsx` — New dedicated full-container Registrar governance screen with KPI strip, bulk & individual controls, mandatory reason + extended deadline late authorization form, strictly read-only student grade summary (`0` grade edit controls), and immutable audit trail.
- `database/migrations/0017_v3_cr003_grade_submission_windows.sql` — Local additive SQL migration (schema, `chk_cr003_late_authorization_complete`, auto-lock evaluator, Faculty-only `student_period_grades` trigger, immutable audit trigger, deny-by-default RLS).
- `NAVIS_V3_Screen_Architecture/01-screen-matrix.md`, `NAVIS_V3_Screen_Architecture/04-integrated-workflows.md`, `docs/CLIENT_WORKFLOW_CONFIRMATION_CHECKLIST.md`, `NAVIS_V3_IMPLEMENTATION_PROGRESS.md`.

## 3. Verification Evidence
| Check | Command / Environment | Result | Notes |
|---|---|---|---|
| Linting | `npm run lint` (`oxlint`) | **PASS** | `0 warnings, 0 errors` across 72 files (104 rules) |
| Production Build | `npm run build` (`vite build`) | **PASS** | Clean production bundle; `0` answer-key or service-role leaks |
| Prompt 02 Regression | `node tests/prompt02.verification.mjs` | **PASS** | `10/10` passed |
| Prompt-03A / CR-001 / CR-002 Regression | `node tests/prompt03a_cr001_cr002.verification.mjs` | **PASS** | `9/9` passed |
| CR-003 Automated Suite | `node tests/cr003.verification.mjs` | **PASS** | `6/6` passed (role boundaries, auto-lock, late auth validation & auto-relock, individual & bulk controls, preserved history/audit, static SQL `0017`) |
| Playwright Chromium E2E | `http://127.0.0.1:5173` (`1440×900`) | **PASS** | `0` page errors; verified Registrar read-only summary (`0` inputs), missing-reason rejection, live late authorization, blocked `/faculty-grading`, Faculty locked Prelim vs open Midterm edit & submit lock, and `16px` workspace padding |
| Live Supabase PostgreSQL RLS | Remote DB (`D-08`) | **NOT EXECUTED** | Deferred pending Supabase MCP connection and explicit remote migration authorization |
