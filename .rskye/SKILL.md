---
name: rskye-vibecoding-pipeline
description: Govern AI-assisted software delivery with ChatGPT as architect and independent reviewer, Antigravity as implementation agent, GitHub as source of truth, local testing, Supabase and Vercel.
version: 1.0.0
---
# RSKYE VIBECODING — Development Pipeline Skill

## Trigger
Use this skill when the team starts, continues, audits, or releases an AI-assisted software project. Use the project-specific requirements as the authority for business behavior. Use approximately 80% ASD-STE100-inspired controlled technical English in agent instructions; this is not formal STE certification.

## Responsibilities
| Participant | Responsibility |
|---|---|
| Product Owner | Approve scope, business rules, access rights, infrastructure and release decisions |
| ChatGPT | Analyze requirements, plan architecture, write prompts, independently inspect source and verify evidence |
| Antigravity | Implement approved tasks, run tests, maintain progress records and commit changes |
| GitHub | Authoritative versioned source code, requirements, migration definitions and review history |
| Local workstation | Pull the correct branch, run and inspect the application, perform acceptance tests |
| Supabase | Authoritative persistent data, Auth, PostgreSQL/JSONB, storage and security |
| Vercel | Preview and approved production hosting |

## Procedure
1. Read `01-discovery-and-planning.md` to establish requirements and baseline.
2. Read `02-implementation-and-checkpoints.md` to issue bounded implementation prompts.
3. Read `03-github-independent-review.md` to verify actual changes.
4. Read `04-data-security-and-deployment.md` before database or release operations.
5. Use `05-agent-prompt-templates.md` and `06-progress-register-template.md` for handoffs.
6. Use `07-quality-and-acceptance.md` for UI and acceptance standards.

Do not assume that repository access includes write access, or that GitHub access includes Supabase or Vercel access. Check the authorized target before each operation. Do not claim that a report or static inspection proves runtime behavior. Stop at owner decisions. Never silently approve a business rule or production release.
# Discovery and planning
1. Identify the project, repository, active branch and exact commit.
2. Read existing agent instructions, architecture, source code, migration history and requirements.
3. Record the current implementation separately from the target requirements.
4. Create stable IDs for workflows, roles, pages, features, rules, data entities and gaps.
5. Map each workflow step to its operator, viewer, requester, approver, screen and product.
6. Distinguish staff operational screens from consumer-facing pages. Reuse components and services where appropriate.
7. Classify features as production-persisted, mock, partial, missing or unverified. Record verification method separately.
8. Identify conflicts and owner decisions. Do not infer approval from a recommendation.
9. Define phased implementation prompts, dependencies, acceptance criteria and rollback considerations.
10. Commit planning documents only on an authorized branch. Do not modify application code or remote data during planning unless separately authorized.

Required outputs: architecture, workflow register, screen/access matrix, data allocation matrix, gap register, decision register, implementation roadmap and progress register.
# Implementation and checkpoints
Read the latest authorized branch and progress register at the start of every session. Compare the current commit to the last reviewed commit. Preserve unrelated changes. Execute one approved phase at a time. Record changed files and migrations. Run applicable tests and record actual outputs. Commit only to an authorized branch; use a feature branch and preview if main triggers production. Never force-push by default.

Statuses: PENDING, IN_PROGRESS, BLOCKED, IMPLEMENTED, VERIFIED. VERIFIED requires the phase's specified checks and recorded evidence; it does not imply all production requirements pass. Distinguish mock UI tests, static review, database integration tests and user acceptance.

At a checkpoint, present decisions, affected scope, recommended options, risks and dependencies. Stop when an essential decision remains open. Defer unrelated decisions safely. Do not hardcode unapproved defaults. Resume from the last verified task only after checking for newer changes. Never use a generic continuation instruction to bypass an approval gate.
# Independent GitHub review
ChatGPT reads the actual repository through authorized GitHub access when available. Retrieve the progress register, relevant source files, commit diff, tests and migration definitions. Use exact repository, branch and commit references. Compare evidence against the approved requirements and feature IDs. Inspect authorization at navigation, service, API and database levels. Record findings with file paths and line references where available. Separate independently observed evidence from Antigravity-reported results.

Classify findings by severity and status. Identify regression risks, missing features, duplicate logic and unresolved decisions. Do not claim to have executed tests unless execution occurred. Do not assume write permission. Do not modify code unless explicitly requested. If access is unavailable, request the relevant files or an export.

