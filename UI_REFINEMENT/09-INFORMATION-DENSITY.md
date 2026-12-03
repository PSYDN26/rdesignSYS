# 09 — Information Density & Text Reduction (`09-INFORMATION-DENSITY.md`)

## 1. Hierarchy Assignment Across Multi-Component Pages
1. **Primary Task & Component:** Main operational table, form sheet, or POS terminal receives dominant viewport share and crisp contrast.
2. **Supporting Controls:** Consolidated into compact single-row toolbars and compact header action clusters (`8px` gap).
3. **Secondary & Metadata Info:** Kept at `11.5px`–`12px` muted slate (`#43556E` / `#64748B`); raw internal gate badges (`Gate 12`, `Gate 13`, `Gate 14B`, `Gate 15`) removed from user-facing headers.

## 2. Verified Text Reduction Examples Applied
| Before | After | Affected Page |
|---|---|---|
| `+ + Create Subject` | `Add Subject` | `RegistrarSubjectSetup.jsx` |
| `Open Curriculum Builder` | `Curriculum` | `RegistrarSubjectSetup.jsx` |
| `Subject Code` / `Lec Units` / `Lab Units` / `Total Units` | `Code` / `Lec` / `Lab` / `Units` | `RegistrarSubjectSetup.jsx` |
| `+ + Add Section` | `Add Section` | `RegistrarSectionSetup.jsx` |
| `Manage Slots` (row) / `Preferential Slots & Priority Groups` | `Slots` / `Priority Slots` | `RegistrarSectionSetup.jsx` |
| `Parallel Clearance Gate` + duplicate `Print Clearance Form` | `Academic Clearance` (single Print Slip location) | `StudentClearanceGate.jsx` |
| `Proceed to Assign Sections` / `Selected Subjects: 2 • Total Units: 9.0 Units` | `Assign Sections` / `Selected: 2 • Units: 9.0` | `InterimEvaluationHub.jsx` |
| `Proceed to Confirmation & COE` / `1 Records` | `Confirmation & COE` / `1 record` | `CashierRegisterPOS.jsx` |
| `Pending Confirmation` / `Officially Enrolled` / `Registrar Action` | `Pending` / `Enrolled` / `Actions` | `RegistrarEnrollmentConfirm.jsx` |
| `Status Of Result` / `Released / Restricted` | `Status` / `Visibility` | `GuidanceAptitudeResults.jsx` |
