# 12 — Page Refinement Register (`12-PAGE-REFINEMENT-REGISTER.md`)

| Page | Component File | Status | Key Refinements Applied |
|---|---|---|---|
| **Subjects** | `RegistrarSubjectSetup.jsx` | **Refined** | Fixed `+ + Create Subject` -> `Add Subject`; single-line headers/cells (`Code`, `Title`, `Program`, `Lec`, `Lab`, `Units`); added `RowActionMenu` (Edit / Delete). |
| **Curriculum** | `RegistrarCurriculumSetup.jsx` | **Token-Standardized** | Inherits `ui-kit.css` compact tokens; verified visually in `02_curriculum_desktop.png`. |
| **Enrollment Runs** | `RegistrarEnrollmentRun.jsx` | **Token-Standardized** | Inherits `ui-kit.css` compact tokens; verified visually in `03_enrollment_run_desktop.png`. |
| **Sections** | `RegistrarSectionSetup.jsx` | **Refined** | Fixed `+ + Add Section` -> `Add Section`; compacted multi-row priority tags to single line with `+N` overflow + tooltip; added `RowActionMenu` (`Manage Slots` / disabled `Remove Section`). |
| **Tuition** | `AccountingTuitionSetup.jsx` | **Token-Standardized** | Inherits `ui-kit.css` compact tokens; verified visually in `05_tuition_desktop.png`. |
| **Academic Clearance** | `StudentClearanceGate.jsx` | **Refined** | Removed `Gate 12` badge & duplicate Print button; eliminated 4-line wrapping & clipped Actions column; standardized `StatusBadge` + `RowActionMenu`. |
| **Interim Evaluation** | `InterimEvaluationHub.jsx` | **Refined** | Removed `Gate 13` badge stack; replaced disconnected tabs with `ConnectedStepper`; enforced single-line `Attempt`, `Term`, `Status`, and `Assign Sections` CTA. |
| **Receipt Series** | `CashierSeriesManager.jsx` + `.css` | **Refined** | Fixed off-grid `10px` padding -> `8px`; inherits compact table rules (`08_receipt_series_desktop.png`). |
| **Cashier Register POS** | `CashierRegisterPOS.jsx` | **Refined** | Removed `Gate 14B` badge stack; concise subtitle; fixed `1 Records` -> `1 record`; tightened CTA (`Confirmation & COE`). |
| **Enrollment Confirmation** | `RegistrarEnrollmentConfirm.jsx` | **Refined** | Removed `Gate 15` / office filler badges; merged separate filter card into unified `.ui-table-toolbar`; prevented `OR-2024-014128`, `Pending`, `Blocked`, and `Units` line wrapping. |
| **Cadet Profile** | `StudentProfileForm.jsx` + `.css` | **Refined** | Added 5-step `ConnectedStepper` aligned to `816px` bond-paper width; normalized `ALL CAPS` form labels to sentence case. |
| **Written Aptitude** | `GuidanceAptitudeResults.jsx` | **Refined** | Concise single-line headers (`Candidate`, `Status`, `Visibility`, `Actions`); unified compact table styling. |
| **Exam Bank / Legacy Migration / Faculty Roster / System Settings** | `GuidanceExamBank.jsx`, `GuidanceLegacyMigration.jsx`, `FacultyClassRoster.jsx`, `SystemSettings.jsx` | **Verified** | Audited via real screenshots (`12`, `14`, `15`, `16`); inherit global compact table & 4pt grid tokens with zero regressions. |
| **Mobile Navigation** | `CircleBottomNav.css` | **Refined** | Fixed off-grid `6px`/`10px`/`14px` drawer spacing to `8px`/`12px` 4pt grid. |
| **Applicant Exam Runner & Referral Slip** | `ApplicantExamRunner.jsx`, `ApplicantReferralSlip.jsx` | **Not Screenshotted Individually** | Interactive timed sub-flow & print slip; verified via build, lint, and shared token inheritance. |
