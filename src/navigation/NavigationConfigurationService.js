import rawNavigationConfig from '../../navigation-config.json';
import {
  validateNavigationConfig,
  filterNavigationItems,
  collectAuthorizedPages,
} from './NavigationPermissionFilter.js';
import { getPageByKey } from './NavigationRegistry.js';

/**
 * NavigationConfigurationService (Section 13, 15, 16)
 * Loads, validates, and resolves role-based navigation trees from configuration.
 * Designed so the underlying JSON source can be swapped seamlessly to
 * PostgreSQL `system_configurations` (`config_type = 'interface.navigation'`)
 * without changing any Sidebar UI components.
 */
class NavigationConfigurationServiceImpl {
  constructor(configSource) {
    this.config = configSource;
    this.runtimeSettingsOverride = null;
  }

  getDefaultSettings() {
    return {
      max_visible_items: 7,
      recommended_max_depth: 3,
      back_position: 'first',
      submenu_behavior: 'replace',
      transition: 'horizontal_slide',
      transition_duration_ms: 220,
      ...(this.config?.default_navigation_settings || {}),
      ...(this.runtimeSettingsOverride || {}),
    };
  }

  /**
   * Allows runtime adjustment of configurable navigation limits (e.g., max_visible_items).
   */
  setSettingsOverride(partialSettings) {
    this.runtimeSettingsOverride = partialSettings
      ? { ...(this.runtimeSettingsOverride || {}), ...partialSettings }
      : null;
  }

  getRawRoleConfig(roleKey) {
    return this.config?.roles?.[roleKey] || null;
  }

  getAllRoleKeys() {
    return Object.keys(this.config?.roles || {});
  }

  /**
   * Returns validated & permission-filtered navigation tree + settings for a role.
   */
  getNavigationForRole(roleKey) {
    const rawRole = this.getRawRoleConfig(roleKey);
    const settings = {
      ...this.getDefaultSettings(),
      ...(rawRole?.navigation_settings || {}),
      ...(this.runtimeSettingsOverride || {}),
    };

    if (!rawRole) {
      return {
        roleKey,
        settings,
        validation: { valid: false, errors: [`No navigation config for role "${roleKey}".`], warnings: [] },
        rootItems: [],
        utilities: this.getAuthorizedUtilities(roleKey),
        defaultTabId: 'home',
      };
    }

    const validation = validateNavigationConfig({
      ...rawRole,
      navigation_settings: settings,
    });

    const rootItems = filterNavigationItems(rawRole.items, roleKey, settings.max_visible_items, 1);
    const defaultPageMeta = getPageByKey(rawRole.default_page_key);
    const authorizedPages = collectAuthorizedPages(rootItems);
    const defaultTabId =
      defaultPageMeta && authorizedPages.some((p) => p.tab_id === defaultPageMeta.tab_id)
        ? defaultPageMeta.tab_id
        : authorizedPages[0]?.tab_id || 'settings';

    return {
      roleKey,
      settings,
      validation,
      rootItems,
      utilities: this.getAuthorizedUtilities(roleKey),
      defaultTabId,
    };
  }

  getAuthorizedUtilities(roleKey) {
    return filterNavigationItems(this.config?.utilities || [], roleKey, 7, 1);
  }
}

export const NavigationConfigurationService = new NavigationConfigurationServiceImpl(rawNavigationConfig);
