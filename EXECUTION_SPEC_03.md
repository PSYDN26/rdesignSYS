# Execution Spec 03: Accounting Tuition and Installment Settings (Gate 11)

## Objective
Create the Tuition and Charges Setting screen inside the Accounting Officer view.

## ASD-STE100 UI Copy Rules
- Use exact terms: Accounting Officer, Tuition Rate, Miscellaneous Fee, Installment Charge, Assessment.
- Primary button: `Save Tuition & Charges`.

## Files to Inspect First
- `src/components/StudentProfileForm.jsx` (for clean Bond Paper form grouping)
- `src/data/examMockData.js`

## Files to Create
1. `src/components/AccountingTuitionSetup.jsx` & `AccountingTuitionSetup.css`
   - **Layout:** Bond Paper Sheet (`800px–850px`).
   - **Access:** Accounting Officer role only.
   - **Main Action:** Set per-unit tuition rate, standard miscellaneous fees, laboratory fees, and a **separate Installment Charge per course/program** (e.g., BSMT vs. BSMarE).
   - **Primary Button:** `Save Tuition & Charges`.

## Files to Update
- `src/App.jsx`: Mount Gate 11 under Accounting Officer navigation.
- `src/data/examMockData.js`: Ensure Tab 3 of Interim Evaluation reads the course-specific `installmentCharge` from this configuration.
