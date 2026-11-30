# Execution Spec 02: Enrollment Run and Section Management (Gates 9 & 10)

## Objective
Allow the Registrar to open an Enrollment Run, select offered Subjects, and create Sections with Preferential Slots.

## ASD-STE100 UI Copy Rules
- Use exact terms: Enrollment Run, Subject, Section, Preferential Slot.
- Primary buttons: `Create Enrollment Run`, `+ Add Section`, `Save Section`.

## Files to Inspect First
- `src/components/RegistrarSubjectSetup.jsx`
- `src/components/CreateClassModal.jsx`
- `src/data/examMockData.js`

## Files to Create
1. `src/components/RegistrarEnrollmentRun.jsx` & `RegistrarEnrollmentRun.css`
   - **Layout:** Bond Paper Sheet (`800px–850px`).
   - **Main Action:** Create an Enrollment Run (Academic Year, Term, Active Status) and check which Subjects are offered in this run.
2. `src/components/RegistrarSectionSetup.jsx` & `RegistrarSectionSetup.css`
   - **Layout:** Full-width workspace (`prod-fullwidth-workspace`).
   - **Main Action:** Select an offered Subject and create Sections.
   - **Section Fields:** Section Name (e.g., `1-Alpha`), Schedule (Days/Time), Room, Instructor, Total Capacity, and **Preferential Slots** (reserved slot count + priority group tag).
   - **Table Rules:** 1 action button per row (`Manage Slots`). Include footer counter.

## Files to Update
- `src/App.jsx`: Connect Gate 9 and Gate 10 routes.
- `src/data/examMockData.js`: Store active Enrollment Run and Section schedules for Gate 13 conflict checks.
