# SCMBT Institutional Portal (`rdesignSYS`) — File Directory & System Architecture

> **Repository:** `PSYDN26/rdesignSYS`  
> **Application:** Southwestern College of Maritime, Business and Technology (SCMBT) Institutional Portal — Admissions, Entrance Examination, Guidance, Registrar, Accounting, Cashier POS, Faculty Roster, and Cadet Biodata System.

---

## 1. Technology Stack & Runtime Overview

| Layer | Technology / Details |
|---|---|
| **Frontend Framework** | React `19.3.1` (`react`, `react-dom`) |
| **Build Tool & Dev Server** | Vite `8.3.6` with `@vitejs/plugin-react` `6.1.2` |
| **Icons** | `lucide-react` `1.73.0` |
| **Linting** | `oxlint` `1.90.0` (`.oxlintrc.json`: `react/rules-of-hooks`, `react/only-export-components`) |
| **Styling** | Vanilla CSS with custom design tokens (`src/index.css`) + co-located per-component `.css` files (4-point spacing grid, SCMBT palette: Navy `#042A4E`, Amber `#F98809`, Cool Grey Canvas `#EEF2F6`) |
| **State & Data Layer** | Client-side in-memory reactive pub/sub store (`src/data/examMockData.js`) + React component `useState` / `useEffect` (no live backend HTTP API connected) |
| **Database Schema** | Multi-campus PostgreSQL 15+ migration baseline (`database/migrations/0001`–`0010` + `database/seeds/0001_dev_seed_multicampus.sql`, 62 tables, RLS on 14 tables; legacy `database/schema.sql` superseded) |
| **Routing & Navigation** | Configuration-driven hierarchical drill-down SPA (`NavigationProvider.jsx`, `navigation-config.json`, `NavigationRegistry.js`) with route-level permission guard in `src/App.jsx` |
| **V3 Architecture Target** | Reconciled in `docs/NAVIS_V3_ARCHITECTURE_RECONCILIATION.md` and tracked in `NAVIS_V3_IMPLEMENTATION_PROGRESS.md` against `NAVIS_V3_Screen_Architecture/` (87 features, `cadet` → `student` rename, `applicant` role, dedicated portal containers, Supabase RLS, online checkout adapter, academic document viewers) |

---

## 2. Complete File Directory Tree

