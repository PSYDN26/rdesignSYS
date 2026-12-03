# NAVIS EIMS — Navigation Configuration Schema (`NAVIGATION_CONFIGURATION_SCHEMA.md`)

> **Configuration Family:** `interface.navigation`  
> **Schema Version:** `1.0.0` (PostgreSQL `configuration_schemas` via `database/migrations/0010_interface_navigation_registry.sql`)  
> **Runtime Source:** `navigation-config.json` (loaded by `src/navigation/NavigationConfigurationService.js`)

---

## 1. JSON Schema Definition (Draft 2020-12)

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "NAVIS Role Navigation Configuration",
  "type": "object",
  "required": ["schema_version", "role_key", "navigation_settings", "items"],
  "properties": {
    "schema_version": { "type": "integer", "minimum": 1 },
    "role_key": { "type": "string", "minLength": 1 },
    "default_page_key": { "type": "string" },
    "navigation_settings": {
      "type": "object",
      "required": ["max_visible_items", "recommended_max_depth", "back_position", "submenu_behavior", "transition"],
      "properties": {
        "max_visible_items": { "type": "integer", "minimum": 2, "maximum": 12, "default": 7 },
        "recommended_max_depth": { "type": "integer", "minimum": 1, "maximum": 4, "default": 3 },
        "back_position": { "type": "string", "enum": ["first"] },
        "submenu_behavior": { "type": "string", "enum": ["replace"] },
        "transition": { "type": "string", "enum": ["horizontal_slide", "none"] },
        "transition_duration_ms": { "type": "integer", "minimum": 0, "maximum": 400, "default": 220 }
      }
    },
    "items": {
      "type": "array",
      "items": { "$ref": "#/$defs/navItem" }
    }
  },
  "$defs": {
    "navItem": {
      "type": "object",
      "required": ["id", "label", "icon_key", "type", "order", "enabled"],
      "properties": {
        "id": { "type": "string", "minLength": 1 },
        "label": { "type": "string", "minLength": 1, "maxLength": 40 },
        "icon_key": { "type": "string", "minLength": 1 },
        "type": { "type": "string", "enum": ["group", "page", "utility"] },
        "page_key": { "type": "string" },
        "action_key": { "type": "string" },
        "required_permissions": { "type": "array", "items": { "type": "string" } },
        "order": { "type": "integer", "minimum": 1 },
        "enabled": { "type": "boolean" },
        "children": { "type": "array", "items": { "$ref": "#/$defs/navItem" } }
      }
    }
  }
}
```

---

## 2. Field Rules & Validation Guarantees

| Property | Required | Validation Rule (`NavigationPermissionFilter.js` & Backend) |
|---|---|---|
| `id` | Yes | Unique stable string identifier within the role configuration. Duplicate IDs fail validation. |
| `label` | Yes | Concise single-line functional business label (max 40 chars). Never use raw Gate numbers as primary labels. |
| `icon_key` | Yes | Must exist in `ICON_REGISTRY` (`NavigationRegistry.js`). Arbitrary icon names or SVG strings are rejected. |
| `type` | Yes | Allowed in JSON: `group`, `page`, `utility`. Static `back` items in JSON are **explicitly rejected** because Back items are dynamically generated from `navigationStack`. |
| `page_key` | When `type = "page"` | Must exist in `PAGE_REGISTRY` (and relational `page_registry` in PostgreSQL). |
| `required_permissions` | Optional array | Checked against relational `ROLE_PERMISSION_MATRIX` / backend `permissions`. JSONB never grants permissions. |
| `children` | When `type = "group"` | Non-empty child array. Submenus are capped at `max_visible_items - 1` selectable items (6 by default) to reserve 1 slot for the generated `Back` item. Groups with zero authorized children after filtering are automatically hidden. |
| `order` | Yes | Ascending integer sort key (`>= 1`). |
| `enabled` | Yes | Boolean flag; `false` items are excluded before visible-limit slicing. |

---

## 3. Security & Non-Execution Rules

1. **Zero Executable Code:** No functions, expressions, or HTML strings are accepted or evaluated from JSONB.
2. **Authoritative Permission Split:** Even if a JSONB configuration adds a `page_key` for a role, `NavigationPermissionFilter` and `App.jsx` verify `screen_permission` against the relational permission catalog before rendering or mounting the page.
3. **Extensibility Without Sidebar Code Changes:** Adding a new page requires registering it in `PAGE_REGISTRY` / `page_registry` and adding an entry to `navigation-config.json` (or inserting a new approved `system_configurations` version) — zero changes to `SidebarShell`, `SidebarMenu`, or `SidebarMenuItem`.
