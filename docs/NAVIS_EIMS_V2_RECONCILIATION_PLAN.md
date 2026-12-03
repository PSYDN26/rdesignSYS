# NAVIS EIMS — V2.0 Architecture Reconciliation & Migration Plan

> **System:** NAVIS EIMS (reconciled from the SCMBT Institutional Portal `PSYDN26/rdesignSYS`)  
> **Document Type:** Pre-Implementation Architecture Reconciliation Plan  
> **Status:** Draft for Institutional & Technical Approval (No application code modified)  
> **Baseline Commit Verified:** `48d73b1` (`main`)

---

## 0. Source Code Baseline Verification (Section 1 Audit)

Before proposing any architectural changes, every baseline statement was verified directly against the current repository (`src/`, `database/schema.sql`, `package.json`).

| Observation | Status | Verified Source Evidence |
|---|---|---|
| React frontend with state-driven navigation | **Confirmed** | `package.json` (`react@19.3.1`, `vite@8.3.6`, no router dependency). `src/App.jsx` switches 19 views via `activeTab` React state (`useState('gate-7')`). |
| Eight mock institutional roles | **Confirmed** | `SYSTEM_ROLES` and `ROLE_TAB_MAP` in `src/data/examMockData.js` define 8 roles: `registrar`, `evaluator`, `accounting_officer`, `cashier`, `cadet`, `guidance`, `faculty`, `executive_vp`. `TopBar.jsx` lets any user switch roles freely via `<select>`. |
| Gates 1–15 including 14A and 14B | **Confirmed** | Implemented across `src/components/`: Gates 1–6 (`GuidanceExamBank`, `ApplicantExamRunner`, `ApplicantReferralSlip`, `GuidanceAptitudeResults`, `GuidanceLegacyMigration`, `FacultyClassRoster`) and Gates 7–15 (`RegistrarSubjectSetup`, `RegistrarCurriculumSetup`, `RegistrarEnrollmentRun`, `RegistrarSectionSetup`, `AccountingTuitionSetup`, `StudentClearanceGate`, `InterimEvaluationHub`, `CashierSeriesManager`, `CashierRegisterPOS`, `RegistrarEnrollmentConfirm`). |
| Central JavaScript mock data store | **Confirmed** | `src/data/examMockData.js` (2,651 lines) holds all seed datasets and in-memory mutable arrays (`liveSubjects`, `liveAssessments`, `liveReceiptSeries`, etc.) with `Set`-based pub/sub listeners. State resets completely on browser refresh. |
| Partial PostgreSQL schema | **Confirmed** | `database/schema.sql` (263 lines) defines 10 tables covering only Admissions/Guidance/Exams/Legacy Migration (Gates 1–6). Gates 7–15, Grading, Promissory Notes, Exam Permits, Configuration Engine, and Document Storage have no DDL. Also contains a confirmed index bug: line 261 references `legacy_migrations(status)` instead of `legacy_exam_migrations(status)`. |
| No connected production backend | **Confirmed** | Zero HTTP/fetch/API client files exist in `src/`. All persistence, grading, receipt issuance, and clearance approvals run in browser memory. |

### Critical Security & Integrity Defects Confirmed in Current Prototype

1. **Client-Side Exam Answer Key Exposure:** `src/data/examMockData.js` exports `EXAM_ANSWER_KEYS`, and `src/components/ApplicantExamRunner.jsx` imports it directly in the browser bundle for client-side grading.
2. **Retroactive Financial Mutation:** `saveTuitionRate()` in `src/data/examMockData.js` calls `updateAssessmentsInstallmentCharge()`, which retroactively alters `totalAssessment` and `balance` on already-issued assessments.
3. **Non-Transactional Receipt Numbering:** `consumeNextReceiptNumber()` increments an in-memory integer and fabricates a fallback series (`rs-fallback`, `OR-2024-14129`) if no active series exists.
4. **Unenforced Authorization:** Role checks exist only in client UI state (e.g., `currentRole` prop in `AccountingTuitionSetup.jsx`, sidebar filtering in `Sidebar.jsx`). `StudentClearanceGate.jsx` exposes a one-click `approveClearance()` ("Approve All") across all 5 offices without signatory verification.
5. **Sensitive Record Exposure & Unbacked Uploads:** `StudentProfileForm.jsx` simulates 8 document uploads in memory without object storage; psychological narratives (`GuidanceAptitudeResults.jsx`) and health/biodata fields have no backend access control or encryption-at-rest separation.
6. **Legacy Boilerplate Artifacts:** `MainContent.jsx`, `TodoList.jsx`, `CreateClassModal.jsx` (also has prop mismatch `onCreateClass` vs `onAddClass`), `EnterClassModal.jsx`, and unused `src/App.css` remain from the original ClassIn template.

---

## 1. Updated Application Architecture

The target V2.0 architecture preserves the SCMBT React frontend shell and verified operational components while replacing `src/data/examMockData.js` domain-by-domain with authenticated backend services, PostgreSQL (relational + validated JSONB), and S3-compatible object storage.

```mermaid
flowchart TD
    subgraph Client["Presentation Layer (React 19 + Vite — Preserved UI Components)"]
        Shell["App Shell (Sidebar, TopBar, CommandSearchModal, CircleBottomNav)"]
        Screens["Operational Screens (Existing Gate 1-15 Components + Grading/PN Extensions)"]
        ClientServices["Typed API Client & Domain Data Services (src/services/*)"]
        DevSeed["Isolated Dev Seed Mode (Dev-only, never prod data)"]
    end

    subgraph SecurityEdge["API Gateway & Security Middleware"]
        AuthN["Authentication (OIDC/JWT + HttpOnly Refresh Cookies)"]
        AuthZ["Backend Policy Guard (Product Access + Screen Access + Operation Permissions + ABAC)"]
        AuditMW["Immutable Audit Logger"]
    end

    subgraph Backend["Modular Monolith / Domain Services (Node.js TypeScript or Go)"]
        ConfigEngine["Shared Configuration Engine (JSON Schema Validator, Versioning, Approval)"]
        AcademicSvc["Academic & Enrollment Service (Subjects, Curricula, Runs, Sections, COE)"]
        AdmissionsSvc["Admissions & Guidance Service (Server-Side Exam Grading, Referrals, RPM, Migration)"]
        ClearanceSvc["Clearance & Evaluation Service (Signatory-Scoped Approvals, Conflict Checker)"]
        FinanceSvc["Finance & Cashier Service (Immutable Assessments, OR Row-Locking, POS, Promissory Notes, Exam Permits)"]
        GradingSvc["Grading Service (Dynamic Policy Forms, Batch Export/Import Validation, Final Grades)"]
        FileSvc["Document & Media Service (Signed Upload/Download URLs, Virus/MIME Check)"]
    end

    subgraph DataLayer["Persistent Data Layer"]
        PG["PostgreSQL 16 (Relational Core Tables + Validated JSONB Columns)"]
        ObjStore["Object Storage (S3/MinIO — Biodata Photos, 8-Doc Repo, Signed Slips, Exports)"]
    end

    Shell --> Screens
    Screens --> ClientServices
    ClientServices --> AuthN
    AuthN --> AuthZ
    AuthZ --> ConfigEngine
    AuthZ --> AcademicSvc
    AuthZ --> AdmissionsSvc
    AuthZ --> ClearanceSvc
    AuthZ --> FinanceSvc
    AuthZ --> GradingSvc
    AuthZ --> FileSvc

    AcademicSvc --> ConfigEngine
    AdmissionsSvc --> ConfigEngine
    ClearanceSvc --> ConfigEngine
    FinanceSvc --> ConfigEngine
    GradingSvc --> ConfigEngine

    ConfigEngine --> PG
    AcademicSvc --> PG
    AdmissionsSvc --> PG
    ClearanceSvc --> PG
    FinanceSvc --> PG
    GradingSvc --> PG
    FileSvc --> PG
    FileSvc --> ObjStore
    AuthZ --> AuditMW
    AuditMW --> PG
```

### Key Architectural Principles
- **Backend-Enforced Truth:** All business rules, grading calculations, schedule conflict checks, assessment snapshots, receipt number locks, clearance checks, and exam answer grading execute on the server.
- **No Monolithic JSONB Dump:** Identities, enrollments, ledger transactions, receipts, promissory notes, clearances, and final grades use strictly typed relational tables with foreign keys, `CHECK` constraints, and `NUMERIC` financial columns.
- **Immutable Snapshots & Versioning:** Published configurations, exam revisions, tuition assessments, official receipts, and grading policy bindings are immutable once approved/issued. Changes produce new versions or formal reversal/adjustment entries.
- **Incremental Domain Replacement:** `src/services/*` mirrors domain boundaries so each domain migrates off `src/data/examMockData.js` independently with full integration test verification before starting the next domain.

---

## 2. Integrated Workflow Register

Master workflows (`WF-001A` through `WF-007`) govern primary institutional operations. Existing admissions, guidance, migration, and roster functions are preserved as Supporting Workflows (`SWF-01` through `SWF-05`).