```text
rdesignSYS/
├── .gitignore
├── .oxlintrc.json
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── ARCHITECTURE.md                                # This architecture & file reference document
│
├── README.md                                      # Original ClassIn UI boilerplate documentation
├── PROJECT_BLUEPRINT.md                           # Master SCMBT system blueprint
├── SCMBT_DESIGN_SYSTEM.md                         # Institutional portal & form design system rules
├── SCMBT_UNSLOP_PLAYBOOK.md                       # High-craft UI/UX institutional playbook
├── UNSLOP.md                                      # 20 Ways to Unslop AI Designs reference
├── PROMPT_ANALYSIS.md                             # Header unslopping heuristics analysis
│
├── 00_DATA_AND_ROUTING_FOUNDATION.md              # Gate 7–15 Spec 00 (Data & Routing)
├── 01_REGISTRAR_SUBJECT_AND_CURRICULUM.md         # Gate 7–8 Spec 01 (Subjects & Curriculum)
├── 02_ENROLLMENT_RUN_AND_SECTION_MANAGEMENT.md    # Gate 9–10 Spec 02 (Enrollment Run & Sections)
├── 03_ACCOUNTING_TUITION_AND_INSTALLMENT.md       # Gate 11 Spec 03 (Tuition & Installment)
├── 04_PARALLEL_CLEARANCE_AND_INTERIM_EVALUATION.md# Gate 12–13 Spec 04 (Clearance & Evaluation)
├── 05_CASHIER_POS_AND_ENROLLMENT.md               # Gate 14–15 Spec 05 (Cashier POS & COE)
├── EXECUTION_SPEC_00.md                           # Duplicate copy of 00_DATA_AND_ROUTING_FOUNDATION.md
├── EXECUTION_SPEC_01.md                           # Duplicate copy of 01_REGISTRAR_SUBJECT_AND_CURRICULUM.md
├── EXECUTION_SPEC_02.md                           # Duplicate copy of 02_ENROLLMENT_RUN_AND_SECTION_MANAGEMENT.md
├── EXECUTION_SPEC_03.md                           # Duplicate copy of 03_ACCOUNTING_TUITION_AND_INSTALLMENT.md
├── EXECUTION_SPEC_04.md                           # Duplicate copy of 04_PARALLEL_CLEARANCE_AND_INTERIM_EVALUATION.md
├── EXECUTION_SPEC_05.md                           # Duplicate copy of 05_CASHIER_POS_AND_ENROLLMENT.md
│
├── navigation-config.json                         # Configuration-driven role navigation trees (interface.navigation)
├── NAVIGATION_ARCHITECTURE.md                     # Hierarchical sidebar architecture & decisions
├── ROLE_NAVIGATION_MATRIX.md                      # Role-by-role navigation trees & item limit audit
├── PAGE_NAVIGATION_MAPPING.md                     # Complete page_key -> tab_id -> feature_id mapping
├── NAVIGATION_CONFIGURATION_SCHEMA.md             # interface.navigation JSON Schema & validation rules
├── NAVIGATION_STATE_MANAGEMENT.md                 # NavigationProvider state & transition invariants
├── NAVIGATION_ACCEPTANCE_TESTS.md                 # Acceptance verification matrix (NAV-01..NAV-17)
│
├── NAVIS_V3_IMPLEMENTATION_PROGRESS.md            # Authoritative Prompt 01–06 V3 execution progress register
├── NAVIS_V3_Screen_Architecture/                  # Owner-approved V3 screen matrix, portal nav, data/security, workflows & HTML visual refs
│   ├── 00-README.md
│   ├── 01-screen-matrix.md / .csv                 # 87 logical features (F01–F78 preserved; F79–F87 V3 extensions)
│   ├── 02-portal-navigation.json / .md            # Target Student (6 root) & Applicant (6 root) hierarchical trees
│   ├── 03-data-security-plan.md                   # 18 V3 data entities & security boundaries
│   ├── 04-integrated-workflows.md                 # 7 preserved master workflows + Official Transcript workflow
│   ├── 05-implementation-prompts.md               # Sequenced implementation prompts (Prompt 01–06)
│   ├── academic-record-viewer.html                # Academic record & transcript UI visual reference
│   └── curriculum-viewer.html                     # Curriculum & progress UI visual reference
│
├── UI_REFINEMENT/                                 # Global compact UI/UX audit docs & Playwright Chromium screenshots
│
├── docs/
│   ├── NAVIS_EIMS_V2_RECONCILIATION_PLAN.md       # V2.0 Architecture Reconciliation & Migration Plan
│   └── NAVIS_V3_ARCHITECTURE_RECONCILIATION.md    # V3 Role, 87-Feature, Workflow & 62-Table Reconciliation Plan (Prompt 01)
│
├── database/
│   ├── README_BOLT_CLOUD_DATABASE.md              # Multi-campus Bolt.new / Bolt Cloud setup guide
│   ├── SCHEMA_DATA_DICTIONARY.md                  # 62-table field-level data dictionary
│   ├── migrations/                                # Ordered PostgreSQL 15+ migrations (0001 through 0010, 62 tables)
│   ├── seeds/                                     # Isolated dev-only multi-campus seed script
│   └── schema.sql                                 # Legacy Gates 1–6 DDL blueprint (superseded by migrations/)
│
├── public/                                        # Static public assets served at root URL
│   ├── favicon.svg
│   ├── icons.svg
│   ├── Maritime_College_Seal_Emblem.png
│   ├── SCMBT_Crest.png
│   ├── scmbt-ship-menu.png
│   ├── scmbt_logo.png
│   └── scmbt_logo.svg
│
└── src/
    ├── main.jsx                                   # React 19 DOM entry point
    ├── App.jsx                                    # Root shell wrapped in NavigationProvider with route auth guard
    ├── App.css                                    # Unused Vite template CSS boilerplate
    ├── index.css                                  # Global design tokens, shell, TopBar, hierarchical Sidebar & modals
    │
    ├── assets/                                    # Vite-bundled brand and emblem images
    │   ├── hero.png
    │   ├── Maritime_College_Seal_Emblem.png
    │   ├── react.svg
    │   ├── SCMBT_Crest.png
    │   ├── scmbt-ship-menu.png
    │   ├── scmbt_logo.png
    │   ├── scmbt_logo.svg
    │   └── vite.svg
    │
    ├── data/
    │   └── examMockData.js                        # Central mock datasets, roles, & reactive pub/sub CRUD store
    │
    ├── navigation/                                # Shared configuration-driven navigation services & context
    │   ├── NavigationContext.js
    │   ├── NavigationProvider.jsx                 # Stack, transitions, path reconstruction & role switching
    │   ├── useNavigation.js                       # Reusable navigation hook
    │   ├── NavigationRegistry.js                  # PAGE_REGISTRY, ICON_REGISTRY & 4-tier permission matrix
    │   ├── NavigationPermissionFilter.js          # Schema validator, permission filter, empty-group pruner & path finder
    │   └── NavigationConfigurationService.js      # Loads & validates navigation-config.json per role
    │
    └── components/
        ├── navigation/                            # Reusable hierarchical sidebar building blocks
        │   ├── SidebarShell.jsx                   # Shared expanded/collapsed sidebar shell
        │   ├── SidebarToggle.jsx                  # Brand logo / crest collapse toggle
        │   ├── SidebarMenu.jsx                    # Full submenu replacement with horizontal slide transitions
        │   ├── SidebarGroupHeader.jsx             # Expanded submenu group header
        │   ├── SidebarBackItem.jsx                # First-position generated Back item
        │   ├── SidebarMenuItem.jsx                # Unified page/group/utility item renderer
        │   └── SidebarTooltip.jsx                 # Collapsed sidebar tooltips
        ├── ui/                                    # Reusable compact enterprise UI primitives
        │   ├── ConnectedStepper.jsx               # Horizontal connected-circle step progress bar
        │   ├── RowActionMenu.jsx                  # Viewport-clamped overflow row action menu
        │   ├── StatusBadge.jsx                    # Standardized semantic status pill
        │   ├── UIPrimitives.jsx                   # Shared Toolbar, EmptyState & FilterPill helpers
        │   └── ui-kit.css                         # Shared compact UI kit styles (4-point grid)
        ├── BrandLogo.jsx                          # SCMBT logo renderer
        ├── TopBar.jsx                             # Top header: Cmd+K search bar, Role switcher, Support/Settings/Bell, User pill
        ├── Sidebar.jsx                            # Thin wrapper around shared SidebarShell
        ├── CommandSearchModal.jsx                 # Permission-filtered Cmd+K search with path reconstruction
        ├── CircleBottomNav.jsx                    # Mobile curved-notch dock sharing NavigationProvider + hierarchical drawer
        ├── CircleBottomNav.css
        ├── MobileBottomNav.jsx                    # Re-export alias for CircleBottomNav
        ├── SystemSettings.jsx                     # Role explorer backed by shared NavigationRegistry
        ├── SystemSettings.css
        │
        ├── GuidanceExamBank.jsx                   # Gate 1: Entrance exam config, categories & question bank CRUD
        ├── GuidanceExamBank.css
        ├── ApplicantExamRunner.jsx                # Gate 2: Timed applicant exam runner, auto-grading & retakes
        ├── ApplicantExamRunner.css
        ├── ApplicantReferralSlip.jsx              # Gate 3: Printable official written aptitude referral slip
        ├── ApplicantReferralSlip.css
        ├── GuidanceAptitudeResults.jsx            # Gate 4: RPM aptitude test scheduling, batch CSV & encoding
        ├── GuidanceAptitudeResults.css
        ├── GuidanceLegacyMigration.jsx            # Gate 5: Historical exam/aptitude record migration & CSV import
        ├── GuidanceLegacyMigration.css
        ├── FacultyClassRoster.jsx                 # Gate 6: Printable official section roster sheet
        ├── FacultyClassRoster.css
        │
        ├── RegistrarSubjectSetup.jsx              # Gate 7: Subject master list CRUD with prerequisites
        ├── RegistrarSubjectSetup.css
        ├── RegistrarCurriculumSetup.jsx           # Gate 8: Program/year/semester curriculum builder
        ├── RegistrarCurriculumSetup.css
        ├── RegistrarEnrollmentRun.jsx             # Gate 9: Term enrollment run & offered subjects config
        ├── RegistrarEnrollmentRun.css
        ├── RegistrarSectionSetup.jsx              # Gate 10: Section setup, schedules & preferential slot quotas
        ├── RegistrarSectionSetup.css
        ├── AccountingTuitionSetup.jsx             # Gate 11: Tuition, misc, lab & installment rate config
        ├── AccountingTuitionSetup.css
        ├── StudentClearanceGate.jsx               # Gate 12: 5-office parallel clearance matrix & printable slip
        ├── StudentClearanceGate.css
        ├── InterimEvaluationHub.jsx               # Gate 13: 3-tab evaluation, conflict-checked scheduling & assessment
        ├── InterimEvaluationHub.css
        ├── CashierSeriesManager.jsx               # Gate 14A: Official Receipt (OR) series assignment & tracking
        ├── CashierSeriesManager.css
        ├── CashierRegisterPOS.jsx                 # Gate 14B: Cashier POS terminal & printable Official Receipt
        ├── CashierRegisterPOS.css
        ├── RegistrarEnrollmentConfirm.jsx         # Gate 15: Enrollment confirmation & printable COE
        ├── RegistrarEnrollmentConfirm.css
        │
        ├── StudentProfileForm.jsx                 # 5-step Philippine standard cadet biodata & 8-document form
        ├── StudentProfileForm.css
        ├── ProfileProgressSidebar.jsx             # Circular SVG completion gauge & 5-step checklist rail
        ├── MainContent.jsx                        # Legacy Dashboard class list & filter toolbar
        ├── TodoList.jsx                           # Legacy Dashboard right-side upcoming lesson rail
        ├── CreateClassModal.jsx                   # Legacy Dashboard modal to create a new class
        └── EnterClassModal.jsx                    # Legacy Dashboard virtual classroom preview modal
```

