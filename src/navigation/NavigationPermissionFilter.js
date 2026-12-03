import {
  ICON_REGISTRY,
  PAGE_REGISTRY,
  getRolePermissions,
  getPageByKey,
  getPageByTabId,
} from './NavigationRegistry.js';

const ALLOWED_ITEM_TYPES = new Set(['group', 'page', 'back', 'utility']);

/**
 * Validates a role navigation configuration document against structural,
 * icon, page registry, and depth/limit rules (Sections 04, 13, 14, 15).
 */
export function validateNavigationConfig(roleConfig) {
  const errors = [];
  const warnings = [];

  if (!roleConfig || typeof roleConfig !== 'object') {
    return { valid: false, errors: ['Navigation configuration must be an object.'], warnings };
  }

  const maxVisible = Number(roleConfig.navigation_settings?.max_visible_items || 7);
  const maxDepth = Number(roleConfig.navigation_settings?.recommended_max_depth || 3);
  const seenIds = new Set();
  const seenPageKeys = new Set();

  if (!Array.isArray(roleConfig.items)) {
    errors.push(`Role "${roleConfig.role_key}" is missing an items array.`);
    return { valid: false, errors, warnings };
  }

  const walk = (items, depth, parentLabel) => {
    // Submenus include 1 generated Back item in the visible count
    const visibleSlots = depth === 1 ? items.filter((i) => i.enabled !== false).length : items.filter((i) => i.enabled !== false).length + 1;
    if (visibleSlots > maxVisible) {
      warnings.push(
        `Level "${parentLabel}" (depth ${depth}) has ${visibleSlots} visible items, exceeding limit ${maxVisible}.`
      );
    }
    if (depth > maxDepth) {
      warnings.push(`Level "${parentLabel}" exceeds recommended max depth (${maxDepth}).`);
    }

    for (const item of items) {
      if (!item || typeof item !== 'object') {
        errors.push(`Invalid menu item at depth ${depth}.`);
        continue;
      }
      if (!item.id || typeof item.id !== 'string') {
        errors.push(`Menu item missing stable string id at depth ${depth}.`);
      } else if (seenIds.has(item.id)) {
        errors.push(`Duplicate menu item id "${item.id}" in role "${roleConfig.role_key}".`);
      } else {
        seenIds.add(item.id);
      }

      if (!ALLOWED_ITEM_TYPES.has(item.type)) {
        errors.push(`Unsupported item type "${item.type}" on "${item.id}".`);
      }
      if (item.type === 'back') {
        errors.push(`Static Back item "${item.id}" must not be stored in configuration JSON.`);
      }
      if (!ICON_REGISTRY[item.icon_key]) {
        errors.push(`Unregistered icon_key "${item.icon_key}" on "${item.id}".`);
      }

      if (item.type === 'page') {
        if (!item.page_key || !PAGE_REGISTRY[item.page_key]) {
          errors.push(`Unknown page_key "${item.page_key}" on "${item.id}".`);
        } else if (seenPageKeys.has(item.page_key)) {
          warnings.push(`Duplicate page reference "${item.page_key}" in role "${roleConfig.role_key}".`);
        } else {
          seenPageKeys.add(item.page_key);
        }
      }

      if (item.type === 'group') {
        if (!Array.isArray(item.children) || item.children.length === 0) {
          warnings.push(`Group "${item.id}" has no child items.`);
        } else {
          walk(item.children, depth + 1, item.label || item.id);
        }
      }
    }
  };

  walk(roleConfig.items, 1, 'root');
  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Checks if a permission Set satisfies all required permissions of an item.
 */
export function hasAllPermissions(permissionSet, requiredPermissions = []) {
  if (!Array.isArray(requiredPermissions) || requiredPermissions.length === 0) {
    return true;
  }
  return requiredPermissions.every((perm) => permissionSet.has(perm));
}

/**
 * Filters a navigation tree strictly against the active user's authoritative
 * permission set (Section 13 & 20). Automatically prunes disabled items,
 * unauthorized pages, and groups with zero authorized children.
 */
export function filterNavigationItems(items, roleKey, maxVisibleItems = 7, depth = 1) {
  const permissionSet = getRolePermissions(roleKey);
  const maxChildrenForLevel = depth === 1 ? maxVisibleItems : Math.max(1, maxVisibleItems - 1);

  const sorted = [...(items || [])]
    .filter((item) => item && item.enabled !== false && item.type !== 'back')
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

  const filtered = [];

  for (const item of sorted) {
    if (!hasAllPermissions(permissionSet, item.required_permissions)) {
      continue;
    }

    if (item.type === 'page') {
      const pageMeta = getPageByKey(item.page_key);
      if (!pageMeta) continue;
      if (!permissionSet.has(pageMeta.screen_permission)) continue;
      filtered.push({
        ...item,
        tab_id: pageMeta.tab_id,
        page_meta: pageMeta,
      });
    } else if (item.type === 'group') {
      const authorizedChildren = filterNavigationItems(
        item.children || [],
        roleKey,
        maxVisibleItems,
        depth + 1
      );
      // Hide a group when it has no authorized child items
      if (authorizedChildren.length > 0) {
        filtered.push({
          ...item,
          children: authorizedChildren,
        });
      }
    } else if (item.type === 'utility') {
      filtered.push({ ...item });
    }
  }

  return filtered.slice(0, maxChildrenForLevel);
}

/**
 * Authoritative route-level page authorization check (Section 20).
 */
export function canRoleAccessTab(roleKey, tabId) {
  const pageMeta = getPageByTabId(tabId);
  if (!pageMeta) return false;
  const permissionSet = getRolePermissions(roleKey);
  return permissionSet.has(pageMeta.screen_permission);
}

/**
 * Flattens all authorized pages reachable in a filtered navigation tree,
 * along with their parent group path for Command Search & breadcrumb display.
 */
export function collectAuthorizedPages(treeItems, groupPath = []) {
  const pages = [];
  for (const item of treeItems || []) {
    if (item.type === 'page') {
      pages.push({
        ...item,
        groupPath,
      });
    } else if (item.type === 'group' && Array.isArray(item.children)) {
      pages.push(...collectAuthorizedPages(item.children, [...groupPath, item]));
    }
  }
  return pages;
}

/**
 * Reconstructs the exact navigation stack (array of ancestor group nodes)
 * leading to a target tab_id so direct access, command search, or cross-page
 * triggers highlight the active page inside its exact menu level (Section 17).
 */
export function findNavigationPathForTab(treeItems, targetTabId, currentPath = []) {
  for (const item of treeItems || []) {
    if (item.type === 'page' && item.tab_id === targetTabId) {
      return currentPath;
    }
    if (item.type === 'group' && Array.isArray(item.children)) {
      const found = findNavigationPathForTab(item.children, targetTabId, [...currentPath, item]);
      if (found) return found;
    }
  }
  return null;
}

/**
 * Checks whether a group node contains the currently active tab anywhere in its subtree.
 */
export function doesGroupContainTab(groupNode, targetTabId) {
  if (!groupNode || !Array.isArray(groupNode.children)) return false;
  return Boolean(findNavigationPathForTab(groupNode.children, targetTabId, []));
}