| Workflow ID | Workflow Name | Category | Primary Actors | Approved Process Sequence | Supporting Gates / Components |
|---|---|---|---|---|---|
| **WF-001A** | **New Student Enrollment** | Master | Applicant/Cadet, Admissions/Guidance, Registrar, Evaluator, Cashier | 1. Applicant profile & 8-document intake -> 2. Admissions eligibility check (Online Entrance Exam `SWF-02` or RPM Aptitude `SWF-03`/`SWF-04`) -> 3. Program & curriculum assignment -> 4. Subject loading & conflict-checked sectioning -> 5. Immutable tuition & fee assessment generation -> 6. Downpayment/full payment at Cashier POS -> 7. Official Receipt issuance -> 8. Registrar Enrollment Confirmation & COE generation. | `StudentProfileForm`, `ApplicantExamRunner`, `ApplicantReferralSlip`, `GuidanceAptitudeResults`, `InterimEvaluationHub`, `CashierRegisterPOS`, `RegistrarEnrollmentConfirm` |
| **WF-001B** | **Old Student Enrollment** | Master | Returning Cadet, Clearance Signatories (5 Offices), Evaluator, Cashier, Registrar | 1. Returning cadet verification & academic standing check -> 2. 5-Office parallel academic clearance -> 3. Past grades & curriculum audit -> 4. Eligible subject loading & section assignment (with preferential slot & conflict checks) -> 5. Immutable assessment generation -> 6. Payment at Cashier POS -> 7. Registrar Enrollment Confirmation & COE generation. | `StudentClearanceGate`, `InterimEvaluationHub`, `CashierRegisterPOS`, `RegistrarEnrollmentConfirm` |
| **WF-002** | **Normal Examination Payment** | Master | Student/Cadet, Cashier, Faculty | 1. Student has active term enrollment & assessment -> 2. Examination period opens (configured grading/exam period) -> 3. Cashier looks up student assessment & installment due on shared POS -> 4. Cashier posts exam payment & issues transaction-safe Official Receipt -> 5. System updates ledger balance & automatically issues verified Exam Permit for the period -> 6. Faculty verifies permit on Class Roster prior to exam admission. | `CashierRegisterPOS`, `FacultyClassRoster` |
| **WF-003** | **Examination Payment Through Promissory Note** | Master | Student/Cadet, Accounting / Authorized Approver, Cashier, Faculty | 1. Student requests Promissory Note (PN) for an examination period -> 2. System validates eligibility against active `PROMISSORY_NOTE_POLICY` config (balance cap, prior defaults, due date rules) -> 3. Authorized Approver reviews & approves/rejects PN -> 4. If partial payment is required by policy, Cashier collects partial payment via shared POS & issues OR -> 5. System issues provisional Exam Permit linked to PN ID and due date -> 6. Faculty verifies provisional permit on Class Roster -> 7. Settlement tracking monitors PN due date and flags overdue holds for next clearance/exam period. | New PN Request/Approval views + `CashierRegisterPOS` (shared) + `FacultyClassRoster` (permit verification) |
| **WF-004** | **Curriculum Setup** | Master | Registrar, Academic Approver | 1. Maintain Subject Master List (code, title, lec/lab units, prerequisites, corequisites) -> 2. Assemble Program × Year Level × Semester Curriculum -> 3. Validate prerequisite graph (acyclic, valid references) -> 4. Version and approve Curriculum for institutional use. | `RegistrarSubjectSetup`, `RegistrarCurriculumSetup` |
| **WF-005** | **Enrollment Setup** | Master | Registrar, Accounting Officer | 1. Configure Academic Term & Enrollment Run (dates, active status, offered subjects) -> 2. Create Course Sections (schedule slots, rooms, instructors, capacity, preferential slot quotas) -> 3. Configure and approve versioned Tuition, Lab, Misc & Installment Rates (`TUITION_POLICY`) -> 4. Activate Enrollment Run for WF-001A / WF-001B. | `RegistrarEnrollmentRun`, `RegistrarSectionSetup`, `AccountingTuitionSetup` |
| **WF-006** | **Cashier Setup and Operation** | Master | Accounting / Head Cashier, Cashier | 1. Allocate transaction-safe Official Receipt (OR) series to specific cashier account -> 2. Open Cashier Shift/Register session -> 3. Process authorized payment types (Enrollment Downpayment, Full Payment, Exam Payment `WF-002`, PN Partial/Settlement `WF-003`, Misc Fees) on shared POS -> 4. Atomically allocate OR number and post immutable ledger entry -> 5. Support authorized void/reversal/adjustment workflows (never hard-deleting receipts) -> 6. End-of-shift collection reconciliation report. | `CashierSeriesManager`, `CashierRegisterPOS` |
| **WF-007** | **Professor Setup and Operation** | Master | Registrar/Dean, Faculty/Professor | 1. Assign Faculty accounts to active Course Sections -> 2. Bind approved Grading Policy version (`GRADING_POLICY` — configurable period count, components, 100% weight validation) to section -> 3. Verify student Exam Permits (`WF-002` / `WF-003`) on Class Roster -> 4. Generate dynamic grade-entry UI or policy-bound CSV/Excel batch export template -> 5. Enter or batch-import period grades validated strictly against bound policy version -> 6. Compute & lock typed relational Final Grades -> 7. Submit grades for Registrar posting (post-lock edits require formal grade change workflow). | `FacultyClassRoster` (extended as foundation for permit verification + dynamic grading & batch import/export) |
| **SWF-01** | **Entrance Exam Administration** | Supporting | Guidance Head / Officer | Configure exam availability, format, timer, category quotas, question bank CRUD, and publish immutable exam revisions with server-only answer keys. | `GuidanceExamBank` |
| **SWF-02** | **Applicant Online Exam Session** | Supporting | Applicant | Start timed session, receive shuffled items (without answer keys), submit answers to server for grading, enforce retake limits, route pass -> WF-001A or max-fail -> SWF-03. | `ApplicantExamRunner` |
| **SWF-03** | **Guidance Referral Issuance** | Supporting | Applicant, Guidance | Generate official printable referral slip with unique referral code upon entrance exam failure after retakes. | `ApplicantReferralSlip` |
| **SWF-04** | **Written Aptitude Evaluation (RPM)** | Supporting | Registered Psychometrician (RPM), Guidance Head | Schedule paper test, encode structured psychometric or narrative evaluation (restricted medical/psych access), endorse conditional cases, and control faculty release. | `GuidanceAptitudeResults` |
| **SWF-05** | **Legacy Exam Record Migration** | Supporting | Guidance Officer, Executive VP | Stage single or batch CSV historical exam/aptitude records and require cryptographic/audited Executive VP approval before merging into active student records. | `GuidanceLegacyMigration` |

---

## 3. Gate-to-Workflow Traceability Matrix

| Existing Gate / Tab ID | Existing Component | Mapped Workflow(s) | Reconciliation Status | Key V2.0 Delta / Gap |
|---|---|---|---|---|
| **Gate 1** (`exam-bank`) | `GuidanceExamBank.jsx` | `SWF-01` | **Retain & Back with API** | Bind exam policy to Configuration Engine (`EXAM_POLICY`); keep answer keys strictly server-side in `exam_answer_keys`. |
| **Gate 2** (`applicant-exam`) | `ApplicantExamRunner.jsx` | `SWF-02` -> `WF-001A` / `SWF-003` | **Retain & Remediate Security** | Remove `EXAM_ANSWER_KEYS` client import; enforce server-side session timer, answer persistence, and server-side scoring. |
| **Gate 3** (`referral-slip`) | `ApplicantReferralSlip.jsx` | `SWF-03` -> `SWF-04` | **Retain & Back with API** | Fetch verified referral record and attempt history from backend API; restrict to applicant & Guidance. |
| **Gate 4** (`aptitude-results`) | `GuidanceAptitudeResults.jsx` | `SWF-04` -> `WF-001A` | **Retain & Harden Privacy** | Enforce RPM license verification & strict psychological record RBAC/ABAC; move CSV import validation server-side. |
| **Gate 5** (`legacy-migration`) | `GuidanceLegacyMigration.jsx` | `SWF-05` | **Retain & Fix Schema** | Fix `schema.sql` index typo; enforce server-side EVP approval & immutable audit log; materialize approved records relationally. |
| **Gate 6** (`faculty-roster`) | `FacultyClassRoster.jsx` | `WF-007`, `WF-002`, `WF-003` | **Retain & Extend as Foundation** | Use as foundation for `WF-007`: add live section selector, Exam Permit verification badges (`Normal` / `Promissory Note` / `Unpaid`), dynamic policy-driven grade entry, and batch template export/import. |
| **Gate 7** (`gate-7`) | `RegistrarSubjectSetup.jsx` | `WF-004` | **Retain & Back with API** | Persist to `subjects` & `subject_prerequisites`; add cycle detection and backend uniqueness checks. |
| **Gate 8** (`gate-8`) | `RegistrarCurriculumSetup.jsx` | `WF-004` | **Retain & Back with API** | Persist versioned `curricula` & `curriculum_subjects` with approval workflow; preserve historical curriculum versions for enrolled cohorts. |
| **Gate 9** (`gate-9`) | `RegistrarEnrollmentRun.jsx` | `WF-005` | **Retain & Back with API** | Persist `academic_terms`, `enrollment_runs`, and `enrollment_run_offerings`; enforce single active run per term/scope. |
| **Gate 10** (`gate-10`) | `RegistrarSectionSetup.jsx` | `WF-005`, `WF-007` | **Retain & Extend** | Persist `course_sections`, `section_schedules`, `section_slot_quotas`; add faculty instructor FK assignment and grading policy version binding. |
| **Gate 11** (`gate-11`) | `AccountingTuitionSetup.jsx` | `WF-005` | **Retain & Fix Finance Rule** | Store numeric rates in `tuition_rate_schedules` + JSONB rules in Config Engine; **remove retroactive mutation** of existing assessments (`updateAssessmentsInstallmentCharge`). |
| **Gate 12** (`gate-12`) | `StudentClearanceGate.jsx` | `WF-001B` | **Retain & Harden AuthZ** | Remove unrestricted "Approve All" for non-authorized roles; enforce per-office signatory permissions; link overdue Promissory Notes (`WF-003`) as automatic financial clearance holds. |
| **Gate 13** (`gate-13`) | `InterimEvaluationHub.jsx` | `WF-001A`, `WF-001B` | **Retain & Back with API** | Support both New (`WF-001A`) and Old (`WF-001B`) student evaluation paths; server-side schedule conflict & slot locking; create immutable versioned `student_assessments` snapshots. |
| **Gate 14A** (`gate-14a`) | `CashierSeriesManager.jsx` | `WF-006` | **Retain & Back with API** | Persist `receipt_series` with non-overlapping range DB constraints and cashier assignment audit logs. |
| **Gate 14B** (`gate-14b`) | `CashierRegisterPOS.jsx` | `WF-006`, `WF-001A`, `WF-001B`, `WF-002`, `WF-003` | **Retain & Extend Shared POS** | Reuse single POS screen for all authorized payment types (Enrollment, Exam Payment, PN Partial/Settlement, Misc); add transaction-safe OR locking, shift summary, and authorized void/reversal request flow. |
| **Gate 15** (`gate-15`) | `RegistrarEnrollmentConfirm.jsx` | `WF-001A`, `WF-001B` | **Retain & Back with API** | Verify posted payment/installment threshold server-side before committing `enrollments` (`confirmed`) and issuing immutable COE snapshot. |
| **Cadet Profile** (`profile`) | `StudentProfileForm.jsx` + `ProfileProgressSidebar.jsx` | `WF-001A` | **Retain & Add Object Storage** | Persist biodata relationally + JSONB form criteria; back 2×2 photo and 8-document repository with signed object-storage uploads; segregate health/medical fields with restricted access. |
| **System Settings** (`settings`) | `SystemSettings.jsx` | Cross-Cutting | **Refactor for Production** | Replace mock Role Switcher with real Admin Configuration Registry UI, Role/Permission Management, and Audit Viewer (retain dev-only impersonation behind non-prod flag). |
| **Legacy Dashboard** (`home`) | `MainContent.jsx`, `TodoList.jsx`, `CreateClassModal.jsx`, `EnterClassModal.jsx` | **Obsolete (ClassIn Template)** | **Deprecate / Replace** | Replace ClassIn dummy lesson dashboard (`111426 1400 Lucy`) with role-scoped NAVIS EIMS Operational Overview (pending clearances, active enrollment runs, cashier shift status, pending PNs, grading deadlines). |

