# Execution Spec 00: Data Models and Routing Foundation

## Objective
Set up shared mock data structures, role definitions, and route tabs for Gates 7 through 15.

## ASD-STE100 Rules (80% Strictness)
- Keep instructions to 20 words or fewer.
- Use active voice and imperative verbs.
- Use exact Approved Glossary terms: Subject, Curriculum, Enrollment Run, Section, Preferential Slot, Clearance, Interim Evaluation, Assessment, Receipt, Exam Permit, Certificate of Enrollment, Cadet, Registrar, Evaluator, Accounting Officer, Cashier.

## Files to Inspect First
- `src/data/examMockData.js`
- `src/App.jsx`
- `src/components/Sidebar.jsx`
- `SCMBT_UNSLOP_PLAYBOOK.md`

## Files to Update
1. `src/data/examMockData.js`
   - Add mock arrays for `subjects`, `curricula`, `enrollmentRuns`, `sections` (include `preferentialSlots` count and tags), `tuitionRates` (include per-course `installmentCharge`), `clearances`, `interimEvaluations`, `assessments`, `receiptSeries`, and `officialReceipts`.
   - Include sample history for Cadet Juan Santos Dela Cruz (`SCMBT-2024-0891`), including one repeated subject with two past grades.
2. `src/App.jsx`
   - Add new `activeTab` route keys for Gates 7 through 15.
   - Connect role switching so Registrar, Accounting Officer, Cashier, Evaluator, and Cadet see only their assigned tabs.
3. `src/components/Sidebar.jsx`
   - Add navigation links for the new tabs under each role without changing sidebar width (`240px`/`76px`) or container layout.

## Acceptance Check
- Run `npm run build` or `oxlint` to confirm zero syntax or import errors before moving to Spec 01.
