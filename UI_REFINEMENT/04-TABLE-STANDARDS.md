# 04 — Table Standardization (`04-TABLE-STANDARDS.md`)

## 1. Compact Enterprise Table Rules (`src/components/ui/ui-kit.css`)
- **Row Height:** `36px`–`44px` default single-line desktop height via `padding: 8px 12px` (`--density-cell-py` / `--density-cell-px`).
- **Headers:** `12px` semibold, single-line (`white-space: nowrap`), concise labels (`Code`, `Title`, `Lec`, `Lab`, `Units`, `Cap`, `Enrolled`, `Status`, `Actions`).
- **Alignment:** Text columns left-aligned; numeric and monetary columns right-aligned (`.ui-cell-num` + `tabular-nums`); actions column right-aligned compact fit (`.ui-cell-actions`, `width: 1%`).
- **Truncation & Wrapping:** Never wrap critical identifiers (`SCMBT-2024-0891`, `OR-2024-014128`, `Attempt 2`). Truncate long program/room/instructor strings via `.ui-cell-truncate` with full `title` tooltip.

## 2. Column Priority Classification
- **Priority 1 (Always Visible):** Primary identifier (`Code`, `Student No.`, `Cadet`, `Section`, `Receipt No.`).
- **Priority 2 (Task Critical):** Units, Schedule, Enrolled/Cap, Signatories, Paid, Status, Actions.
- **Priority 3 (Supporting — Truncated or Compacted):** Program, Room, Instructor, Priority Slots (`+N` overflow).
- **Priority 4 (Moved to Detail View):** Full clearance remarks and long program metadata on `StudentClearanceGate` moved cleanly to the adjacent Cadet Inspection Panel, eliminating horizontal clipping of the Actions column.

## 3. Unified Table Toolbar
- Search, filters, and primary table controls live inside one compact `.ui-table-toolbar` bar integrated into the table card header (applied to `RegistrarEnrollmentConfirm`, aligned with `RegistrarSubjectSetup`, `RegistrarSectionSetup`, and `GuidanceAptitudeResults`).