---

## 4. Screen and Feature Access Matrix

Access control strictly separates three layers:
1. **Product Access (`product_code`)**: Module/product entitlement (`ADMISSIONS`, `REGISTRAR`, `FINANCE`, `FACULTY`, `STUDENT_PORTAL`, `ADMIN`).
2. **Screen Access (`screen:<id>:view`)**: Read-only permission to open a screen.
3. **Operation Permissions (`<domain>:<resource>:<action>`)**: Backend-enforced mutation, approval, or sensitive-read permissions.

| Existing Component | Target Feature ID | Product | Screen Access Permission | Operation Permissions (Backend-Enforced) | Missing Functions | Obsolete Functions |
|---|---|---|---|---|---|---|
| `TopBar.jsx` + `CommandSearchModal.jsx` | `FEAT-SHELL-01` | All | Authenticated User | `auth:session:refresh`, `search:modules:query` | Real user profile menu, live notifications feed, signout token revocation | Mock `Role:` `<select>` switcher (remove in prod; dev flag only) |
| `Sidebar.jsx` + `CircleBottomNav.jsx` | `FEAT-SHELL-02` | All | Authenticated User | Computed from backend permission set | Dynamic nav hydration from `/api/v1/auth/me` permissions | Hardcoded `ROLE_TAB_MAP`, `window.alert` signout stub |
| `GuidanceExamBank.jsx` | `FEAT-ADM-01` | `ADMISSIONS` | `screen:exam_bank:view` | `exam:config:write`, `exam:question:write`, `exam:revision:publish` | Config schema validation, server-side revision diffing | Client-side question/answer state persistence, `window.alert` |
| `ApplicantExamRunner.jsx` | `FEAT-ADM-02` | `ADMISSIONS` / `STUDENT_PORTAL` | `screen:applicant_exam:view` | `exam:attempt:start`, `exam:attempt:answer`, `exam:attempt:submit` | Server-side timer enforcement, heartbeat autosave, server-side grading | `EXAM_ANSWER_KEYS` client import, Demo Pass/Fail quick-fill in prod |
| `ApplicantReferralSlip.jsx` | `FEAT-ADM-03` | `ADMISSIONS` / `STUDENT_PORTAL` | `screen:referral_slip:view` | `referral:slip:read_own`, `referral:slip:read_any` | Server-verified QR/barcode verification token | Hardcoded `INITIAL_REFERRAL_SLIP` |
| `GuidanceAptitudeResults.jsx` | `FEAT-ADM-04` | `ADMISSIONS` | `screen:aptitude_results:view` | `aptitude:schedule:write`, `aptitude:record:encode` (RPM only), `aptitude:record:read_sensitive`, `aptitude:record:release_faculty` | Server-side CSV parsing & validation, PRC license validation, psychological record audit log | Client-side mock batch upload & unguarded sensitive narrative display |
| `GuidanceLegacyMigration.jsx` | `FEAT-ADM-05` | `ADMISSIONS` | `screen:legacy_migration:view` | `migration:batch:stage`, `migration:batch:approve_evp` | Server-side CSV parser, cryptographic approval signature, relational record promotion | In-memory migration batches |
| `StudentProfileForm.jsx` + `ProfileProgressSidebar.jsx` | `FEAT-STU-01` | `STUDENT_PORTAL` / `REGISTRAR` | `screen:student_profile:view` | `student:profile:write_own`, `student:profile:read_any`, `student:medical:read_restricted`, `student:document:upload`, `student:document:verify` | Real object-storage signed uploads, document verification workflow, segregated medical section permissions | Simulated document upload toggle, hardcoded `completedSteps={[1,2,3,4]}` |
| `RegistrarSubjectSetup.jsx` | `FEAT-CUR-01` | `REGISTRAR` | `screen:subjects:view` | `curriculum:subject:create`, `curriculum:subject:update`, `curriculum:subject:archive` | Prerequisite cycle validation, archive instead of destructive delete if referenced | In-memory `addSubject`/`deleteSubject` |
| `RegistrarCurriculumSetup.jsx` | `FEAT-CUR-02` | `REGISTRAR` | `screen:curriculum:view` | `curriculum:version:draft`, `curriculum:version:approve` | Versioned curriculum snapshots, approval workflow | Overwriting curriculum in place |
| `RegistrarEnrollmentRun.jsx` | `FEAT-ENR-01` | `REGISTRAR` | `screen:enrollment_run:view` | `enrollment:run:create`, `enrollment:run:activate`, `enrollment:run:close` | Term lifecycle transitions, effective date enforcement | Single in-memory active run |
| `RegistrarSectionSetup.jsx` | `FEAT-ENR-02` | `REGISTRAR` | `screen:sections:view` | `enrollment:section:write`, `enrollment:section:assign_faculty`, `enrollment:section:bind_grading_policy` | Faculty FK assignment, room/instructor clash detection, grading policy version assignment | Free-text instructor name without FK |
| `AccountingTuitionSetup.jsx` | `FEAT-FIN-01` | `FINANCE` | `screen:tuition_setup:view` | `finance:tuition_policy:draft`, `finance:tuition_policy:approve` | Versioned tuition policies with effective dates & JSONB applicability rules | `updateAssessmentsInstallmentCharge()` retroactive mutation |
| `StudentClearanceGate.jsx` | `FEAT-ENR-03` | `REGISTRAR` / `FINANCE` / `STUDENT_PORTAL` | `screen:clearance:view` | `clearance:office:<office_code>:decide`, `clearance:override:executive` | Signatory-scoped buttons (each office approves only its own row), automatic financial/PN hold checks | Unrestricted one-click `approveClearance()` ("Approve All") |
| `InterimEvaluationHub.jsx` | `FEAT-ENR-04` | `REGISTRAR` | `screen:interim_evaluation:view` | `enrollment:evaluation:write`, `enrollment:assessment:issue` | New (`WF-001A`) vs. Old (`WF-001B`) student mode, atomic seat reservation, immutable assessment creation, adjustment/re-assessment workflow | Live recalculation mutating previously issued assessments |
| `CashierSeriesManager.jsx` | `FEAT-FIN-02` | `FINANCE` | `screen:receipt_series:view` | `cashier:series:allocate`, `cashier:series:deactivate` | Range overlap prevention, series exhaustion alerts | Fallback auto-generated series (`rs-fallback`) |
| `CashierRegisterPOS.jsx` | `FEAT-FIN-03` | `FINANCE` | `screen:cashier_pos:view` | `cashier:shift:manage`, `cashier:payment:post_enrollment`, `cashier:payment:post_exam`, `cashier:payment:post_pn`, `cashier:receipt:void_request`, `cashier:receipt:void_approve` | Payment-type selector (shared POS for WF-001A/B, WF-002, WF-003), automatic Exam Permit issuance, void/reversal workflow, shift closing report | Hardcoded cadet fallback (`SCMBT-2024-0891`), non-transactional OR increment |
| `RegistrarEnrollmentConfirm.jsx` | `FEAT-ENR-05` | `REGISTRAR` / `STUDENT_PORTAL` | `screen:enrollment_confirm:view` | `enrollment:confirm:execute`, `enrollment:coe:read_own`, `enrollment:coe:read_any` | Backend payment threshold verification, immutable COE snapshot & verification code | Client-only confirmation state |
| `FacultyClassRoster.jsx` | `FEAT-FAC-01` | `FACULTY` / `REGISTRAR` | `screen:faculty_roster:view` | `faculty:roster:read_assigned`, `faculty:permit:verify`, `grading:entry:write_assigned`, `grading:batch:export`, `grading:batch:import`, `grading:final:submit`, `grading:final:post_registrar` | Dynamic section selector, Exam Permit status verification (`WF-002`/`WF-003`), policy-generated grade entry grid, policy-bound CSV/Excel export & validated import, final grade lock & change request | Hardcoded single static BSMT roster table |
| *(New Screen / Tab — WF-003)* | `FEAT-FIN-04` | `FINANCE` / `STUDENT_PORTAL` | `screen:promissory_notes:view` | `finance:pn:request_own`, `finance:pn:review`, `finance:pn:approve`, `finance:pn:mark_default` | Full Promissory Note request, policy check, approval queue, provisional permit linkage, due-date aging | N/A (New) |
| *(New Screen / Tab — Grading Policy)* | `FEAT-CFG-02` | `REGISTRAR` / `ADMIN` | `screen:grading_policies:view` | `config:grading_policy:draft`, `config:grading_policy:approve` | Dynamic grading period count, component & weight builder (100% total validator), version history | N/A (New) |
| `SystemSettings.jsx` | `FEAT-CFG-01` | `ADMIN` | `screen:system_settings:view` | `config:registry:read`, `config:registry:draft`, `config:registry:approve`, `security:rbac:manage`, `audit:logs:read` | Shared Configuration Registry UI, User/Role/Permission admin, Audit Log viewer | Interactive mock role switcher (dev-only) |
| `MainContent.jsx`, `TodoList.jsx`, `CreateClassModal.jsx`, `EnterClassModal.jsx` | `FEAT-DASH-01` (Replacement) | All | `screen:dashboard:view` | Role-scoped summary metrics | Institutional operational dashboard replacing ClassIn widgets | Entire ClassIn dummy classroom/blackboard boilerplate (`Lucy 1400`) |

