# Execution Spec 05: Cashier POS, Receipt Series, and Enrollment Confirmation (Gates 14A, 14B, 15)

## Objective
Build Receipt Series Assignment, the reusable Cashier Register POS, and Records Enrollment Confirmation.

## ASD-STE100 UI Copy Rules
- Use exact terms: Cashier, Receipt Series, Assessment ID, Receipt, Digital Receipt, Exam Permit, Certificate of Enrollment.
- Primary buttons: `Assign Receipt Series`, `Post Payment & Issue Receipt`, `Confirm Enrollment & Print COE`.

## Files to Inspect First
- `src/components/FacultyClassRoster.jsx` (for official roster table formatting)
- `src/components/InterimEvaluationHub.jsx`
- `src/data/examMockData.js`

## Files to Create
1. `src/components/CashierSeriesManager.jsx` & `CashierSeriesManager.css` (Gate 14A)
   - **Layout:** Bond Paper Sheet (`800px–850px`).
   - **Main Action:** Assign pre-numbered Official Receipt ranges (Start Number, End Number) to each Cashier.
2. `src/components/CashierRegisterPOS.jsx` & `CashierRegisterPOS.css` (Gate 14B)
   - **Layout:** Full-width POS workspace (reusable for enrollment, subsequent installment payments, and Exam Permits).
   - **Main Action:** Search by `Student ID`, `Cadet Name`, or `Assessment ID`. Load pending Assessment or installment balance, record payment, consume the next pre-numbered Receipt, and generate both a printable Receipt and a Digital Receipt viewable by Cadet, Cashier, and Accounting Officer.
   - **Permit Unlock:** Mark Exam Permit status as `Eligible to Print` upon payment posting.
3. `src/components/RegistrarEnrollmentConfirm.jsx` & `RegistrarEnrollmentConfirm.css` (Gate 15)
   - **Layout:** Full-width table (`prod-fullwidth-workspace`).
   - **Main Action:** Filter Cadets with confirmed paid Receipts, mark status as `Enrolled`, and print the official `Certificate of Enrollment`.

## Files to Update
- `src/App.jsx`: Mount Gates 14A, 14B, and 15 routes, plus Digital Receipt / SOA view for Cadet and Accounting Officer.
- `src/data/examMockData.js`: Link Receipt posting to Enrollment Confirmation and Exam Permit availability.
