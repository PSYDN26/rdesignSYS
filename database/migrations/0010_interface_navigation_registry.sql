-- ============================================================================
-- NAVIS EIMS V2.0 — MIGRATION 0010
-- Relational Page Registry & Shared `interface.navigation` Configuration Schema
-- Persists Role-Based Hierarchical Sidebar Trees in JSONB while Keeping
-- Page & Permission Authority Strictly Relational (Section 15)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. RELATIONAL PAGE REGISTRY (AUTHORITATIVE PAGE METADATA)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS page_registry (
  page_key VARCHAR(80) PRIMARY KEY,
  legacy_tab_id VARCHAR(50) NOT NULL UNIQUE,
  feature_id VARCHAR(40) NOT NULL,
  product_code VARCHAR(40) NOT NULL REFERENCES products(code) ON DELETE RESTRICT,
  screen_permission_code VARCHAR(100) NOT NULL REFERENCES permissions(code) ON DELETE RESTRICT,
  default_label VARCHAR(80) NOT NULL,
  page_title VARCHAR(160) NOT NULL,
  default_icon_key VARCHAR(50) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_page_registry_product ON page_registry(product_code, is_active);

DROP TRIGGER IF EXISTS trg_page_registry_updated_at ON page_registry;
CREATE TRIGGER trg_page_registry_updated_at
  BEFORE UPDATE ON page_registry
  FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. ROLE-TO-NAVIGATION CONFIGURATION BINDING
-- Links each relational role to an approved `interface.navigation` JSONB version
-- inside `system_configurations` (JSONB is presentation-only, never security authority)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS role_navigation_bindings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID REFERENCES campuses(id) ON DELETE RESTRICT,
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  navigation_config_id UUID NOT NULL REFERENCES system_configurations(id) ON DELETE RESTRICT,
  assigned_by UUID REFERENCES users(id) ON DELETE SET NULL,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, campus_id, role_id)
);

-- ----------------------------------------------------------------------------
-- 3. REGISTER `interface.navigation` SCHEMA IN SHARED CONFIGURATION ENGINE
-- ----------------------------------------------------------------------------
INSERT INTO configuration_schemas (config_type, schema_version, json_schema, description)
VALUES (
  'interface.navigation',
  '1.0.0',
  '{
    "$schema": "https://json-schema.org/draft/2020-12/schema",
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
          "max_visible_items": { "type": "integer", "minimum": 2, "maximum": 12 },
          "recommended_max_depth": { "type": "integer", "minimum": 1, "maximum": 4 },
          "back_position": { "type": "string", "enum": ["first"] },
          "submenu_behavior": { "type": "string", "enum": ["replace"] },
          "transition": { "type": "string", "enum": ["horizontal_slide", "none"] },
          "transition_duration_ms": { "type": "integer", "minimum": 0, "maximum": 400 }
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
  }'::jsonb,
  'Declarative role-based hierarchical sidebar navigation tree (presentation hierarchy only; permissions are validated against relational permissions & page_registry tables).'
)
ON CONFLICT (config_type, schema_version) DO NOTHING;