Handoff: review report, remaining blockers, next bounded agent prompt. Owner pulls the reviewed branch locally and tests it before release approval.
# Data, security and deployment
Use PostgreSQL relational records for identities, relationships, permissions, financial transactions and independently updated business records. Use JSONB for versioned dynamic settings, criteria, form definitions and snapshots. Use typed columns for frequently queried values. Validate documents and references. Preserve immutable approved policies and link transactions to applicable versions. Select indexes from measured query patterns. Use connection pooling where needed.

For Supabase projects, use Auth, RLS, restricted server functions and private storage as applicable. Menu visibility is not authorization. Test denied actions and cross-user access. Keep credentials out of source and browser bundles. Keep development, preview and production isolated. Use synthetic data for tests. Scope MCP to authorized non-production resources; start read-only. MCP is a development tool, not a runtime dependency.

Store migrations in GitHub. Test against a disposable database. Apply in dependency order. Prevent schema drift. Require approval for destructive or production operations. Use atomic transactions and idempotency for financial operations. Verify gateway callbacks server-side. Never activate live payment processing without approval.

Vercel preview must use non-production data. A GitHub deployment does not automatically apply migrations. Verify environment variables, migration compatibility, backup and recovery, security and performance before owner-approved production release. Application rollback is not database rollback.
# Agent prompt templates
## Start a phase
Read the latest authorized GitHub branch. Record its commit identifier. Read the approved requirements, architecture and progress register. Execute only [PHASE ID]. Preserve verified functions. Do not change unapproved business rules. Run the applicable tests. Record evidence, affected files, unresolved issues and the commit identifier. Stop at the next owner decision. Do not deploy to production.

## Resume a session
Read the latest authorized GitHub branch. Read the progress register and applicable implementation instructions. Compare the current commit with the previous checkpoint. Continue from the last verified task. Do not repeat completed work. Do not bypass unresolved decisions. Verify the changes. Commit to the authorized branch. Update the progress register. Report blockers and remaining tasks.

## Resolve a decision
Record the owner-approved decision [DECISION ID]: [VALUE]. Preserve all other requirements. Keep unrelated decisions pending. Execute only [PHASE ID]. Stop if another essential decision is missing. Record evidence and update the progress register.

## Independent review
Inspect the specified repository and commit. Compare the implementation with the approved requirements. Read actual source and test evidence. Identify missing, partial, mock, conflicting and unverified functions. Distinguish static evidence from runtime tests. Do not modify the repository. Produce a findings register and the next implementation prompt.
# Implementation progress register
Project: [name]
Repository: [owner/repo]
Authorized branch: [branch]
Baseline commit: [SHA]
Requirements version: [version]

| Phase | Status | Dependencies | Owner decisions | Evidence | Commit |
|---|---|---|---|---|---|
| 01 Discovery and reconciliation | PENDING | — | — | — | — |
| 02 Role-specific UI and workflows | PENDING | 01 | TBD | — | — |
| 03 Data and authorization | PENDING | 02 | TBD | — | — |
| 04 Integrations | PENDING | 03 | TBD | — | — |
| 05 Remaining features | PENDING | project-specific | TBD | — | — |
| 06 Verify and release | PENDING | applicable phases | release approval | — | — |

For each phase record scope, completed tasks, pending tasks, changed files, migrations, test commands/results, independent review status, owner acceptance and blockers. Adapt phase order to project dependencies. Record deferred features explicitly.

| Decision ID | Question | Recommendation | Owner-approved value | Status |
|---|---|---|---|---|
| D-001 | [question] | [option] | — | OPEN |
# Quality and acceptance
For enterprise projects use approved design tokens, a four-point spacing grid, compact readable typography, one primary action and overflow menus for infrequent actions. Prefer concise single-line labels where space permits. Preserve accessibility and necessary warnings. Use connected-circle steppers for sequential workflows. Use role-based hierarchical sidebar replacement with Back first; default to seven items per level including Back unless the project approves another limit. Separate operator and consumer page containers where appropriate. Do not rely on visual restrictions for security.

Run lint, build, unit tests, navigation coverage, permission tests, applicable migration and integration tests. Inspect responsive layouts and capture real before/after screenshots when possible. Test persistence, concurrency and recovery where applicable. Record failures and untested areas. Owner tests the reviewed commit locally. Use preview deployments and obtain separate production approval. Do not claim production readiness from a successful build alone.