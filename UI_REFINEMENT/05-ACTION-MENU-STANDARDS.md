# 05 — Overflow Action Menu Standards (`05-ACTION-MENU-STANDARDS.md`)

> **Reusable Component:** `src/components/ui/RowActionMenu.jsx`  
> **Styles:** `src/components/ui/ui-kit.css` (`.ui-action-menu-*`, `.ui-row-actions`)

## 1. Action Classification Hierarchy
| Class | Visibility Rule | Example |
|---|---|---|
| **Primary action** | 1 frequent action visible directly in the Actions cell | `Edit` (`Subjects`), `Slots` (`Sections`), `Slip` (`Clearance`), `Confirm Enrollment & Print COE` (`Confirmation`) |
| **Secondary / Occasional actions** | Placed inside `RowActionMenu` (`MoreVertical` three-dot icon) | `Edit Subject`, `Manage Slots`, `View Slip`, `Approve All`, `Print`, `Export` |
| **Destructive actions** | Placed at the bottom of `RowActionMenu`, separated by `.ui-action-menu-divider`, styled in danger red (`#DC2626`) with confirmation preserved | `Delete Subject`, `Remove Section`, `Void Receipt` |

## 2. Behavioral & Accessibility Guarantees
- **Zero Table Clipping:** Computes viewport coordinates via `getBoundingClientRect()` and renders with `position: fixed; z-index: 220`, flipping upward automatically near the bottom viewport edge.
- **Zero Row Height Impact:** Trigger uses compact `32×32px` `.ui-icon-btn` aligned inline inside `.ui-row-actions`.
- **Keyboard & Dismiss:** Supports `ArrowDown`, `ArrowUp`, `Enter`, `Escape` (returns focus to trigger), outside click, and scroll/resize close.
- **Permission & State Enforcement:** Hidden when `hidden: true`; disabled with explicit tooltip (`disabledReason`) when record state forbids the action (e.g., `"Cannot remove a section with enrolled cadets"`, `"Already cleared"`).