---

## 3. High-Level System Architecture

```mermaid
flowchart TD
    Entry["src/main.jsx (React Root)"] --> App["src/App.jsx (App Shell & State Router)"]

    subgraph Shell["Application Shell & Global Navigation"]
        Sidebar["Sidebar.jsx (Expanded / Capsule)"]
        TopBar["TopBar.jsx (Cmd+K Search, Role Select, Support, Settings, Bell, User)"]
        CmdK["CommandSearchModal.jsx (Global Cmd+K / Ctrl+K)"]
        SupportModal["Support & Help Desk Modal (in App.jsx)"]
        MobileNav["CircleBottomNav.jsx (< 768px)"]
    end

    App --> Shell

    subgraph Gates1to6["Admissions, Guidance & Faculty (Gates 1–6)"]
        G1["GuidanceExamBank.jsx (exam-bank)"]
        G2["ApplicantExamRunner.jsx (applicant-exam)"]
        G3["ApplicantReferralSlip.jsx (referral-slip)"]
        G4["GuidanceAptitudeResults.jsx (aptitude-results)"]
        G5["GuidanceLegacyMigration.jsx (legacy-migration)"]
        G6["FacultyClassRoster.jsx (faculty-roster)"]
    end

    subgraph Gates7to15["Registrar, Accounting & Cashier (Gates 7–15)"]
        G7["RegistrarSubjectSetup.jsx (gate-7)"]
        G8["RegistrarCurriculumSetup.jsx (gate-8)"]
        G9["RegistrarEnrollmentRun.jsx (gate-9)"]
        G10["RegistrarSectionSetup.jsx (gate-10)"]
        G11["AccountingTuitionSetup.jsx (gate-11)"]
        G12["StudentClearanceGate.jsx (gate-12)"]
        G13["InterimEvaluationHub.jsx (gate-13)"]
        G14A["CashierSeriesManager.jsx (gate-14a)"]
        G14B["CashierRegisterPOS.jsx (gate-14b)"]
        G15["RegistrarEnrollmentConfirm.jsx (gate-15)"]
    end

    subgraph OtherViews["Cadet Profile, System & Legacy Dashboard"]
        Profile["StudentProfileForm.jsx + ProfileProgressSidebar.jsx (profile)"]
        SysSet["SystemSettings.jsx (settings)"]
        Dash["MainContent.jsx + TodoList.jsx + Modals (home)"]
    end

    App --> Gates1to6
    App --> Gates7to15
    App --> OtherViews

    Store["src/data/examMockData.js (In-Memory Pub/Sub Store & Mock Datasets)"]
    SQL["database/schema.sql (PostgreSQL Blueprint — Not Live-Connected)"]

    Gates1to6 <--> Store
    Gates7to15 <--> Store
    SysSet <--> Store
    CmdK --> Store
    Sidebar --> Store
    SQL -. "Reference Schema for Gates 1–6" .-> Store
```

