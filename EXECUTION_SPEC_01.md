# Execution Spec 01: Registrar Subject and Curriculum Setup (Gates 7 & 8)

## Objective
Create the Subject Master List and Curriculum Builder for the Registrar role.

## ASD-STE100 UI Copy Rules
- Use imperative button text: `+ Create Subject`, `Save Subject`, `Save Curriculum`.
- Keep helper text under 20 words. One idea per sentence.

## Files to Inspect First
- `src/components/GuidanceExamBank.jsx` (for table/form styling patterns)
- `src/App.css` (for CSS variables `--navy-primary`, `--amber-accent`, `--surface-white`)
- `src/data/examMockData.js`

## Files to Create
1. `src/components/RegistrarSubjectSetup.jsx` & `RegistrarSubjectSetup.css`
   - **Layout:** Full-width workspace (`prod-fullwidth-workspace`).
   - **Main Action:** Create and manage Subjects (`subjectCode`, `subjectTitle`, `lecUnits`, `labUnits`, `totalUnits`, `prerequisites`).
   - **Table Rules:** Show footer counter (`Showing X of Y Subjects`). Limit each row to 1 action button (`Edit`).
2. `src/components/RegistrarCurriculumSetup.jsx` & `RegistrarCurriculumSetup.css`
   - **Layout:** Bounded Bond Paper Sheet (`800px–850px`).
   - **Main Action:** Select a program (e.g., BSMT, BSMarE) and curriculum year, then assign Subjects to Year Level and Semester.
   - **Primary Button:** `Save Curriculum` in Navy (`#042B4E`).

## Files to Update
- `src/App.jsx`: Mount `RegistrarSubjectSetup` and `RegistrarCurriculumSetup` to their `activeTab` routes.
- `src/data/examMockData.js`: Connect CRUD state handlers so created Subjects appear immediately in Curriculum Setup.
