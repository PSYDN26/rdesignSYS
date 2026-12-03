# NAVIS EIMS — Navigation Acceptance Tests (`NAVIGATION_ACCEPTANCE_TESTS.md`)

Verification matrix covering every criterion in Section 22. Automated checks were executed against `navigation-config.json`, `NavigationRegistry.js`, `NavigationPermissionFilter.js`, `oxlint`, and `vite build`.

| Test ID | Acceptance Criterion | Verification Method | Result |
|---|---|---|---|
| **NAV-01** | Each main menu follows the configured item limit (`<= 7`) | Automated Node verification across all 8 roles (`registrar=5`, `evaluator=4`, `accounting=4`, `cashier=4`, `cadet=3`, `guidance=3`, `faculty=1`, `executive_vp=2`) | **PASS** |
| **NAV-02** | Each submenu follows the configured item limit (`<= 7` including `Back`, `<= 6` children) | Automated Node verification across every group in `navigation-config.json` (max = 6 incl. Back on `registrar.Enrollment`) | **PASS** |
| **NAV-03** | Child menus replace their parent menu (no inline accordions) | `SidebarMenu.jsx` replaces rendered list with `activeGroup.children`; outgoing snapshot exits horizontally and unmounts after `220ms` | **PASS** |
| **NAV-04** | Back item appears at the first position of every submenu and never on root | `SidebarMenu.jsx` renders `<SidebarBackItem />` before `levelItems.map(...)` only when `Boolean(levelGroup)`; `validateNavigationConfig()` rejects static `back` items in JSON | **PASS** |
| **NAV-05** | Back returns to the immediate parent menu (not always root) | `NavigationProvider.goBack()` pops exactly one level (`navigationStack.slice(0, -1)`) | **PASS** |
| **NAV-06** | Sidebar works in expanded (`220px`) and collapsed (`82px` floating capsule) states | `SidebarShell.jsx`, `SidebarMenu.jsx`, `SidebarMenuItem.jsx`, `SidebarTooltip.jsx` + `src/index.css` preserve exact SCMBT widths | **PASS** |
| **NAV-07** | Submenu navigation does not automatically expand a collapsed sidebar | `openGroup()` and `goBack()` only mutate `navigationStack`; `isCollapsed` is only toggled by `toggleCollapse()` | **PASS** |
| **NAV-08** | Sidebar state changes do not reset the active page or unsaved workspace data | `NavigationProvider` decouples `navigationStack` and `isCollapsed` from `activePage`; workspace components stay mounted | **PASS** |
| **NAV-09** | Each user sees only authorized menu items and empty groups are hidden | Automated negative test confirmed unauthorized group for `faculty` pruned to `0` items; all 8 roles match authorized sets with `0` extra/unauthorized items | **PASS** |
| **NAV-10** | Active page has visible active indicator (and parent group indicates active descendant) | `.active` styling on active page item + `.has-active-child` on ancestor group in both expanded and collapsed modes | **PASS** |
| **NAV-11** | Command search (`⌘K`) respects active role permissions & reconstructs path | `CommandSearchModal.jsx` reads strictly from `useNavigation().authorizedPages` and calls `navigateToPage(tabId, { reconstructPath: true })` | **PASS** |
| **NAV-12** | Direct page access respects authorization | `App.jsx` checks `canAccessTab(activeTab)` at the routing layer and blocks unauthorized `?page=` / cross-page calls with an alert banner | **PASS** |
| **NAV-13** | Horizontal transitions (`220ms`) do not move workspace and respect `prefers-reduced-motion` | Transitions run strictly inside `.sidebar-nav-viewport` with `isTransitioning` lock and `@media (prefers-reduced-motion: reduce)` override | **PASS** |
| **NAV-14** | Mobile navigation shares the same registry, permission filter, and hierarchical replacement | `CircleBottomNav.jsx` consumes `useNavigation()` and implements drill-down + Back inside its More drawer | **PASS** |
| **NAV-15** | All existing authorized pages remain accessible (zero lost pages) | Automated coverage check across all 8 roles against `ROLE_TAB_MAP`: `0` missing pages, `0` duplicate page references | **PASS** |
| **NAV-16** | Config supports new menu items without sidebar component changes | `SidebarShell`/`SidebarMenu`/`SidebarMenuItem` render purely from `NavigationConfigurationService` + `ICON_REGISTRY` + `PAGE_REGISTRY` | **PASS** |
| **NAV-17** | Static code quality, production bundle, and SQL migration integrity | `npm run lint` (`0 warnings, 0 errors`), `npm run build` (`vite build` succeeded), SQL check (`11 files, 62 tables, 0 errors`) | **PASS** |