### Architectural Patterns
1. **State-Driven SPA Shell (`App.jsx`):** Manages `currentRole`, `activeTab`, `isSidebarCollapsed`, `isSearchOpen`, `isSupportOpen`, `profileStep`, and dashboard modal state. There is no URL router; navigation switches views immediately via React state.
2. **Reactive In-Memory Pub/Sub Store (`examMockData.js`):** Gates 7–15 share live in-memory collections (`liveSubjects`, `liveCurricula`, `liveEnrollmentRuns`, `liveSections`, `liveTuitionRates`, `liveClearances`, `liveAssessments`, `liveReceiptSeries`, `liveOfficialReceipts`, `liveEnrolledCadets`) using `subscribe*()` listener `Set`s. Updating a tuition rate in Gate 11 propagates to assessments in Gate 13; posting payment in Gate 14B consumes a receipt number from Gate 14A and unlocks Gate 15 COE issuance.
3. **Co-Located CSS Architecture:** Global tokens (`--blue`, `--amber`, `--space-1..20`, radii, shadows), shell layout, TopBar, Sidebar, and modals live in `src/index.css`; every major domain component pairs with a dedicated `ComponentName.css` file.
4. **Printable Bond-Paper Documents:** Multiple modules (`ApplicantReferralSlip`, `FacultyClassRoster`, `StudentClearanceGate`, `InterimEvaluationHub`, `CashierRegisterPOS`, `RegistrarEnrollmentConfirm`) embed formal institutional letter/receipt layouts with `@media print` styling.

---

## 4. Role Hierarchy & Navigation Access Matrix

Defined in `SYSTEM_ROLES` and `ROLE_TAB_MAP` inside `src/data/examMockData.js`, enforced in `Sidebar.jsx` and `App.jsx`:

| Role ID | Display Label | Mock User Identity | Default Tab | Allowed Sidebar Tabs |
|---|---|---|---|---|
| `registrar` | Registrar | Atty. F. Morales | `gate-7` | `gate-7`, `gate-8`, `gate-9`, `gate-10`, `gate-15`, `gate-12`, `gate-13`, `gate-14a`, `gate-14b`, `faculty-roster`, `home` |
| `evaluator` | Evaluator | Atty. V. Alba | `gate-13` | `gate-13`, `gate-12`, `gate-7`, `gate-8`, `gate-9`, `gate-10`, `faculty-roster` |
| `accounting_officer` | Accounting Officer | E. Cruz, CPA | `gate-11` | `gate-11`, `gate-14b`, `gate-13`, `home` |
| `cashier` | Cashier | L. Bautista | `gate-14b` | `gate-14b`, `gate-14a`, `gate-12`, `gate-13`, `home` |
| `cadet` | Cadet | Cadet J. Dela Cruz | `gate-15` | `gate-15`, `gate-14b`, `gate-12`, `gate-13`, `gate-11`, `profile` |
| `guidance` | Guidance | M. Santos, RPM | `aptitude-results` | `exam-bank`, `applicant-exam`, `referral-slip`, `aptitude-results` |
| `faculty` | Faculty | Capt. E. Morales | `faculty-roster` | `faculty-roster` |
| `executive_vp` | Executive VP | Dr. C. Villanueva | `legacy-migration` | `legacy-migration`, `home` |

> **Global Utilities (All Roles):** `TopBar` provides the `⌘K` Quick Search modal, Role Switcher dropdown, Support & Help Desk modal, System Settings (`settings` tab), Notification Bell, and User Identity Pill.

---

## 5. Detailed File-by-File Architecture Reference

### 5.1 Configuration & Application Entry

| File | Lines | Components / Exports / Functions | Purpose & Features |
|---|---:|---|---|
| `package.json` | 24 | Scripts: `dev`, `build`, `lint`, `preview` | Declares React 19, Lucide React, Vite 8, and Oxlint dependencies. |
| `vite.config.js` | 7 | Default Vite config | Enables `@vitejs/plugin-react` for JSX/Fast Refresh builds. |
| `.oxlintrc.json` | 9 | Oxlint rules | Configures `react` & `oxc` plugins with `react/rules-of-hooks: error` and `react/only-export-components: warn`. |
| `index.html` | 20 | `#root` mount | Loads Google Fonts (`Plus Jakarta Sans`, `JetBrains Mono`), sets mobile PWA meta tags (`theme-color: #042B4E`), mounts `/src/main.jsx`. |
| `src/main.jsx` | 10 | `createRoot` render | Imports `src/index.css` and mounts `<App />` inside `<StrictMode>`. |
| `src/App.jsx` | 395 | `App`, `handleRoleChange`, `handleAddClass`, `handleEnterLesson`, `getPageTitle`, `getUserBadge`, global `keydown` (`Cmd+K`/`Ctrl+K`) effect | Root layout orchestrator. Holds `currentRole`, `activeTab`, `profileStep`, `isSidebarCollapsed`, `isSearchOpen`, `isSupportOpen`, and classroom modal state. Renders `Sidebar`, `TopBar`, dynamic workspace views for all 19 tab IDs, `CircleBottomNav`, `CommandSearchModal`, Support Help Desk modal, `CreateClassModal`, and `EnterClassModal`. |
| `src/index.css` | 2,175 | Global CSS tokens & shell styles | Defines SCMBT brand tokens (`--blue`, `--amber`, 4pt spacing `--space-0..20`), scrollbars, `.prod-app-shell`, `.prod-top-header`, `.topbar-cmdk-trigger`, `.header-utility-icons`, collapsible `.prod-sidebar` & `.floating-nav-capsule`, `.cmdk-*` modal, `.support-*` modal, `.modal-*` shared dialogs, and mobile `< 768px` responsive rules. |
| `src/App.css` | 184 | Legacy Vite starter styles | Unused default Vite template CSS (not imported by `App.jsx` or `main.jsx`). |

---

### 5.2 Shell, Navigation & System Components