---

## 5. Database Entity Inventory (PostgreSQL)

All tables include `institution_id UUID NOT NULL REFERENCES institutions(id)` (supporting institutional ownership per Section 4), `created_at TIMESTAMPTZ`, and `updated_at TIMESTAMPTZ` where mutable. Financial and audit ledgers are append-only.

### 5.1 Identity, Access Control & Tenancy (9 Tables)
1. `institutions` — Institution registry (`id`, `code`, `name`, `status`).
2. `users` — Authenticated accounts (`id`, `institution_id`, `email`, `password_hash` / `external_idp_sub`, `display_name`, `account_type`, `is_active`, `mfa_enabled`).
3. `user_sessions` — Active refresh tokens / session revocation tracking (`id`, `user_id`, `token_hash`, `expires_at`, `revoked_at`, `ip_address`).
4. `products` — Licensed/logical product modules (`ADMISSIONS`, `REGISTRAR`, `FINANCE`, `FACULTY`, `STUDENT_PORTAL`, `ADMIN`).
5. `roles` — Institutional roles (`id`, `institution_id`, `code`, `title`, `department`).
6. `permissions` — Atomic permission catalog separated by category (`permission_kind IN ('product', 'screen', 'operation')`, `code`, `description`).
7. `role_permissions` — Many-to-many role-to-permission bindings.
8. `user_roles` — User-to-role assignments with optional ABAC scope (`department_id`, `office_code`, `effective_from`, `effective_to`).
9. `staff_profiles` — Staff-specific attributes (`user_id`, `employee_id`, `department`, `office_code`, `prc_rpm_license_no`).

### 5.2 Shared Configuration Engine (4 Tables)
10. `configuration_schemas` — Registry of approved JSON Schemas per `(config_type, schema_version)` with `json_schema JSONB NOT NULL`.
11. `system_configurations` — Versioned configuration records (`id`, `institution_id`, `config_key`, `config_type`, `scope_type`, `scope_id`, `version_number`, `schema_version`, `definition JSONB`, `approval_status`, `effective_from`, `effective_to`, `supersedes_config_id`, `created_by`, `approved_by`, `approved_at`).
12. `configuration_audit_logs` — Immutable lifecycle log of draft, validate, submit, approve, reject, supersede, and archive events.
13. `audit_logs` — Platform-wide immutable security & business audit trail (replaces narrow `exam_system_audit_logs`).

### 5.3 Students, Biodata & Object Storage Documents (5 Tables)
14. `students` — Master student/cadet identity (`id`, `institution_id`, `user_id`, `student_number`, `applicant_id`, `program_id`, `curriculum_id`, `year_level`, `enrollment_status`).
15. `student_profiles` — Typed core biodata (`student_id`, surname, first/middle/ext name, DOB, place of birth, sex, blood type, contact, addresses, guardian, education summary) + `custom_fields JSONB` + `profile_config_id`.
16. `student_medical_records` — Segregated restricted medical/health attributes (`student_id`, `medical_data_encrypted` / restricted fields, `clearance_flag`, access restricted to medical/authorized personnel).
17. `stored_files` — Object storage metadata (`id`, `institution_id`, `bucket`, `object_key`, `original_filename`, `mime_type`, `byte_size`, `sha256_checksum`, `uploaded_by`, `sensitivity_level`).
18. `student_documents` — 8-document repository bindings (`id`, `student_id`, `document_type_code`, `file_id`, `verification_status`, `verified_by`, `verified_at`, `remarks`).

### 5.4 Admissions, Exam Bank, Aptitude & Legacy Migration (8 Tables — Reconciled from `schema.sql`)
19. `applications` — Freshman/transferee applications (`id`, `institution_id`, `user_id`, `application_number`, `target_program_id`, `shs_strand`, `application_status`).
20. `exams` — Master entrance exams.
21. `exam_revisions` — Immutable published exam snapshots linked to `system_configurations` (`exam_policy_config_id`), excluding answer keys.
22. `exam_answer_keys` — Restricted server-only answer keys (`revision_id`, `answer_keys JSONB`).
23. `exam_attempts` — Timed applicant sessions, frozen `shuffled_item_order JSONB`, `submitted_answers JSONB`, `category_scores JSONB`, typed `total_score NUMERIC(5,2)`, `passed BOOLEAN`.
24. `aptitude_referrals` — Written aptitude referral tracking (`referral_code`, scheduling, `referral_status`, `is_released_to_faculty`, `released_by`).
25. `aptitude_evaluations` — Segregated restricted psychological/RPM records (`referral_id`, `encoded_by_rpm_id`, `rpm_license_snapshot`, `evaluation_mode`, typed psychometric scores, restricted `narrative_evaluation_html`, `admission_recommendation`, conditional endorsement) — split from referral routing metadata for stricter psychological record access control.
26. `legacy_exam_migrations` + `legacy_migration_items` — Header batch (`batch_reference`, `status`, `approved_by_evp_id`, `evp_digital_signature_hash`) plus normalized item rows (fixing the current `schema.sql` index bug on `legacy_exam_migrations`).

### 5.5 Academic Catalog, Enrollment Runs & Sections (9 Tables)
27. `programs` — Degree programs (`code`, `name`, `department`, `is_active`).
28. `subjects` — Subject master list (`id`, `code`, `title`, `lecture_units NUMERIC(4,2)`, `lab_units NUMERIC(4,2)`, `total_units NUMERIC(4,2)`, `is_active`).
29. `subject_prerequisites` — Relational prerequisite & corequisite graph (`subject_id`, `required_subject_id`, `relation_type IN ('prerequisite', 'corequisite')`).
30. `curricula` — Versioned program curricula (`id`, `program_id`, `version_code`, `effective_ay`, `approval_status`, `approved_by`).
31. `curriculum_subjects` — Curriculum mapping (`curriculum_id`, `subject_id`, `year_level`, `semester`).
32. `academic_terms` — Academic years and semesters (`id`, `academic_year`, `term_code`, `start_date`, `end_date`, `status`).
33. `enrollment_runs` — Active enrollment configuration (`id`, `term_id`, `start_at`, `end_at`, `status`).
34. `enrollment_run_offerings` — Offered subjects per enrollment run (`enrollment_run_id`, `subject_id`).
35. `course_sections` + `section_schedules` + `section_slot_quotas` — Sections (`section_code`, `enrollment_run_id`, `subject_id`, `faculty_user_id`, `grading_policy_config_id`, `max_capacity`), normalized meeting days/start-end times/rooms for DB-verified conflict checking, and preferential slot quotas (`priority_tag`, `reserved_slots`).

### 5.6 Clearance, Evaluation & Enrollment Confirmation (5 Tables)
36. `student_clearances` — Per-student, per-term clearance header (`student_id`, `term_id`, `overall_status`).
37. `clearance_signatory_decisions` — Individual office decisions (`clearance_id`, `office_code`, `status`, `decided_by_user_id`, `remarks`, `decided_at`, `UNIQUE(clearance_id, office_code)`).
38. `student_enrollments` — Official enrollment record (`id`, `student_id`, `term_id`, `enrollment_type IN ('new', 'old')`, `status IN ('evaluating', 'assessed', 'paid', 'confirmed', 'dropped')`, `confirmed_by`, `confirmed_at`, `coe_number`, `coe_snapshot JSONB`).
39. `enrollment_section_items` — Individual enrolled subject-section rows (`enrollment_id`, `section_id`, `subject_id`, `units NUMERIC(4,2)`, `status`).
40. `academic_transcript_records` — Historical/completed subject grades referenced by `InterimEvaluationHub` for curriculum audit.

