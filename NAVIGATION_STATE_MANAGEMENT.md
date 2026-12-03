# NAVIS EIMS — Navigation State Management (`NAVIGATION_STATE_MANAGEMENT.md`)

> **Provider:** `src/navigation/NavigationProvider.jsx`  
> **Hook:** `useNavigation()` (`src/navigation/useNavigation.js`)

---

## 1. Tracked Navigation State Variables

| State Key | Type | Purpose |
|---|---|---|
| `activeRole` | `string` | Active institutional role key (e.g., `registrar`, `cashier`, `cadet`). |
| `activeTree` | `NavItem[]` | Validated and permission-filtered root menu tree for `activeRole`. |
| `navigationStack` | `GroupItem[]` | Ordered stack of entered parent groups (`[]` = root main menu, `[G1]` = depth 2, `[G1, G2]` = depth 3). |
| `currentLevel` | `number` | `navigationStack.length + 1` (`1` = root, `2` = first submenu, `3` = nested submenu). |
| `activeGroup` | `GroupItem \| null` | Top of `navigationStack` (`navigationStack[navigationStack.length - 1] || null`). |
| `currentMenuItems` | `NavItem[]` | Visible items for the current level (`activeTree` at root, `activeGroup.children` in a submenu). |
| `activePage` | `string` | Currently mounted workspace `tab_id` (decoupled from `navigationStack` and `isCollapsed`). |
| `isCollapsed` | `boolean` | Expanded (`false`, `220px`) vs. Collapsed (`true`, `82px` floating capsule). |
| `previousLevel` | `{ items, group, depth } \| null` | Transient outgoing menu snapshot rendered during horizontal slide transition (`220ms`). |
| `transitionDirection` | `'forward' \| 'backward' \| null` | Controls directional slide classes (`forward` = slide left/in from right; `backward` = slide right/in from left). |
| `isTransitioning` | `boolean` | Concurrency lock preventing overlapping clicks during active `220ms` slide transitions. |
| `breadcrumbs` | `Breadcrumb[]` | Derived hierarchy from root -> ancestor groups -> active page. |

---

## 2. State Transition Rules

```mermaid
stateDiagram-v2
    [*] --> RootMenu: Load Role Tree (stack = [])
    RootMenu --> SubmenuL2: openGroup(G1) [slide forward, activePage unchanged]
    SubmenuL2 --> SubmenuL3: openGroup(G2) [slide forward, activePage unchanged]
    SubmenuL3 --> SubmenuL2: goBack() [slide backward to immediate parent]
    SubmenuL2 --> RootMenu: goBack() [slide backward to root]
    RootMenu --> RootMenu: toggleCollapse() [stack & activePage preserved]
    SubmenuL2 --> SubmenuL2: toggleCollapse() [stack & activePage preserved]
    SubmenuL2 --> RootMenu: switchRole(R2) [clear stack, load R2 tree, select authorized default page]
```

### Invariants Enforced by `NavigationProvider`
1. **Menu vs. Page Separation:** Calling `openGroup()`, `goBack()`, or `toggleCollapse()` NEVER changes `activePage` and NEVER unmounts or resets unsaved workspace state.
2. **Collapsed Continuity:** Collapsing or expanding the sidebar preserves `navigationStack` and `currentLevel`. Clicking a group icon while collapsed drills into its child icons inside `.floating-nav-capsule` without expanding the sidebar.
3. **Immediate Parent Return:** `goBack()` pops only the top entry (`navigationStack.slice(0, -1)`), returning to the immediate parent menu rather than jumping to root.
4. **Role Switch Reset:** `switchRole(newRoleKey, targetTab)` clears any in-flight transitions and the previous role's `navigationStack`, loads the new role's tree, and selects an authorized page (never retaining an unauthorized page from the previous role).
5. **Path Reconstruction on Direct Access:** `navigateToPage(tabId, { reconstructPath: true })` (used by `CommandSearchModal`, cross-page buttons, mobile navigation, and `?page=` direct URLs) verifies `canRoleAccessTab(activeRole, tabId)` first; if authorized, it computes `findNavigationPathForTab(activeTree, tabId)` so the sidebar highlights the active page inside its exact menu level.
6. **Reduced Motion Compliance:** When `prefers-reduced-motion: reduce` is active, `runTransition()` performs an immediate level swap with zero animation delay.
