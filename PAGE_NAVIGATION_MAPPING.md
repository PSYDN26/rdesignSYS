# NAVIS EIMS — Page Navigation Mapping (`PAGE_NAVIGATION_MAPPING.md`)

Complete inventory of every existing application page, its stable `page_key`, legacy `tab_id` (internal implementation reference), target V2.0 `feature_id`, screen permission, and authorized roles.

| `page_key` | Internal `tab_id` | Feature ID | Component | User-Facing Label(s) | Screen Permission | Authorized Roles | Access Location |
|---|---|---|---|---|---|---|---|
| `portal.dashboard` | `home` | `FEAT-DASH-01` | `MainContent` + `TodoList` | Dashboard | `screen:dashboard:view` | `registrar`, `accounting_officer`, `cashier`, `executive_vp` | Root Menu |
| `registrar.subjects` | `gate-7` | `FEAT-CUR-01` | `RegistrarSubjectSetup` | Subjects | `screen:subjects:view` | `registrar`, `evaluator` | `Curriculum › Subjects` |
| `registrar.curriculum` | `gate-8` | `FEAT-CUR-02` | `RegistrarCurriculumSetup` | Builder | `screen:curriculum:view` | `registrar`, `evaluator` | `Curriculum › Builder` |
| `registrar.enrollment_runs` | `gate-9` | `FEAT-ENR-01` | `RegistrarEnrollmentRun` | Runs | `screen:enrollment_runs:view` | `registrar`, `evaluator` | `Enrollment › Runs` / `Scheduling › Runs` |
| `registrar.sections` | `gate-10` | `FEAT-ENR-02` | `RegistrarSectionSetup` | Sections | `screen:sections:view` | `registrar`, `evaluator` | `Enrollment › Sections` / `Scheduling › Sections` |
| `accounting.tuition` | `gate-11` | `FEAT-FIN-01` | `AccountingTuitionSetup` | Tuition | `screen:tuition:view` | `accounting_officer`, `cadet` | Root (`accounting_officer`), `Finance › Tuition` (`cadet`) |
| `enrollment.clearance` | `gate-12` | `FEAT-ENR-03` | `StudentClearanceGate` | Clearance | `screen:clearance:view` | `registrar`, `evaluator`, `cashier`, `cadet` | `Enrollment › Clearance` / Root (`evaluator`) / `Verification › Clearance` (`cashier`) |
| `enrollment.evaluation` | `gate-13` | `FEAT-ENR-04` | `InterimEvaluationHub` | Evaluation / Assessment | `screen:evaluation:view` | `registrar`, `evaluator`, `accounting_officer`, `cashier`, `cadet` | Root (`evaluator`, `accounting_officer`), `Enrollment` (`registrar`, `cadet`), `Verification` (`cashier`) |
| `cashier.receipt_series` | `gate-14a` | `FEAT-FIN-02` | `CashierSeriesManager` | Series | `screen:receipt_series:view` | `registrar`, `cashier` | `Cashiering › Series` (`registrar`), Root (`cashier`) |
| `cashier.pos` | `gate-14b` *(alias `gate-14`)* | `FEAT-FIN-03` | `CashierRegisterPOS` | Payments / Receipts | `screen:cashier_pos:view` | `registrar`, `accounting_officer`, `cashier`, `cadet` | `Cashiering › Payments` (`registrar`), Root (`accounting_officer`, `cashier`), `Finance › Receipts` (`cadet`) |
| `registrar.enrollment_confirm` | `gate-15` | `FEAT-ENR-05` | `RegistrarEnrollmentConfirm` | Confirmation / COE | `screen:enrollment_confirm:view` | `registrar`, `cadet` | `Enrollment › Confirmation` / `Enrollment › COE` |
| `guidance.exam_bank` | `exam-bank` | `FEAT-ADM-01` | `GuidanceExamBank` | Exam Bank | `screen:exam_bank:view` | `guidance` | `Exams › Exam Bank` |
| `guidance.applicant_exam` | `applicant-exam` | `FEAT-ADM-02` | `ApplicantExamRunner` | Exam Runner | `screen:applicant_exam:view` | `guidance` | `Exams › Exam Runner` |
| `guidance.referral_slip` | `referral-slip` | `FEAT-ADM-03` | `ApplicantReferralSlip` | Referrals | `screen:referral_slip:view` | `guidance` | Root Menu |
| `guidance.aptitude_results` | `aptitude-results` | `FEAT-ADM-04` | `GuidanceAptitudeResults` | Aptitude | `screen:aptitude_results:view` | `guidance` | Root Menu |
| `guidance.legacy_migration` | `legacy-migration` | `FEAT-ADM-05` | `GuidanceLegacyMigration` | Migration | `screen:legacy_migration:view` | `executive_vp` | Root Menu |
| `faculty.roster` | `faculty-roster` | `FEAT-FAC-01` | `FacultyClassRoster` | Rosters | `screen:faculty_roster:view` | `registrar`, `evaluator`, `faculty` | Root (`registrar`, `faculty`), `Scheduling › Rosters` (`evaluator`) |
| `student.profile` | `profile` | `FEAT-STU-01` | `StudentProfileForm` + `ProfileProgressSidebar` | Profile | `screen:student_profile:view` | `cadet` | Root Menu |
| `system.settings` | `settings` | `FEAT-CFG-01` | `SystemSettings` | Settings | `screen:system_settings:view` | All 8 roles | TopBar Utility Icon + `⌘K` Search |

### Coverage & Integrity Audit
- **Total Existing Pages Mapped:** 19 / 19 (100%).
- **Gate Numbers in User-Facing Labels:** 0 (all Gate IDs retained strictly as internal implementation keys).
- **Inaccessible Authorized Pages:** 0 — verified by automated acceptance script against `ROLE_TAB_MAP`.
- **Duplicate Page References Within Any Role Tree:** 0.
- **Orphaned / Removed Functional Pages:** 0.
