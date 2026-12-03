# 11 — Reusable Component Inventory (`11-COMPONENT-INVENTORY.md`)

## 1. Compact UI Kit (`src/components/ui/`)
| Component | File | Status | Purpose |
|---|---|---|---|
| `RowActionMenu` | `src/components/ui/RowActionMenu.jsx` | **Implemented & Integrated** | Three-dot vertical overflow action menu with fixed viewport positioning, keyboard navigation, disabled reasons, and danger-separated destructive actions. |
| `ConnectedStepper` | `src/components/ui/ConnectedStepper.jsx` | **Implemented & Integrated** | Dynamic connected-circle stepper supporting 6 states (`completed`, `current`, `pending`, `error`, `blocked`, `optional`), responsive mobile summary, and arbitrary step counts. |
| `StatusBadge` | `src/components/ui/StatusBadge.jsx` | **Implemented & Integrated** | Compact single-line semantic badge combining Lucide icon + short label. |
| `PageHeader`, `SectionHeader`, `CompactCard`, `MetricCard`, `SearchInput`, `TableToolbar`, `EmptyState`, `ErrorState`, `ConfirmationDialog` | `src/components/ui/UIPrimitives.jsx` | **Implemented & Styled** | Standardized compact layout primitives backed by `src/components/ui/ui-kit.css`. |

## 2. Hierarchical Navigation Kit (`src/components/navigation/` & `src/navigation/`)
- `SidebarShell`, `SidebarToggle`, `SidebarMenu`, `SidebarGroupHeader`, `SidebarBackItem`, `SidebarMenuItem`, `SidebarTooltip`
- `NavigationProvider`, `useNavigation`, `NavigationRegistry`, `NavigationPermissionFilter`, `NavigationConfigurationService`

## 3. Preserved Domain Components (`src/components/`)
All existing domain component names were preserved without renaming or removing authorized functions (`RegistrarSubjectSetup`, `RegistrarCurriculumSetup`, `RegistrarEnrollmentRun`, `RegistrarSectionSetup`, `AccountingTuitionSetup`, `StudentClearanceGate`, `InterimEvaluationHub`, `CashierSeriesManager`, `CashierRegisterPOS`, `RegistrarEnrollmentConfirm`, `StudentProfileForm`, `ProfileProgressSidebar`, `GuidanceExamBank`, `ApplicantExamRunner`, `ApplicantReferralSlip`, `GuidanceAptitudeResults`, `GuidanceLegacyMigration`, `FacultyClassRoster`, `SystemSettings`, `TopBar`, `CommandSearchModal`, `CircleBottomNav`).