### 5.7 Finance, Cashier POS, Promissory Notes & Exam Permits (9 Tables)
41. `tuition_rate_schedules` — Typed numeric base rates (`id`, `institution_id`, `program_id`, `term_id`, `config_id` -> `TUITION_POLICY`, `tuition_per_unit NUMERIC(12,2)`, `misc_fee NUMERIC(12,2)`, `lab_fee_per_unit NUMERIC(12,2)`, `registration_fee NUMERIC(12,2)`, `installment_charge NUMERIC(12,2)`, `downpayment_rate NUMERIC(5,4)`, `effective_from`, `effective_to`, `status`).
42. `student_assessments` — Immutable issued assessment headers (`id`, `assessment_number`, `enrollment_id`, `student_id`, `term_id`, `tuition_rate_schedule_id`, `policy_config_version`, `payment_plan`, `gross_amount NUMERIC(12,2)`, `discount_amount NUMERIC(12,2)`, `installment_charge NUMERIC(12,2)`, `net_assessment NUMERIC(12,2)`, `status IN ('issued', 'superseded', 'voided')`, `calculation_snapshot JSONB`).
43. `assessment_line_items` — Typed itemized breakdown rows (`assessment_id`, `item_type`, `description`, `quantity`, `unit_amount NUMERIC(12,2)`, `line_total NUMERIC(12,2)`).
44. `receipt_series` — Pre-numbered OR booklets (`id`, `cashier_user_id`, `series_prefix`, `start_number BIGINT`, `end_number BIGINT`, `next_number BIGINT`, `status`, exclusion constraint preventing overlapping ranges).
45. `cashier_shifts` — Open/close shift accountability (`id`, `cashier_user_id`, `opened_at`, `closed_at`, `opening_float NUMERIC(12,2)`, `closing_declared NUMERIC(12,2)`, `status`).
46. `financial_transactions` — Immutable append-only ledger (`id`, `student_id`, `assessment_id`, `shift_id`, `transaction_type IN ('payment', 'reversal', 'adjustment', 'refund')`, `payment_category IN ('enrollment_downpayment', 'enrollment_full', 'exam_payment', 'pn_partial', 'pn_settlement', 'misc_fee')`, `payment_mode`, `amount NUMERIC(12,2)`, `reference_transaction_id`, `posted_by`, `posted_at`, `reason`).
47. `official_receipts` — Issued OR records (`id`, `transaction_id`, `receipt_series_id`, `receipt_number VARCHAR UNIQUE`, `status IN ('issued', 'voided')`, `void_approved_by`, `void_reason`, `receipt_snapshot JSONB`).
48. `promissory_notes` — WF-003 PN records (`id`, `pn_number`, `student_id`, `assessment_id`, `term_id`, `exam_period_code`, `policy_config_id`, `promised_amount NUMERIC(12,2)`, `partial_payment_required NUMERIC(12,2)`, `due_date DATE`, `status IN ('requested', 'approved', 'rejected', 'partially_paid', 'settled', 'defaulted')`, `approved_by`, `approved_at`, `remarks`).
49. `exam_permits` — WF-002 & WF-003 verifiable permits (`id`, `permit_number`, `student_id`, `term_id`, `exam_period_code`, `permit_type IN ('normal', 'promissory_note')`, `transaction_id`, `promissory_note_id`, `status IN ('active', 'revoked', 'expired')`, `issued_at`, `expires_at`, `UNIQUE(student_id, term_id, exam_period_code)` for active permit).

### 5.8 Dynamic Grading Engine (5 Tables — No Fixed Grading Period Columns)
50. `section_grading_assignments` — Binds a section to a specific immutable `GRADING_POLICY` config version (`section_id`, `grading_policy_config_id`, `policy_version_snapshot JSONB`, `locked_at`).
51. `student_period_grades` — One relational row per `(enrollment_section_item_id, period_code)` — **no hardcoded `prelim`/`midterm`/`finals` columns!** Stores `period_code VARCHAR(30)`, `period_order INT`, `component_scores JSONB` (validated against bound policy components), `computed_period_grade NUMERIC(6,2)`, `status IN ('draft', 'submitted', 'locked')`.
52. `student_final_grades` — Strictly typed relational final academic results (`id`, `enrollment_section_item_id UNIQUE`, `student_id`, `subject_id`, `term_id`, `grading_policy_config_id`, `numeric_grade NUMERIC(6,2)`, `grade_point NUMERIC(4,2)`, `letter_grade VARCHAR(10)`, `remark VARCHAR(30)`, `submitted_by`, `submitted_at`, `posted_by_registrar`, `posted_at`, `is_locked BOOLEAN`).
53. `grade_import_batches` — Audit & validation record for CSV/Excel batch uploads (`id`, `section_id`, `grading_policy_config_id`, `file_id`, `row_count`, `error_count`, `validation_report JSONB`, `status`).
54. `grade_change_requests` — Post-lock grade rectification workflow (`final_grade_id`, `previous_values JSONB`, `requested_values JSONB`, `reason`, `requested_by`, `approved_by`, `status`).

---

## 6. Relational vs. JSONB Allocation Matrix

| Domain / Data Element | Storage Strategy | Justification |
|---|---|---|
| User identities, roles, permissions, sessions | **Relational** | Strict FK integrity, indexed auth checks, revocation queries. |
| Student/applicant identities, enrollments, section assignments | **Relational** | Core entity relationships, uniqueness constraints, capacity/seat locking. |
| Subject catalog, prerequisites, curriculum mappings, schedules | **Relational** | Acyclic graph validation, schedule overlap queries, unit sums. |
| Tuition rates, assessment totals, line items, payments, OR numbers, promissory notes, exam permits | **Relational (`NUMERIC(12,2)`)** | Exact decimal financial math, `SELECT ... FOR UPDATE` OR locking, audit-safe ledger queries. |
| Individual student period grades & final grades | **Relational (row-per-period + typed final columns)** | Supports N configurable grading periods without fixed columns while keeping transcripts, GPA, and prerequisites SQL-queryable. |
| Uploaded photos, 8-doc biodata files, CSV imports, PDF archives | **Object Storage + Relational Metadata (`stored_files`)** | Avoids DB bloat; supports checksums, MIME scanning, and short-lived signed URLs. |
| Configuration Engine definitions (grading periods/weights, tuition applicability rules, PN eligibility criteria, clearance office rules, biodata form schema) | **Validated `JSONB` (`system_configurations.definition`)** | Institution-configurable parameters validated against `configuration_schemas` JSON Schema; zero executable code. |
| Grading component raw sub-scores per period (`component_scores`) | **Validated `JSONB`** | Component keys vary by bound `GRADING_POLICY` version (e.g., Quizzes, Sea Project, Practical Exam); validated strictly on write against that version. |
| Immutable historical snapshots (`calculation_snapshot`, `receipt_snapshot`, `coe_snapshot`, `policy_version_snapshot`, `shuffled_item_order`) | **Immutable `JSONB`** | Guarantees historical documents and reprints render identically even after newer policies are published. |
| Exam questions & server-side answer keys (`exam_revisions.questions`, `exam_answer_keys.answer_keys`) | **Separate `JSONB` tables** | Keeps variable multiple-choice structures clean while isolating answer keys in a server-restricted table. |

---

## 7. Shared Configuration Registry

Every configurable business policy uses the shared `system_configurations` framework:

- **Standard Attributes:** `id`, `config_key`, `config_type`, `institution_id`, `scope_type` (`institution`, `program`, `department`, `term`, `section`), `scope_id`, `version_number`, `schema_version`, `definition (JSONB)`, `approval_status` (`draft`, `pending_approval`, `approved`, `superseded`, `archived`), `effective_from`, `effective_to`, `supersedes_config_id`, `created_by`, `approved_by`, `approved_at`, plus `configuration_audit_logs`.
- **Validation & Safety Rules:**
  1. Server validates `definition` against the registered JSON Schema in `configuration_schemas` before saving or approving.
  2. **No executable code in JSONB:** Only declarative keys, numeric constants, enumerations, and approved rule-operator IDs are permitted (never JS/SQL expressions or `eval`).
  3. **Immutability on Approval:** Once `approval_status = 'approved'`, `definition` cannot be mutated. Any change creates `version_number + 1` referencing `supersedes_config_id`, preserving all historical FK bindings.

