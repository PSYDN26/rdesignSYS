# NAVIS EIMS V3 — PROMPT-03A Preparation, PR #1 Review & Read-Only Environment Audit

> **Pipeline:** RSKYE VIBECODING Pipeline (`AGENT_PROTOCOL.md` v1.0)  
> **Repository:** `PSYDN26/rdesignSYS`  
> **Implementation Branch:** `feat/prompt-03a-prep` (branched from `main` @ `4c89031`)  
> **Documentation Branch Inspected:** `origin/docs/rskye-pipeline-prompt03` @ `845fbb2` (PR #1 — DRAFT, unmerged)  
> **Phase:** `PROMPT-03A` (Inspect, Reconcile, Read-Only Target Check & Preparation)  
> **Remote Database Writes:** **NONE** (blocked pending Supabase MCP connection & explicit owner authorization for D-08)

---

## 1. Pull Request #1 Review (`docs/rskye-pipeline-prompt03` → `main`)

| Field | Verified Value |
|---|---|
| **PR Number / Title** | `#1` — `docs: establish RSKYE agent pipeline and full NAVIS Prompt 03` |
| **State / Mergeability** | `OPEN` (`DRAFT`), `MERGEABLE`, `auto-merge: disabled`, `0` reviews |
| **Head / Base** | `docs/rskye-pipeline-prompt03` (`845fbb2`) → `main` (`4c89031`) |
| **Diff Scope** | 5 added files (`+250 / -0`): `.rskye/SKILL.md`, `.rskye/AGENT_PROTOCOL.md`, `.rskye/DECISION_REGISTER.md`, `.rskye/TASK_QUEUE.json`, `.rskye/instructions/PROMPT-03.md` |
| **Safety Check** | Documentation-only handoff. Zero changes to `src/`, `database/`, `navigation-config.json`, `NAVIS_V3_IMPLEMENTATION_PROGRESS.md`, or deployment config. |

### Review Observations
1. **Protocol & Scope Alignment:** Cleanly establishes ChatGPT/Antigravity/Owner separation of duties, feature-branch workflow, fail-closed policy posture, and explicit 3-stage Prompt 03 gating (`03A` local prep → `03B` disposable local tests → `03C` owner-authorized remote non-production migrations).
2. **Decision Register Alignment:** Accurately reflects `D-01` & `D-07` (`APPROVED`), `D-02` (`DEFERRED`), `D-03`–`D-06` (`STRUCTURE PROPOSED`, inactive/fail-closed until confirmed), and `D-08` (`TARGET UNVERIFIED`).
3. **Minor Non-Blocking Note:** `.rskye/SKILL.md` Section `Procedure` references `01-discovery-and-planning.md` through `07-quality-and-acceptance.md`, whose contents are already consolidated inline inside `.rskye/SKILL.md`. No separate files are missing operationally, though the references can optionally be updated to section headings in a later docs cleanup.
4. **Recommendation:** **Ready for owner approval and merge.** *(PR #1 was NOT merged in this task per instructions.)*

---

## 2. Supabase MCP & Environment Read-Only Inspection (`D-08`)

| Check | Observed Status | Evidence / Notes |
|---|---|---|
| **Antigravity Supabase MCP / Plugin** | **NOT CONNECTED (`BLOCKED`)** | Active session plugins: `github` only. Official `supabase` plugin exists in catalog (`/opt/antigravity/plugins/supabase`) but is not yet connected in this conversation. |
| **Connected Supabase Project Name** | **`UNVERIFIED`** | Cannot query remote Supabase metadata until Supabase MCP/plugin is connected. |
| **Project Reference ID** | **`UNVERIFIED`** | Cannot retrieve project ref ID without connected Supabase MCP. |
| **Remote Environment & Isolation Status** | **`UNVERIFIED`** | Remote migration history and absence of live institutional data have NOT been inspected. |
| **VM Local Docker Daemon** | **AVAILABLE** (`29.10.0`) | `/usr/bin/docker` running (`docker info` succeeded) — capable of running a disposable local Supabase stack in Phase 03B once authorized. |
| **Supabase CLI / `psql` in VM** | **NOT INSTALLED** | `supabase`, `psql`, `postgres`, `pg_isready` are not preinstalled; no `supabase/` CLI directory exists yet in repo (`database/migrations/0001`–`0010` is the single SQL chain). |
| **VM Env Var Audit (Names Only)** | **CLEAN (0 secrets)** | No `SUPABASE_*`, `POSTGRES_*`, `PG*`, `BOLT_*`, or `VERCEL_*` environment variables present. |

**Blocker Action Required:** Connect the Supabase plugin/MCP in Antigravity so read-only inspection can retrieve the exact project name, project reference ID, environment classification, and remote migration history before any Phase 03C authorization request.

---

## 3. Baseline Security, Schema & Code Audit (Phase 03A Findings)

### 3.1 Prompt 02 Baseline Re-Verification (`main` @ `4c89031`)
- `npm run lint` (`oxlint`): **PASS** — `0 warnings, 0 errors` (55 files, 104 rules, `1.1s`).
- `npm run build` (`vite build`): **PASS** (`2.25s`).
- `node tests/prompt02.verification.mjs`: **PASS** — `10/10` frontend verification suites passed (`0` failures). *(Frontend navigation & UI guard checks only — does NOT verify Supabase RLS.)*

### 3.2 Critical Database Security Findings (`database/migrations/0001`–`0010`)
1. **`0009_rls_policies_bolt_cloud.sql` — `SECURITY DEFINER` Hardening Gaps (PROMPT-03 §12):**
   - `navis_current_user_id()` (`0009:11`) and `navis_has_permission()` (`0009:46`) lack `SET search_path = public, pg_temp`, lack schema-qualified object names (`public.*`), and lack `REVOKE ALL ... FROM PUBLIC` / explicit `GRANT EXECUTE`.
   - `navis_current_user_id()` evaluates `current_setting('app.current_user_id', true)` **before** JWT claims and reads legacy `request.jwt.claim.sub` instead of Supabase `auth.uid()`. Client-settable GUC precedence is a Bolt/test assumption that must be replaced in `0011+` so authenticated clients cannot spoof user identity.
2. **`0009_rls_policies_bolt_cloud.sql` — Incomplete Deny-by-Default RLS & `pol_final_grades_read` Leak (`C-07`):**
   - Only 14 of 62 tables enable RLS, and 4 of those (`student_clearances`, `financial_transactions`, `official_receipts`, `promissory_notes`) enable RLS without defining complete scoped policies; explicit `GRANT`/`REVOKE` table permissions are absent.
   - `pol_final_grades_read` (`0009:235–247`) allows students to read unpublished `student_final_grades` rows (missing `publication_status = 'published'` / `posted_at IS NOT NULL` check).
3. **Permission Code Drift (`C-08`):**
   - `database/seeds/0001_dev_seed_multicampus.sql` uses `product:*:access`, `screen:enrollment_run:view`, `screen:interim_evaluation:view`, `screen:tuition_setup:view` and lacks the `applicant` role and 36 V3 dedicated portal screen permissions used in `src/navigation/NavigationRegistry.js`.
4. **Client-Side Entrance Exam Answer-Key Exposure (PROMPT-03 §15 / `C-04`):**
   - `EXAM_ANSWER_KEYS` (`src/data/examMockData.js:332`) and `correctChoiceId` (`src/data/examMockData.js:134–294`) are imported directly into `src/components/ApplicantExamRunner.jsx:7,81,219,222` (along with unguarded `handleQuickFill('pass'|'fail')` buttons at lines `419,426`) and bundled into production `dist/assets/index-*.js`. Must be removed from production bundles and replaced by server-side scoring against RLS-locked `exam_answer_keys`.

### 3.3 Planned Ordered Corrective Migration Chain (`0011`–`0016`, Single Authoritative Chain)
No existing migrations (`0001`–`0010`) will be edited. New ordered migrations will extend the 62-table baseline cleanly:
1. `0011_v3_identity_roles_and_classification.sql` — `students.program_classification`, `applicant` role & canonical permission alignment (`C-08`), applicant-to-student `student_profiles`/`student_documents` ownership linkage (`C-10`).
2. `0012_v3_enrollment_requests_recommendations_curriculum.sql` — `enrollment_requests`, `subject_recommendations`, confirmation columns on `enrollment_section_items`, `student_curriculum_assignments`, `curricula` policy/publish metadata, `student_final_grades.publication_status`.
3. `0013_v3_transcripts_and_financial_corrections.sql` — `transcript_requests`, `official_document_issuances` (immutable), `financial_correction_requests` (`CHECK (requester_user_id <> approver_user_id)`), `official_receipts` release tracking.
4. `0014_v3_payment_checkout_and_gateway_events.sql` — `payment_checkout_sessions`, `payment_gateway_events` (`UNIQUE(provider, external_event_id)`), `payment_allocations`, `financial_transactions.checkout_session_id`.
5. `0015_v3_configuration_schemas_and_policies.sql` — Register canonical schemas (`TUITION_POLICY`, `PROMISSORY_NOTE_POLICY`, `EXAM_PERMIT_POLICY`, `TRANSCRIPT_REQUEST_POLICY`, `FINANCIAL_CORRECTION_POLICY`, `PAYMENT_GATEWAY_SETTINGS`, `DOCUMENT_LAYOUT_CONFIG`) — **all unapproved policy values remain inactive and fail closed**.
6. `0016_v3_rls_hardening_views_and_atomic_rpcs.sql` — Hardened `navis_current_user_id()` (`auth.uid()`, `search_path`), hardened `navis_has_permission()`, fixed `pol_final_grades_read`, full deny-by-default RLS + grants across exposed tables, `SECURITY INVOKER` column-safe views, atomic `navis_confirm_enrollment_and_convert_applicant`, and server-side `navis_score_exam_attempt`.

---

## 4. Remaining Owner Decisions & Gates

| ID | State | Required Owner Action |
|---|---|---|
| **D-08** | `BLOCKED / TARGET UNVERIFIED` | Connect Supabase MCP/plugin in Antigravity so read-only inspection can identify project name, project ref ID, and isolation status; then grant explicit remote migration authorization for Phase 03C (or authorize disposable local Supabase stack for Phase 03B). |
| **D-03** | `STRUCTURE PROPOSED` | Confirm `TUITION_POLICY` structure (percentage / fixed / full + optional valid promissory note) and actual values before activating enrollment payment gate. |
| **D-04** | `STRUCTURE PROPOSED` | Confirm `PROMISSORY_NOTE_POLICY` + `EXAM_PERMIT_POLICY` structures and independent approval role(s) before activation. |
| **D-05** | `STRUCTURE PROPOSED` | Confirm `TRANSCRIPT_REQUEST_POLICY` structure (pickup / courier / digital_release, fees, requirements, working-day SLA) before official issuance activation. |
| **D-06** | `STRUCTURE PROPOSED` | Confirm `FINANCIAL_CORRECTION_POLICY` dual-control structure and authorized requester/approver roles before execution. |
| **PR #1** | `OPEN (DRAFT)` | Owner review & merge of `docs/rskye-pipeline-prompt03` → `main` when ready. |
| **D-02** | `DEFERRED` | Online payment gateway provider selection remains deferred until Prompt 04. |
