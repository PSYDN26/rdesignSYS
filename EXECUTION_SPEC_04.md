# Execution Spec 04: Parallel Clearance and 3-Tab Interim Evaluation (Gates 12 & 13)

## Objective
Build the Parallel Clearance gate (System + Printed form) and the 3-Tab Interim Evaluation & Assessment workspace.

## ASD-STE100 UI Copy Rules
- Use exact terms: Clearance, Interim Evaluation, Curriculum, Subject, Section, Assessment, Cash, Installment.
- Primary buttons: `Approve Clearance`, `Print Clearance Form`, `Add`, `Save Section Schedule`, `Print Assessment`.

## Files to Inspect First
- `src/components/ApplicantReferralSlip.jsx` (for printable bond-paper layout)
- `src/components/AccountingTuitionSetup.jsx`
- `src/data/examMockData.js`

## Files to Create
1. `src/components/StudentClearanceGate.jsx` & `StudentClearanceGate.css`
   - **Layout:** Full-width table + printable Clearance slip preview.
   - **Main Action:** Verify department clearance in the system (`Cleared` / `Hold`) and print the physical Clearance form for documentary compliance.
2. `src/components/InterimEvaluationHub.jsx` & `InterimEvaluationHub.css`
   - **Layout:** Full-width workspace with 3 sequential tabs:
   - **Tab 1 (`Select Subjects`):** Two-column view.
     - *Left Panel:* All past Cadet grades in Curriculum order. Show every attempt if a Subject was taken multiple times.
     - *Right Panel:* Offered Subjects in the current Enrollment Run eligible for the Cadet. Each row has 1 button: `Add`. Added Subjects move to Tab 2.
   - **Tab 2 (`Assign Sections`):** List added Subjects. Select a non-conflicting, unrestricted Section and schedule. Primary button: `Save Section Schedule`.
   - **Tab 3 (`Print Assessment`):** Select `Cash` or `Installment` (auto-applies the course's Installment Charge from Gate 11). Primary button: `Print Assessment` (generates Assessment ID for Cashier POS).

## Files to Update
- `src/App.jsx`: Mount Gate 12 and Gate 13 routes.
- `src/data/examMockData.js`: Save generated Assessment records so Cashier POS can search them.