| Config Type | Scope | Schema Key Rules & Validations | Consuming Workflows |
|---|---|---|---|
| `GRADING_POLICY` | Institution / Program / Term / Section | `periods[]` (count >= 1, ordered codes, period weights sum to `100.00`), per-period `components[]` (weights sum to `100.00`), `transmutation_table[]`, `passing_grade`, `rounding_mode`. | `WF-007` (Grade forms, batch export/import, final grade calc) |
| `TUITION_POLICY` | Institution / Program / Term | Declarative applicability rules (year level, transferee/returning, unit brackets, lab fee flags, installment schedule percentages, surcharge eligibility). Numeric base amounts remain in `tuition_rate_schedules`. | `WF-005`, `WF-001A`, `WF-001B` |
| `PROMISSORY_NOTE_POLICY` | Institution / Term | Eligible exam periods, max outstanding balance or % cap, required partial payment %, max active PNs per term, default grace days, required approver role(s). | `WF-003` |
| `EXAM_PERMIT_POLICY` | Institution / Term | Required cumulative payment % per exam period (`WF-002`), provisional permit validity window for approved PNs (`WF-003`). | `WF-002`, `WF-003`, `WF-007` |
| `CLEARANCE_POLICY` | Institution / Program / Term | Required signatory `office_code[]` list, automatic hold rules (e.g., overdue PN, unpaid prior balance, missing documents), override authority rule. | `WF-001B` |
| `EXAM_BANK_POLICY` | Institution / Admissions | Format (`official_100` / `demo_10`), time limit seconds, overall passing %, max retakes, category quotas & per-category cutoffs. | `SWF-01`, `SWF-02` |
| `BIODATA_FORM_POLICY` | Institution / Program | Required profile fields, required document types for the 8-document repository, accepted MIME types & max file sizes. | `WF-001A` (`StudentProfileForm`) |
| `PREFERENTIAL_SLOT_POLICY` | Institution / Term | Priority tags (`Scholars`, `Varsity`, `Corps Officers`), reservation release cutoff date before open enrollment. | `WF-005`, `WF-001A`, `WF-001B` |
| `RECEIPT_SERIES_POLICY` | Institution / Finance | OR prefix pattern, low-balance warning threshold, void/reversal dual-approval threshold. | `WF-006` |

---

## 8. Entity Relationship Diagrams

### 8.1 Identity, Access Control & Shared Configuration Engine

```mermaid
erDiagram
    institutions ||--o{ users : owns
    institutions ||--o{ roles : defines
    institutions ||--o{ system_configurations : owns
    users ||--o{ user_sessions : authenticates
    users ||--o{ user_roles : assigned
    users ||--o| staff_profiles : extends
    roles ||--o{ user_roles : granted_to
    roles ||--o{ role_permissions : grants
    permissions ||--o{ role_permissions : mapped_in
    products ||--o{ permissions : scopes

    configuration_schemas ||--o{ system_configurations : validates
    system_configurations ||--o{ system_configurations : supersedes
    system_configurations ||--o{ configuration_audit_logs : records
    users ||--o{ system_configurations : creates_or_approves
    users ||--o{ audit_logs : performs
```

### 8.2 Academic Catalog, Enrollment, Clearance & Dynamic Grading

```mermaid
erDiagram
    programs ||--o{ curricula : versions
    curricula ||--o{ curriculum_subjects : contains
    subjects ||--o{ curriculum_subjects : mapped_in
    subjects ||--o{ subject_prerequisites : requires

    academic_terms ||--o{ enrollment_runs : opens
    enrollment_runs ||--o{ enrollment_run_offerings : offers
    subjects ||--o{ enrollment_run_offerings : included_in
    enrollment_runs ||--o{ course_sections : schedules
    subjects ||--o{ course_sections : taught_in
    users ||--o{ course_sections : instructs
    course_sections ||--o{ section_schedules : meets_at
    course_sections ||--o{ section_slot_quotas : reserves

    students ||--o{ student_clearances : requires
    student_clearances ||--o{ clearance_signatory_decisions : decided_by_office
    students ||--o{ student_enrollments : enrolls_in
    academic_terms ||--o{ student_enrollments : for_term
    student_enrollments ||--o{ enrollment_section_items : registers
    course_sections ||--o{ enrollment_section_items : holds

    system_configurations ||--o{ section_grading_assignments : defines_policy
    course_sections ||--o| section_grading_assignments : bound_to
    enrollment_section_items ||--o{ student_period_grades : tracks_per_period
    enrollment_section_items ||--o| student_final_grades : produces_final
    course_sections ||--o{ grade_import_batches : imports
    student_final_grades ||--o{ grade_change_requests : rectifies
```

### 8.3 Finance, Cashier POS, Promissory Notes & Exam Permits

```mermaid
erDiagram
    programs ||--o{ tuition_rate_schedules : priced_by
    system_configurations ||--o{ tuition_rate_schedules : governed_by
    student_enrollments ||--o{ student_assessments : billed_via
    tuition_rate_schedules ||--o{ student_assessments : snapshot_from
    student_assessments ||--o{ assessment_line_items : itemized_as

    users ||--o{ receipt_series : allocated_to
    users ||--o{ cashier_shifts : operates
    student_assessments ||--o{ financial_transactions : settled_by
    cashier_shifts ||--o{ financial_transactions : collected_in
    financial_transactions ||--o| official_receipts : issues
    receipt_series ||--o{ official_receipts : numbers

    student_assessments ||--o{ promissory_notes : deferred_by
    system_configurations ||--o{ promissory_notes : validated_by
    financial_transactions ||--o| exam_permits : unlocks_normal
    promissory_notes ||--o| exam_permits : unlocks_provisional
    students ||--o{ exam_permits : holds
```

### 8.4 Admissions, Exam Bank, Aptitude & Student Documents

```mermaid
erDiagram
    applications ||--o{ exam_attempts : takes
    exams ||--o{ exam_revisions : versions
    exam_revisions ||--|| exam_answer_keys : server_only_keys
    exam_revisions ||--o{ exam_attempts : delivered_as
    applications ||--o| aptitude_referrals : referred_to
    aptitude_referrals ||--o| aptitude_evaluations : restricted_rpm_record
    legacy_exam_migrations ||--o{ legacy_migration_items : contains

    applications ||--o| students : matriculates_to
    students ||--|| student_profiles : has_biodata
    students ||--o| student_medical_records : restricted_health
    students ||--o{ student_documents : submits
    stored_files ||--o{ student_documents : backs
```

---

## 9. API Inventory (Versioned REST `/api/v1`)

All write endpoints require authenticated JWT + backend permission validation + `Idempotency-Key` header on financial/state-transition commands.

### 9.1 Auth, RBAC & Shared Configuration Engine
| Method | Endpoint | Permission / Rule | Purpose |
|---|---|---|---|
| `POST` | `/api/v1/auth/login` | Public | Authenticate user, issue short-lived JWT + HttpOnly refresh cookie. |
| `POST` | `/api/v1/auth/refresh` | Refresh Cookie | Rotate session token. |
| `POST` | `/api/v1/auth/logout` | Authenticated | Revoke active session in `user_sessions`. |
| `GET` | `/api/v1/auth/me` | Authenticated | Return identity, assigned products, screens, operation permissions, and office/department scopes. |
| `GET` | `/api/v1/configs` | `config:registry:read` | Filter configs by `config_type`, `scope`, `approval_status`. |
| `POST` | `/api/v1/configs` | `config:registry:draft` | Create draft config version; validates `definition` against `configuration_schemas`. |
| `POST` | `/api/v1/configs/:id/approve` | `config:registry:approve` | Approve config, supersede prior version, write `configuration_audit_logs`. |
| `GET` | `/api/v1/audit-logs` | `audit:logs:read` | Query immutable security & operational audit records. |

### 9.2 Academic Catalog & Enrollment Setup (WF-004 & WF-005)
| Method | Endpoint | Permission | Purpose |
|---|---|---|---|
| `GET/POST` | `/api/v1/subjects` | `screen:subjects:view` / `curriculum:subject:create` | List/search and create subjects with prerequisites. |
| `PATCH` | `/api/v1/subjects/:id` | `curriculum:subject:update` | Update or archive subject (validates acyclic prerequisite graph). |
| `GET/POST` | `/api/v1/curricula` | `screen:curriculum:view` / `curriculum:version:draft` | List or create draft curriculum version. |
| `POST` | `/api/v1/curricula/:id/approve` | `curriculum:version:approve` | Lock & approve curriculum version. |
| `GET/POST` | `/api/v1/enrollment-runs` | `screen:enrollment_run:view` / `enrollment:run:create` | Manage term enrollment runs and offered subjects. |
| `POST` | `/api/v1/enrollment-runs/:id/activate` | `enrollment:run:activate` | Activate enrollment run for active term. |
| `GET/POST/PATCH` | `/api/v1/sections` | `screen:sections:view` / `enrollment:section:write` | CRUD sections, schedules, preferential slots, faculty assignment, and grading policy binding. |