| File | Lines | Components / Functions | Features |
|---|---:|---|---|
| `src/components/TopBar.jsx` | 105 | `TopBar` | Renders the top header bar: monochrome `Search... ⌘K` button (desktop & mobile), Role Selector dropdown, grouped utility icons (**Support**, **Settings**, **Notification Bell**), and User Identity Pill. |
| `src/components/Sidebar.jsx` | 182 | `Sidebar`, `ALL_NAV_ITEMS` | Collapsible left navigation rail filtered by `ROLE_TAB_MAP[currentRole]`. **State A (Expanded):** centered `BrandLogo` (click to collapse), filtered vertical nav list, and `Signout` button at bottom. **State B (Collapsed):** centered `SCMBT_Crest.png` (click to expand), floating white icon capsule, and anchor expand button. |
| `src/components/CommandSearchModal.jsx` | 239 | `CommandSearchModal`, `CommandSearchDialog`, `SEARCHABLE_PAGES`, `handleSelect`, `handleKeyDown` | Global `⌘K` / `Ctrl+K` quick-search palette. Searches pages/modules (defaults to active role's pages when empty; searches all 19 modules + Support + Role switching when typing). Supports `ArrowUp`, `ArrowDown`, `Enter`, and `Escape` keyboard navigation. |
| `src/components/CircleBottomNav.jsx` + `.css` | 235 + 313 | `CircleBottomNav`, `updateWidth`, `handleTabClick`, `handleSecondarySelect` | Mobile (`< 768px`) full-bleed SVG curved-notch bottom navigation dock (`Tasks`, `Campus`, elevated center SCMBT Ship `Home` CTA, `Profile`, `More`). Uses `ResizeObserver` to dynamically compute the SVG notch curve. `More` opens a slide-up drawer (`Academics`, `Finance`, `Analytics`, `Signout`). |
| `src/components/MobileBottomNav.jsx` | 3 | Re-export of `CircleBottomNav` | Compatibility alias pointing directly to `CircleBottomNav`. |
| `src/components/BrandLogo.jsx` | 13 | `BrandLogo` | Renders the SCMBT horizontal brand SVG logo (`src/assets/scmbt_logo.svg`) with configurable `className` and `style`. |
| `src/components/SystemSettings.jsx` + `.css` | 322 + 468 | `SystemSettings`, `handleSelectRole` | System Settings & Role Explorer page. Displays interactive cards for all 8 institutional roles, lets reviewers switch roles or jump straight into any role's permitted pages, renders the Institutional Page Matrix by Role, and lists active design/system standards. |

---

### 5.3 Admissions, Guidance & Faculty Modules (Gates 1–6)

| File | Lines | Components / Functions | Features |
|---|---:|---|---|
| `src/components/GuidanceExamBank.jsx` + `.css` | 1,408 + 1,269 | `GuidanceExamBank`, `handleQuotaChange`, `handleCategoryMinPassChange`, `handleOpenCategoryModal`, `handleSaveCategory`, `handleDeleteCategory`, `handleOpenQuestionModal`, `handleSaveQuestion`, `handleDeleteQuestion`, `handlePublishRevision` | **Gate 1 — Exam Bank & Setup:** Full exam administration console for Guidance. Supports toggling Exam Availability, configuring Official 100-item vs. Demo 10-item formats, time limit, passing cutoff, retake limits, category quota/cutoff management, full CRUD for categories and multiple-choice questions, category filtering/search, and publishing immutable exam revisions. |
| `src/components/ApplicantExamRunner.jsx` + `.css` | 842 + 1,150 | `ApplicantExamRunner`, `formatTime`, `handleStartExam`, `handleSelectChoice`, `handleToggleFlag`, `handleConfirmSubmit`, `handleStartRetake`, `handleQuickFill` | **Gate 2 — Entrance Examination Runner:** Interactive timed online entrance test for freshman applicants. Includes pre-exam briefing, live countdown timer, question navigator grid with answered/flagged indicators, demo quick-fill helpers (Pass/Fail simulation), submission confirmation modal, automatic category-by-category grading, attempt history (up to 3 attempts), and routing to either Course Selection (Pass) or Referral Slip (Fail after exhausting retakes). |
| `src/components/ApplicantReferralSlip.jsx` + `.css` | 336 + 814 | `ApplicantReferralSlip`, `handlePrint`, `handleCopyCode` | **Gate 3 — Guidance Referral Slip:** Formal bond-paper printable referral slip issued when an applicant fails the online entrance exam. Displays SCMBT header & crest, copyable referral code, applicant profile, attempt history table, scheduled proctored paper-based aptitude testing instructions, and print support. |
| `src/components/GuidanceAptitudeResults.jsx` + `.css` | 1,276 + 1,785 | `GuidanceAptitudeResults`, `handleDownloadTemplate`, `handleBatchFileChange`, `handleConfirmBatchUpload`, `handleSaveSchedule`, `handleOpenEncodingModal`, `handleInsertTemplate`, `handleFormatText`, `handleSaveEncoding`, `handleToggleFacultyRelease`, `handleOpenViewModal` | **Gate 4 — RPM Aptitude Encoding:** Manages referred applicants needing written psychological/aptitude testing. Features filterable referrals table (search, status, degree program), batch CSV template download & upload preview, in-person test scheduling modal, RPM result encoding modal with rich-text narrative evaluation templates, faculty roster release toggle, and printable official psychological evaluation sheet. |
| `src/components/GuidanceLegacyMigration.jsx` + `.css` | 1,677 + 1,543 | `GuidanceLegacyMigration`, `handleOpenDetails`, `handleUpdateStudentStatus`, `handleExecuteDownloadTemplate`, `handleOpenFilePicker`, `handleFileChange`, `handleLoadSampleCsv`, `handleConfirmCsvMigration`, `handleOpenEntranceModal`, `handleSaveEntranceExam`, `handleOpenAptitudeModal`, `handleSaveAptitudeTest` | **Gate 5 — Legacy Exam Migration (Executive VP / Guidance):** Imports and normalizes historical student entrance exam and written aptitude records. Supports single-student manual encoding for entrance exam & aptitude test versions, CSV template export, CSV file upload & sample CSV loading with row validation preview, status approval workflow, and student detail inspection drawer/modal. |
| `src/components/FacultyClassRoster.jsx` + `.css` | 869 + 1,083 | `FacultyClassRoster` | **Gate 6 — Class Roster Sheet:** Official printable maritime deck/engine section roster sheet for Faculty (`Capt. E. Morales`). Displays course/section/term metadata, cadet roster with entrance/aptitude clearance indicators released from Guidance, search/filter controls, and print-ready institutional roster layout. |

---

### 5.4 Registrar, Accounting, Clearance & Cashier Modules (Gates 7–15)

| File | Lines | Components / Functions | Features |
|---|---:|---|---|
| `src/components/RegistrarSubjectSetup.jsx` + `.css` | 401 + 381 | `RegistrarSubjectSetup`, `handlePrerequisiteToggle`, `handleSubmit` | **Gate 7 — Subject Master List:** Subscribes to `examMockData` subjects. Supports search/program filtering, creating/editing/deleting subjects with lecture units, lab units, auto-computed total units, and multi-select prerequisite checkboxes. Navigates forward to Curriculum Builder (`gate-8`). |
| `src/components/RegistrarCurriculumSetup.jsx` + `.css` | 409 + 297 | `RegistrarCurriculumSetup`, `getInitialCurriculum`, `handleProgramChange`, `handleYearChange`, `handleAssignSubject`, `handleRemoveSubject`, `handleSaveCurriculum` | **Gate 8 — Curriculum Builder:** Maps subjects from Gate 7 into a Program × Year Level × Semester matrix (1st/2nd Semester & Summer), calculates total units per semester, and persists curriculum revisions via `saveCurriculum()`. |
| `src/components/RegistrarEnrollmentRun.jsx` + `.css` | 287 + 264 | `RegistrarEnrollmentRun`, `handleSubjectToggle`, `handleSelectAll`, `handleDeselectAll`, `handleSubmit` | **Gate 9 — Enrollment Run Setup:** Configures active Academic Year, Term, enrollment date window, active status, and bulk selection of offered subjects for the term. Persists via `saveEnrollmentRun()` and links to Section Management (`gate-10`). |
| `src/components/RegistrarSectionSetup.jsx` + `.css` | 545 + 309 | `RegistrarSectionSetup`, `handlePriorityTagToggle`, `handleCreateSubmit`, `handleSaveSlotsSubmit` | **Gate 10 — Section Management & Preferential Slots:** Creates and edits course sections (section code, subject, schedule days/times, room, instructor, total capacity) and manages preferential slot reservations by priority tags (e.g., Scholars, Varsity, Corps Officers) via `addSection()` / `updateSection()`. |
| `src/components/AccountingTuitionSetup.jsx` + `.css` | 581 + 688 | `AccountingTuitionSetup`, `handleSelectProgram`, `handleInputChange`, `handleSubmit` | **Gate 11 — Tuition & Fee Assessment Setup:** Program-level financial configuration for Accounting Officer (read-only view for non-accounting roles). Configures per-unit tuition rate, miscellaneous fees, laboratory fee per lab unit, registration fee, installment surcharge, and downpayment percentage. Saving propagates installment charge updates to Gate 13 assessments via `saveTuitionRate()`. |
| `src/components/StudentClearanceGate.jsx` + `.css` | 451 + 867 | `StudentClearanceGate`, `handleApproveAll`, `handleToggleSignatory`, `handlePrintSlip` | **Gate 12 — Parallel Academic Clearance:** Tracks 5 parallel clearance signatories (Library, Accounting/Finance, Student Affairs/Corps, Laboratory/Equipment, Registrar) per cadet. Allows toggling individual office clearance statuses, one-click approve-all, printable Cadet Academic Clearance Slip preview, and progression to Interim Evaluation (`gate-13`) once cleared. |
| `src/components/InterimEvaluationHub.jsx` + `.css` | 822 + 946 | `InterimEvaluationHub`, `handleAddSubject`, `handleRemoveSubject`, `handleAssignSection`, `handleSaveSchedule`, `handlePrintAssessment` | **Gate 13 — 3-Tab Interim Evaluation & Assessment Hub:** Evaluates returning cadets across 3 tabs: (1) Past Academic Grades & Curriculum Audit, (2) Eligible Offered Subjects & Conflict-Checked Section Assignment (uses `checkScheduleConflict()`), and (3) Real-Time Tuition & Fee Assessment Calculation pulling live rates from Gate 11 (`getTuitionRateByProgram()`), with printable Assessment Slip and handoff to Cashier POS (`gate-14b`). |
| `src/components/CashierSeriesManager.jsx` + `.css` | 267 + 366 | `CashierSeriesManager`, `handleCashierChange`, `handleSubmit` | **Gate 14A — Receipt Series Manager:** Assigns Official Receipt (OR) numeric ranges (prefix, start number, end number, current pointer) to specific cashiers, tracks remaining receipts and utilization progress bars, and persists via `assignReceiptSeries()`. |
| `src/components/CashierRegisterPOS.jsx` + `.css` | 580 + 1,194 | `CashierRegisterPOS`, `handlePostPayment`, `handlePrint` | **Gate 14B — Cashier Register POS:** Payment collection terminal for assessed cadets. Supports selecting Full Payment vs. Installment plan, payment tender method (Cash, GCash, Bank Transfer, Check), amount tendered & change calculation, automatic OR number consumption from Gate 14A (`postPaymentAndIssueReceipt()`), and printable Official Receipt view with link to Gate 15 (`gate-15`). |
| `src/components/RegistrarEnrollmentConfirm.jsx` + `.css` | 463 + 796 | `RegistrarEnrollmentConfirm`, `handleConfirmEnrollment`, `handleOpenCOE`, `handlePrint` | **Gate 15 — Enrollment Confirmation & COE:** Lists paid cadets ready for official enrollment confirmation. Confirms enrollment via `confirmEnrollment()` and generates a formal, printable Certificate of Enrollment (COE) displaying cadet metadata, enrolled subjects/sections/schedules, and official OR payment reference. |

---

### 5.5 Cadet Biodata & Legacy Dashboard Components

| File | Lines | Components / Functions | Features |
|---|---:|---|---|
| `src/components/StudentProfileForm.jsx` + `.css` | 1,797 + 364 | `StudentProfileForm`, `handleChange`, `handleToggleSamePermanent`, `handleToggleSameGuardian`, `handlePhotoUpload`, `handleDocumentSimulateUpload`, `handleSubmit` | 5-step Philippine standard cadet biodata form rendered inside a constrained bond-paper document sheet: (1) Personal Information & 2×2 Photo, (2) Family Background, (3) Address Information with "Same as Current" smart-copy checkboxes, (4) Educational Background, and (5) 8-Document Repository upload simulator & Digital Legal Oath. |
| `src/components/ProfileProgressSidebar.jsx` | 229 | `ProfileProgressSidebar` | Right-side rail paired with `StudentProfileForm`. Displays an animated SVG circular completion gauge (`80%`, `4 of 5 done`), last-saved timestamp, clickable 5-step document section checklist, and Print/Export PDF trigger. |
| `src/components/MainContent.jsx` | 155 | `MainContent` | Legacy ClassIn-style `Dashboard` (`home`) center column featuring a filter dropdown (`All`, `My Classes`, `Public Lessons`, `Archived`), `Create a class` CTA card, and created class list cards. |
| `src/components/TodoList.jsx` | 68 | `TodoList` | Legacy `Dashboard` (`home`) right rail displaying the "Next 24 hours" scheduled lesson card (`111426 1400 Lucy`) with an `Enter` action button. |
| `src/components/CreateClassModal.jsx` | 110 | `CreateClassModal`, `handleSubmit` | Modal form to create a new class (`className`, `subject`, `time`, `type`). *(Note: expects prop `onAddClass`, while `App.jsx` currently passes `onCreateClass`.)* |
| `src/components/EnterClassModal.jsx` | 189 | `EnterClassModal` | Simulated live virtual classroom modal with toggleable Mic, Camera, Hand Raise, Screen Share, and Leave controls. |

---

### 5.6 Central State Store & Mock Data (`src/data/examMockData.js` — 2,651 lines)

Organized into domain datasets plus an in-memory reactive pub/sub API:

- **Role & User Constants:** `STAFF_ROLES`, `CURRENT_STAFF_USER`, `EVP_STAFF_USER`, `CADET_JUAN_DELA_CRUZ`, `ROLE_TAB_MAP`, `SYSTEM_ROLES`.
- **Gates 1–5 Seed Data:** `INITIAL_EXAM_CONFIG`, `INITIAL_QUESTION_BANK`, `INITIAL_PUBLISHED_REVISION`, `INITIAL_APPLICANT`, `EXAM_ANSWER_KEYS`, `INITIAL_REFERRAL`, `INITIAL_REFERRAL_SLIP`, `INITIAL_APTITUDE_REFERRALS`, `INITIAL_LEGACY_MIGRATIONS`, `EXAM_VERSIONS`, `INITIAL_MIGRATION_STUDENTS`.
- **Gates 7–15 Seed Collections:** `subjects`, `curricula`, `enrollmentRuns`, `sections`, `tuitionRates`, `clearances`, `interimEvaluations`, `assessments`, `receiptSeries`, `officialReceipts`.
- **Reactive CRUD & Subscription Functions:**
  - *Subjects (Gate 7):* `getSubjects`, `subscribeSubjects`, `addSubject`, `updateSubject`, `deleteSubject`
  - *Curricula (Gate 8):* `getCurricula`, `subscribeCurricula`, `saveCurriculum`
  - *Enrollment Runs (Gate 9):* `getEnrollmentRuns`, `getActiveEnrollmentRun`, `subscribeEnrollmentRuns`, `saveEnrollmentRun`
  - *Sections & Conflict Detection (Gate 10 & 13):* `getSections`, `subscribeSections`, `addSection`, `updateSection`, `deleteSection`, `checkScheduleConflict`
  - *Tuition & Assessments (Gate 11 & 13):* `getTuitionRates`, `subscribeTuitionRates`, `getTuitionRateByProgram`, `getCourseInstallmentCharge`, `saveTuitionRate`, `getAssessments`, `subscribeAssessments`, `addAssessment`, `updateAssessmentsInstallmentCharge`, `getInterimEvaluationWithAssessment`
  - *Clearances (Gate 12):* `getClearances`, `subscribeClearances`, `approveClearance`, `updateClearanceSignatory`
  - *Cashier OR Series & POS (Gate 14A & 14B):* `getReceiptSeries`, `subscribeReceiptSeries`, `assignReceiptSeries`, `consumeNextReceiptNumber`, `getOfficialReceipts`, `subscribeOfficialReceipts`, `postPaymentAndIssueReceipt`
  - *Enrollment Confirmation (Gate 15):* `getEnrolledCadets`, `subscribeEnrolledCadets`, `confirmEnrollment`

---

### 5.7 Database Schema (`database/schema.sql` — 262 lines)

PostgreSQL DDL defining the Admissions & Examination domain (Gates 1–6):

- **Tables (10):**
  1. `staff_roles` — Institutional staff role definitions
  2. `staff_accounts` — Staff user records linked to roles and PRC/RPM credentials
  3. `applications` — Freshman applicant records & admission status lifecycle
  4. `exams` — Master entrance examination configurations
  5. `exam_revisions` — Versioned, immutable published exam snapshots
  6. `exam_answer_keys` — Secure answer key records per exam revision
  7. `exam_attempts` — Applicant exam submissions, scores, and pass/fail outcomes
  8. `aptitude_referrals` — Guidance referrals, scheduled test dates, RPM scores, and faculty release flags
  9. `legacy_exam_migrations` — Historical imported exam/aptitude records
  10. `exam_system_audit_logs` — Actor-attributed audit trail
- **Indexes (7):** `idx_exam_revisions_status`, `idx_exam_attempts_app`, `idx_aptitude_referrals_app`, `idx_aptitude_referrals_status`, `idx_aptitude_referrals_faculty`, `idx_legacy_migrations_status` *(references `legacy_migrations` instead of `legacy_exam_migrations`)*, `idx_audit_logs_actor`.

---

### 5.8 Assets & Specification Documents

- **Static / Bundled Assets (`public/` and `src/assets/`):** Brand logos (`scmbt_logo.svg`, `scmbt_logo.png`), maritime crests (`SCMBT_Crest.png`, `Maritime_College_Seal_Emblem.png`), mobile center CTA emblem (`scmbt-ship-menu.png`), and starter icons (`favicon.svg`, `icons.svg`, `hero.png`, `react.svg`, `vite.svg`).
- **Blueprint & Design Guides:**
  - `PROJECT_BLUEPRINT.md` — End-to-end SCMBT institutional system architecture and workflow blueprint.
  - `SCMBT_DESIGN_SYSTEM.md` — Color tokens, typography, 3-column layout grid, and biodata form specs.
  - `SCMBT_UNSLOP_PLAYBOOK.md` & `UNSLOP.md` — High-craft UI heuristics eliminating generic AI styling.
  - `PROMPT_ANALYSIS.md` — Documented design analysis of header unslopping rules.
  - `README.md` — Original ClassIn UI boilerplate documentation.
- **Execution Specs (Gates 7–15):** `00_DATA_AND_ROUTING_FOUNDATION.md` through `05_CASHIER_POS_AND_ENROLLMENT.md` (with identical duplicate files `EXECUTION_SPEC_00.md` through `EXECUTION_SPEC_05.md`).

---

## 6. End-to-End Application Workflows

```mermaid
flowchart LR
    subgraph Admissions["Admissions & Guidance (Gates 1–6)"]
        A1["Gate 1: Exam Bank Setup"] --> A2["Gate 2: Applicant Exam Runner"]
        A2 -- "Pass" --> Prof["Cadet Profile Biodata"]
        A2 -- "Fail (Max Retakes)" --> A3["Gate 3: Referral Slip"]
        A3 --> A4["Gate 4: RPM Aptitude Encoding"]
        A5["Gate 5: Legacy Migration"] --> A4
        A4 -- "Faculty Release" --> A6["Gate 6: Faculty Class Roster"]
    end

    subgraph Enrollment["Registrar, Accounting & Cashier (Gates 7–15)"]
        R7["Gate 7: Subjects"] --> R8["Gate 8: Curriculum"]
        R8 --> R9["Gate 9: Enrollment Run"]
        R9 --> R10["Gate 10: Sections & Slots"]
        Ac11["Gate 11: Tuition & Fees"] --> E13
        C12["Gate 12: 5-Office Clearance"] --> E13["Gate 13: Interim Evaluation & Assessment"]
        R10 --> E13
        Ca14A["Gate 14A: OR Series"] --> Ca14B["Gate 14B: Cashier POS & OR"]
        E13 --> Ca14B
        Ca14B --> R15["Gate 15: Enrollment Confirm & COE"]
    end
```

---

## 7. Verified Architectural Observations & Technical Notes

1. **No Live Backend Connected Yet:** All frontend CRUD operations currently mutate in-memory arrays inside `src/data/examMockData.js`; live Supabase persistence, RLS, and server functions are scheduled for **Prompt 03** and **Prompt 04** (see `docs/NAVIS_V3_ARCHITECTURE_RECONCILIATION.md`).
2. **Migration Baseline vs. Legacy Blueprint:** `database/migrations/0001`–`0010` + `database/seeds/0001_dev_seed_multicampus.sql` provide the authoritative **62-table multi-campus PostgreSQL 15+ baseline** (superseding the legacy 10-table `database/schema.sql`, which remains archived for historical reference).
3. **V3 Role & Portal Reconciliation Required (Scheduled for Prompt 02–05):**
   - Rename general role `cadet` → `student`, add `applicant`, retain maritime cadet strictly as a classification, and disable production self-role switching (`ALLOW_ROLE_SWITCH`).
   - Replace direct `cadet` routing to 5 staff operational screens (`enrollment.clearance`, `enrollment.evaluation`, `registrar.enrollment_confirm`, `accounting.tuition`, `cashier.pos`) with dedicated Student and Applicant portal containers matching `NAVIS_V3_Screen_Architecture/02-portal-navigation.json`.
   - Fix `pol_final_grades_read` RLS in `database/migrations/0009_rls_policies_bolt_cloud.sql` during Prompt 03 so unpublished grades are never exposed to students.
   - Reconcile frontend vs. SQL seed permission codes and add missing V3 entities (`enrollment_requests`, `subject_recommendations`, `student_curriculum_assignments`, `transcript_requests`, `official_document_issuances`, `payment_checkout_sessions`, `payment_gateway_events`, `payment_allocations`) in ordered migrations (`0011+`).
4. **Duplicate Reference Files:**
   - `EXECUTION_SPEC_00.md`–`EXECUTION_SPEC_05.md` are byte-for-byte duplicates of `00_DATA_AND_ROUTING_FOUNDATION.md`–`05_CASHIER_POS_AND_ENROLLMENT.md`.
   - Brand images (`SCMBT_Crest.png`, `Maritime_College_Seal_Emblem.png`, `scmbt_logo.svg`, `scmbt_logo.png`, `scmbt-ship-menu.png`) exist in both `public/` and `src/assets/`.
5. **Unused Boilerplate:** `src/App.css` is unused and left over from the initial Vite React template.
