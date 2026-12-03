# NAVIS EIMS — Hierarchical Sidebar Navigation Architecture (`NAVIGATION_ARCHITECTURE.md`)

> **Configuration Family:** `interface.navigation` (`navigation-config.json` & PostgreSQL Migration `0010`)  
> **UI Pattern:** Single shared configuration-driven drill-down sidebar with full submenu replacement and directional horizontal slide transitions (no accordions).

---

## 1. System Overview

The NAVIS EIMS navigation system replaces hardcoded flat role menus with a single reusable, configuration-driven hierarchical navigation architecture shared across **Desktop Sidebar (Expanded & Collapsed)**, **Command Search (`⌘K`)**, **System Settings Role Explorer**, and **Mobile Curved-Notch Bottom Navigation Drawer**.

```mermaid
flowchart TD
    JSON["navigation-config.json (or PG system_configurations: interface.navigation)"] --> CfgSvc["NavigationConfigurationService"]
    Reg["NavigationRegistry (PAGE_REGISTRY, ICON_REGISTRY, ROLE_PERMISSION_MATRIX)"] --> Filter["NavigationPermissionFilter"]
    CfgSvc --> Filter
    Filter --> Provider["NavigationProvider + useNavigation()"]

    Provider --> Desktop["SidebarShell -> SidebarToggle / SidebarMenu / SidebarGroupHeader / SidebarBackItem / SidebarMenuItem / SidebarTooltip"]
    Provider --> CmdK["CommandSearchModal (Permission-Filtered + Path Reconstruction)"]
    Provider --> Mobile["CircleBottomNav (Shared Tree + Hierarchical Replacement Drawer)"]
    Provider --> Router["App.jsx (Route-Level Authorization Guard & Direct URL Path Reconstruction)"]
    Provider --> Settings["SystemSettings (Shared Page Registry Consumer)"]
```

---

## 2. Core Components & Services

### Reusable Navigation Components (`src/components/navigation/`)
| Component | Responsibility |
|---|---|
| `SidebarShell.jsx` | Single shared sidebar container for all roles. Preserves approved SCMBT expanded (`220px`) and collapsed (`82px` floating capsule) widths. Separates primary workflow navigation from bottom utilities (`Signout`). |
| `SidebarToggle.jsx` | Institutional logo (`BrandLogo`) in expanded state and maritime crest (`SCMBT_Crest.png`) in collapsed state to toggle collapse without changing active page or menu level. |
| `SidebarMenu.jsx` | Renders the active navigation level inside `.sidebar-nav-viewport`. Replaces the entire visible menu list on drill-down/back using horizontal slide transitions (`220ms`, reduced-motion compliant, non-overlapping). |
| `SidebarGroupHeader.jsx` | Displays the active submenu group title (and depth indicator when depth > 2) in the expanded sidebar state. |
| `SidebarBackItem.jsx` | Dynamically generated from `navigationStack` at the **first position** of every submenu (`← Back` when expanded, `←` icon + tooltip when collapsed). Never rendered on root. |
| `SidebarMenuItem.jsx` | Unified renderer for `page`, `group`, and `utility` items using `ICON_REGISTRY`. Displays right chevron in expanded mode and amber dot indicator in collapsed mode for groups; highlights active pages and parent groups with active descendants. |
| `SidebarTooltip.jsx` | Hover/focus tooltip wrapper active in collapsed sidebar mode without shifting layout or floating accordions. |

### Navigation Services (`src/navigation/`)
| Module | Responsibility |
|---|---|
| `NavigationRegistry.js` | Single authoritative client-side mirror of `PAGE_REGISTRY`, `ICON_REGISTRY`, and four-tier `ROLE_PERMISSION_MATRIX` (`product:*:view`, `screen:*:view`, `operate:*`, `approve:*`). |
| `NavigationPermissionFilter.js` | Validates config structure/icons/page keys, rejects static `back` entries, prunes disabled/unauthorized items, hides empty groups, enforces `max_visible_items`, checks route access (`canRoleAccessTab`), and reconstructs ancestor paths (`findNavigationPathForTab`). |
| `NavigationConfigurationService.js` | Loads `navigation-config.json`, merges configurable settings (`max_visible_items = 7`), validates, filters, and resolves each role's safe default page. |
| `NavigationProvider.jsx` + `useNavigation.js` | Holds separated navigation state (`activeRole`, `activeTree`, `navigationStack`, `currentLevel`, `activeGroup`, `activePage`, `isCollapsed`, `previousLevel`, `transitionDirection`, `isTransitioning`, `breadcrumbs`). |

---

## 3. PostgreSQL & JSONB Persistence Alignment (Migration `0010`)

- **Relational Authority:** `users`, `roles`, `permissions`, `role_permissions`, `user_role_assignments`, `page_registry`, `role_navigation_bindings`, and `system_configurations` version/approval metadata.
- **JSONB Presentation:** Menu hierarchy, labels, `icon_key`, grouping, order, `navigation_settings` (`max_visible_items`, `recommended_max_depth`, `transition`, `transition_duration_ms`) stored in `system_configurations` under `config_type = 'interface.navigation'`.
- **Security Guarantee:** JSONB navigation documents NEVER grant permissions; backend and route guards validate exclusively against relational permissions and `page_registry`.

---

## 4. Key Implementation Decisions Recorded

1. **Single Source of Truth JSON:** `navigation-config.json` at repository root is directly imported by `NavigationConfigurationService.js`, eliminating drift between documentation and runtime behavior.
2. **Dynamic Back Generation:** `Back` items are synthesized from `navigationStack` in `SidebarMenu.jsx` and rejected by `validateNavigationConfig()` if manually duplicated in JSON.
3. **Tooltip Non-Clipping:** `.sidebar-nav-viewport` applies `overflow: hidden` strictly during active slide transitions (`.is-transitioning`) so collapsed-mode `SidebarTooltip` bubbles render cleanly at rest without clipping.
4. **Production Role-Switch Guard:** Role switching in `TopBar` and `CommandSearchModal` is gated behind `VITE_ALLOW_DEMO_ROLE_SWITCH !== 'false'` (and always removable in production builds) while `App.jsx` enforces route-level `canAccessTab(activeTab)` on every navigation path including `?page=` direct URLs.
5. **Separated TopBar Utilities:** `Support` and `Settings` remain beside the Notification Bell in `TopBar.jsx`, while `Signout` stays in the separated sidebar utilities footer.