### 9.3 Enrollment, Clearance, Evaluation & COE (WF-001A & WF-001B)
| Method | Endpoint | Permission | Purpose |
|---|---|---|---|
| `GET/PUT` | `/api/v1/students/:id/profile` | `student:profile:write_own` or `read_any` | Read/update biodata (excludes restricted medical fields unless authorized). |
| `GET/PUT` | `/api/v1/students/:id/medical` | `student:medical:read_restricted` | Segregated medical record endpoint. |
| `POST` | `/api/v1/files/presign-upload` | Authenticated + upload perm | Issue short-lived object-storage upload URL + register `stored_files`. |
| `GET` | `/api/v1/clearances` | `screen:clearance:view` | List student clearances (scoped to student or authorized staff). |
| `POST` | `/api/v1/clearances/:id/decisions/:officeCode` | `clearance:office:<office>:decide` | Record office-specific clearance decision (server verifies actor's office scope). |
| `GET` | `/api/v1/evaluations/:studentId` | `screen:interim_evaluation:view` | Fetch curriculum audit, past grades, eligible offered subjects, and clearance status. |
| `POST` | `/api/v1/enrollments/:id/sections` | `enrollment:evaluation:write` | Validate schedule conflict & lock preferential/general seat capacity atomically. |
| `POST` | `/api/v1/enrollments/:id/assess` | `enrollment:assessment:issue` | Generate immutable `student_assessments` + `assessment_line_items` from active approved tuition schedule. |
| `POST` | `/api/v1/enrollments/:id/confirm` | `enrollment:confirm:execute` | Verify payment criteria server-side, set enrollment `confirmed`, and freeze COE snapshot. |

### 9.4 Finance, Cashier POS, Promissory Notes & Exam Permits (WF-002, WF-003, WF-006)
| Method | Endpoint | Permission | Purpose |
|---|---|---|---|
| `GET/POST` | `/api/v1/finance/tuition-schedules` | `screen:tuition_setup:view` / `finance:tuition_policy:draft` | Create/view versioned tuition schedules (never mutates issued assessments). |
| `POST` | `/api/v1/finance/tuition-schedules/:id/approve` | `finance:tuition_policy:approve` | Approve new tuition schedule version. |
| `GET/POST` | `/api/v1/cashier/receipt-series` | `screen:receipt_series:view` / `cashier:series:allocate` | Allocate non-overlapping OR series to cashiers. |
| `POST` | `/api/v1/cashier/shifts/open` & `/close` | `cashier:shift:manage` | Open/close cashier shift with reconciliation summary. |
| `POST` | `/api/v1/cashier/payments` | `cashier:payment:post_*` | Single transactional endpoint for Enrollment, Exam Payment (`WF-002`), and PN payment (`WF-003`): locks `receipt_series` row (`FOR UPDATE`), consumes OR number, inserts immutable `financial_transactions` + `official_receipts`, and issues `exam_permits` when threshold is met. |
| `POST` | `/api/v1/cashier/receipts/:id/void-request` & `/approve` | `cashier:receipt:void_request` / `void_approve` | Approved reversal/void procedure posting offsetting ledger entry. |
| `POST` | `/api/v1/finance/promissory-notes` | `finance:pn:request_own` or `finance:pn:review` | Submit PN request validated against `PROMISSORY_NOTE_POLICY`. |
| `POST` | `/api/v1/finance/promissory-notes/:id/decide` | `finance:pn:approve` | Approve/reject PN; issues provisional `exam_permits` (or awaits required partial payment at POS). |
| `GET` | `/api/v1/exam-permits/verify` | `faculty:permit:verify` | Verify student permit status (`normal`, `promissory_note`, `none`) for section + exam period. |

### 9.5 Professor Grading & Roster Operation (WF-007)
| Method | Endpoint | Permission | Purpose |
|---|---|---|---|
| `GET` | `/api/v1/faculty/sections` | `screen:faculty_roster:view` | Return sections assigned to authenticated faculty user (or all for Registrar). |
| `GET` | `/api/v1/sections/:id/roster` | `faculty:roster:read_assigned` | Return enrolled masterlist, released aptitude summary (only if `is_released_to_faculty = true`), and live Exam Permit verification flags. |
| `GET` | `/api/v1/sections/:id/grading-schema` | `faculty:roster:read_assigned` | Return bound `GRADING_POLICY` version definition for dynamic grade-entry UI rendering. |
| `PUT` | `/api/v1/sections/:id/grades/periods/:periodCode` | `grading:entry:write_assigned` | Save/validate period component scores against bound policy version. |
| `GET` | `/api/v1/sections/:id/grades/export-template` | `grading:batch:export` | Generate CSV/XLSX template stamped with `section_id`, `grading_policy_config_id`, `policy_version`, and enrolled masterlist. |
| `POST` | `/api/v1/sections/:id/grades/import` | `grading:batch:import` | Validate uploaded file against exact policy version & enrolled masterlist before transactional upsert. |
| `POST` | `/api/v1/sections/:id/grades/submit-final` | `grading:final:submit` | Compute, validate, and lock typed `student_final_grades`. |
| `POST` | `/api/v1/grades/:finalGradeId/change-requests` | `grading:entry:write_assigned` / `grading:final:post_registrar` | Formal post-lock grade rectification workflow. |

### 9.6 Admissions, Exam Bank, Aptitude & Legacy Migration (SWF-01 to SWF-05)
| Method | Endpoint | Permission | Purpose |
|---|---|---|---|
| `GET/POST` | `/api/v1/exams/:id/revisions` & `/:revId/publish` | `exam:config:write` / `exam:revision:publish` | Manage exam revisions; store answer keys only in `exam_answer_keys`. |
| `POST` | `/api/v1/exam-attempts/start` & `/:id/submit` | `exam:attempt:start` / `submit` | Serve shuffled questions (never keys), enforce 90m server expiry, score server-side, trigger referral if retakes exhausted. |
| `GET` | `/api/v1/aptitude/referrals` & `POST /:id/schedule` | `screen:aptitude_results:view` | Manage written aptitude testing queue. |
| `POST` | `/api/v1/aptitude/referrals/:id/evaluation` | `aptitude:record:encode` (RPM verified) | Encode restricted psychological evaluation; separate `POST /:id/release-faculty` for Guidance Head. |
| `POST` | `/api/v1/migrations/batches` & `/:id/evp-decision` | `migration:batch:stage` / `migration:batch:approve_evp` | Stage CSV/manual historical records and execute EVP approval. |

---

## 10. Incremental Migration Sequence

No "big-bang" rewrite. Each phase delivers database migrations, backend APIs, frontend `src/services/*` replacement for that domain, and automated integration tests before advancing.

| Phase | Domain Scope | Deliverables & Mock-Store Replacement | Exit Gate Verification |
|---|---|---|---|
| **Phase 0: Platform Foundation** | AuthN/AuthZ, Tenancy, Shared Configuration Engine, Object Storage, Audit Logs | Migration `0001_core_auth_config_files.sql`; Backend scaffolding; JWT/session auth; RBAC/ABAC middleware; JSON Schema validator; `src/services/apiClient.js`; replace mock role switcher with real login & `/auth/me`. Isolate `examMockData.js` behind explicit `VITE_DEV_SEED` dev-only scripts (never prod data). | Integration tests pass for login, session refresh/revoke, 403 negative permission checks, config schema rejection, and config version immutability. |
| **Phase 1: Curriculum & Enrollment Setup (`WF-004`, `WF-005`)** | Subjects, Curricula, Terms, Enrollment Runs, Sections | Migration `0002_academic_catalog_sections.sql`; APIs + `src/services/academicService.js`; migrate `RegistrarSubjectSetup`, `RegistrarCurriculumSetup`, `RegistrarEnrollmentRun`, `RegistrarSectionSetup` off `examMockData.js`. | Persistence verified after browser refresh; cyclic prerequisites rejected; section schedule & capacity constraints enforced in DB. |
| **Phase 2: Finance, Cashier POS & Exam Permits (`WF-005`, `WF-006`, `WF-002`, `WF-003`)** | Tuition Schedules, Assessments, OR Series, Cashier Shifts, POS, Promissory Notes, Exam Permits | Migration `0003_finance_cashier_pn_permits.sql`; APIs + `src/services/financeService.js`; migrate `AccountingTuitionSetup` (removing retroactive mutation), `CashierSeriesManager`, `CashierRegisterPOS` (shared payment types); add Promissory Note approval workflow. | Concurrency test proves zero duplicate OR numbers under parallel requests; tuition policy change leaves issued assessments unchanged; rollback test verifies atomic failure; PN rules validated via Config Engine. |
| **Phase 3: New & Old Student Enrollment (`WF-001A`, `WF-001B`)** | Biodata, Object-Storage Docs, 5-Office Clearance, Interim Evaluation, COE | Migration `0004_students_clearance_enrollment.sql`; APIs + `src/services/enrollmentService.js`; migrate `StudentProfileForm`, `StudentClearanceGate`, `InterimEvaluationHub`, `RegistrarEnrollmentConfirm`. | Signatory-scoped clearance auth verified (non-signatory 403); medical fields restricted; 8-document uploads stored in object storage; COE requires verified payment. |
| **Phase 4: Professor Grading & Permit Verification (`WF-007`)** | Dynamic Grading Policies, Section Policy Binding, Permit Verification, Batch Export/Import, Final Grades | Migration `0005_dynamic_grading.sql`; APIs + `src/services/gradingService.js`; extend `FacultyClassRoster` with permit status verification, policy-driven grade entry, and batch template export/import. | Dynamic N-period grading policy validates 100% weight totals; batch import rejects mismatched policy version; final grades stored in typed relational columns; historical policy edits do not alter prior terms. |
| **Phase 5: Admissions, Exam Bank, Aptitude & Migration (`SWF-01..05`)** | Reconcile `database/schema.sql`, Server-Side Exam Grading, RPM Privacy, EVP Migration | Migration `0006_admissions_exams_migration.sql` (fixes `idx_legacy_migrations_status` and splits `aptitude_evaluations`); migrate `GuidanceExamBank`, `ApplicantExamRunner` (removing client answer keys), `ApplicantReferralSlip`, `GuidanceAptitudeResults`, `GuidanceLegacyMigration`. | Network payload test confirms zero answer keys sent to applicant browser; server-side timer & retake limits enforced; psychological narrative blocked for unauthorized roles. |
| **Phase 6: Decommission Mock Store & Legacy Cleanup** | Operational Dashboard, Retire `examMockData.js` & ClassIn Boilerplate | Replace `MainContent`, `TodoList`, `CreateClassModal`, `EnterClassModal`, unused `src/App.css`, and duplicate `EXECUTION_SPEC_*.md` files; remove `examMockData.js` from production build bundle (move dev fixtures to `scripts/seed-dev.*`). | Production bundle contains zero mock data exports; full E2E regression suite passes across WF-001A through WF-007. |

---

## 11. Security Implementation Plan

1. **Authentication & Session Hygiene:**
   - Replace `SYSTEM_ROLES` client-side mock switching with password/SSO authentication (`Argon2id` password hashing, short-lived signed JWT access tokens + `HttpOnly`, `Secure`, `SameSite=Lax` refresh cookies tracked in `user_sessions`).
   - Disable any demo role impersonation in production builds (`NODE_ENV=production`).
2. **Three-Tier Backend Authorization (RBAC + ABAC):**
   - **Product Access:** Checked first (`hasProduct(user, 'FINANCE')`).
   - **Screen Access:** Controls UI route visibility and read-only view endpoints (`screen:tuition_setup:view`).
   - **Operation Permission + Record Scope (ABAC):** Enforced on every mutating or sensitive endpoint:
     - Students access only their own `student_id` records (`record.student_id === actor.student_id`).
     - Clearance officers decide only for their assigned `office_code`.
     - Faculty view rosters, permits, and enter grades only for sections where `course_sections.faculty_user_id === actor.user_id`.
     - Cashiers post receipts only against their own active `cashier_shifts` and assigned `receipt_series`.
3. **Sensitive Medical & Psychological Data Isolation:**
   - Separate tables (`student_medical_records`, `aptitude_evaluations`) with dedicated permissions (`student:medical:read_restricted`, `aptitude:record:read_sensitive`).
   - Application-level envelope encryption (AES-256-GCM via KMS/managed key) for narrative psychological notes and medical disclosures.
   - Faculty rosters receive only a boolean/summary release flag when `is_released_to_faculty = TRUE` — never raw clinical narratives unless explicitly authorized.
   - Every read of a medical or psychological record writes an entry to `audit_logs`.
4. **Examination Integrity:**
   - `exam_answer_keys` is accessible only to the server-side grading service; zero answer keys in any client API response or frontend bundle.
   - `ApplicantExamRunner` submits answers to server; server validates `NOW() <= expires_at` and computes scores atomically.
5. **Financial Integrity & Non-Repudiation:**
   - `student_assessments`, `financial_transactions`, and `official_receipts` are immutable; no `UPDATE`/`DELETE` on posted monetary amounts (enforced via DB triggers/permissions).
   - OR issuance executes inside a `SERIALIZABLE` or row-locked (`SELECT ... FOR UPDATE` on `receipt_series`) transaction.
   - Reversals/voids require a separate authorized approver and append an offsetting ledger transaction referencing the original ID.
6. **File Upload Security:**
   - Client uploads directly to private Object Storage buckets via short-lived presigned URLs; backend enforces MIME allowlist, file size ceiling, SHA-256 checksum, and short-lived presigned download URLs after ABAC authorization.

---

## 12. Acceptance Test Plan

Automated tests (Vitest / Supertest / Playwright + ephemeral PostgreSQL test database) must pass at each phase gate:

| Test Category | ID | Verification Scenario | Pass Criteria |
|---|---|---|---|
| **DB Constraints** | `AT-DB-01` | Insert duplicate `receipt_number`, overlapping `receipt_series`, negative `tuition_per_unit`, or cyclic `subject_prerequisites`. | Database rejects with constraint violation; API returns structured `409`/`422`. |
| **Transaction Rollback** | `AT-TX-01` | Simulate failure midway through `POST /api/v1/cashier/payments` (after OR consumption, before ledger/permit write). | Entire transaction rolls back; `receipt_series.next_number` is unchanged; no orphan OR or permit exists. |
| **OR Concurrency** | `AT-TX-02` | Dispatch 20 concurrent payment requests on the same cashier's `receipt_series`. | Exactly 20 distinct sequential OR numbers issued; zero gaps or duplicates. |
| **Finance Immutability** | `AT-FIN-01` | Issue assessment under Tuition Policy v1 (`installment_charge = 500`), then approve Tuition Policy v2 (`installment_charge = 750`). | Existing assessment remains `500` with unchanged balance; newly issued assessment uses `750`. |
| **Promissory Note & Permits** | `AT-FIN-02` | Request PN exceeding policy cap (rejected); request eligible PN -> approve -> verify provisional permit on `FacultyClassRoster`; test normal exam payment -> verify normal permit. | Policy engine enforces criteria; Faculty Roster displays exact permit type (`Normal` vs `Promissory Note`) and blocks unpermitted students. |
| **Config Versioning** | `AT-CFG-01` | Submit invalid `GRADING_POLICY` (weights total 95% or containing script string), then submit valid v1 (100%), approve, attempt direct `PUT` mutation, then create v2. | Invalid schema rejected (`422`); approved v1 is immutable (`409`); v2 created with `supersedes_config_id = v1.id`; historical section keeps v1 binding. |
| **Dynamic Grading & Batch Import** | `AT-GRD-01` | Configure 3-period policy for Section A and 4-period policy for Section B; export templates; upload Section A template to Section B; upload valid template to Section A; submit final grades. | Forms dynamically match period count; mismatched policy import rejected; valid import persists per-period rows and typed relational `student_final_grades`. |
| **Permission Enforcement** | `AT-SEC-01` | Negative auth matrix: Cadet calls tuition approve (`403`), Registrar calls Library clearance (`403`), Faculty requests unassigned section roster (`403`), Non-RPM requests psychological narrative (`403`), Applicant inspects exam payload (no `correctChoiceId` / `answer_keys`). | Every unauthorized call returns `403 Forbidden` and logs an audit event; zero answer key leakage. |
| **Persistence Across Refresh** | `AT-E2E-01` | Complete WF-004 -> WF-005 -> WF-001B -> WF-002 -> WF-007 end-to-end in browser, hard-reload (`F5`) after every step. | All records, ORs, permits, COE, and final grades persist identically from PostgreSQL after reload. |
| **Dev Seed Isolation** | `AT-ENV-01` | Run production build (`npm run build`) and verify database seed runner with `NODE_ENV=production`. | Production bundle has zero mock-store imports; dev seed script refuses execution in production environment. |

---

## 13. Decisions Requiring Institutional Approval (Before Implementation)

Per Section 10, unconfirmed institutional business rules must **not** be altered or assumed. Please review and sign off on each item prior to starting the corresponding migration phase:

| Decision ID | Domain / Workflow | Open Question Requiring Institutional Sign-Off | Impacts Phase |
|---|---|---|---|
| **DEC-01** | **Tenancy & Scope** | **CONFIRMED: Multi-Campus.** Implemented via `institutions` -> `campuses` with composite `(institution_id, campus_id)` FKs, campus-isolated OR series, campus-scoped enrollment runs, and campus-scoped RBAC/ABAC in `database/migrations/0001`–`0009`. | Phase 0 (Resolved) |
| **DEC-02** | **Authentication Provider** | Should accounts use Bolt Cloud email/password + MFA, institutional SSO (Google Workspace / Microsoft Entra ID OIDC), or hybrid (SSO for staff, local credentials for applicants/cadets)? | Phase 0 |
| **DEC-03** | **Hosting, DB & Storage Target** | **CONFIRMED (Initial Build): GitHub -> Bolt.new / Bolt Cloud** (built-in PostgreSQL, Auth, Edge/API Functions, and private Storage buckets). Full PostgreSQL 15+ migrations and Bolt Cloud setup guide created under `database/migrations/`, `database/seeds/`, and `database/README_BOLT_CLOUD_DATABASE.md`. | Phase 0 (Resolved) |
| **DEC-04** | **Tuition & Assessment Reversal Rules** (`WF-006`) | Who is authorized to approve Official Receipt voids, assessment adjustments, and refunds (e.g., Accounting Officer + Comptroller dual sign-off)? What is the maximum void window (same shift only vs. next business day)? | Phase 2 |
| **DEC-05** | **Promissory Note Policy Rules** (`WF-003`) | Define the initial approved `PROMISSORY_NOTE_POLICY`: eligible exam periods, minimum partial payment percentage (if any), maximum deferred amount, max PNs allowed per student per term, default grace period, and exact approver role(s). | Phase 2 |
| **DEC-06** | **Exam Permit Thresholds** (`WF-002`) | Confirm the exact payment schedule percentages required to unlock each examination period's Normal Exam Permit (e.g., Prelim/Midterm/Pre-Final/Final percentages or flat installment rules). | Phase 2 |
| **DEC-07** | **Clearance Signatories & Override Authority** (`WF-001B`) | Confirm the authoritative list of clearance offices (currently 5 in prototype: Library, Accounting, Student Affairs/Corps, Laboratory, Registrar), which role signs each office, and whether Executive VP / Registrar has emergency override authority. | Phase 3 |
| **DEC-08** | **Default Grading Policy & Scale** (`WF-007`) | Confirm initial institutional `GRADING_POLICY` defaults (number of periods, transmutation scale — e.g., 1.00–5.00 Philippine collegiate scale vs. percentage, passing cutoff, INC/DRP handling) and post-lock grade change approvers (Dean + Registrar). | Phase 4 |
| **DEC-09** | **Data Privacy (RA 10173) & Clinical Access** (`SWF-04`, `WF-001A`) | Confirm exact roles permitted to view student medical records and RPM psychological narratives, retention periods for applicant documents/exam recordings, and whether faculty may see qualitative aptitude recommendations or only readiness status. | Phase 3 & 5 |
| **DEC-10** | **Legacy Dashboard (`home`) Replacement** | Confirm the target role-specific widgets for the `Dashboard` (`home`) landing view once the obsolete ClassIn classroom prototype (`MainContent`, `TodoList`, `CreateClassModal`, `EnterClassModal`) is retired. | Phase 6 |
