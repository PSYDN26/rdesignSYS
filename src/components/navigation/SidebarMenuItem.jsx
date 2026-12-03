import React from 'react';
import { ChevronRight } from 'lucide-react';
import { getRegisteredIcon } from '../../navigation/NavigationRegistry';
import SidebarTooltip from './SidebarTooltip';

/**
 * SidebarMenuItem
 * Unified renderer for page, group, and utility menu items across both
 * expanded and collapsed sidebar states.
 * - Single-line label with consistent icon size and item height
 * - Shows submenu indicator for groups (chevron in expanded, subtle dot in collapsed)
 * - Highlights active page or parent group containing active page
 */
export default function SidebarMenuItem({
  item,
  isCollapsed,
  isActive = false,
  hasActiveDescendant = false,
  onSelect,
  disabled = false,
}) {
  const iconComponent = getRegisteredIcon(item.icon_key);
  const isGroup = item.type === 'group';
  const isSignout = item.action_key === 'auth.signout';

  const handleClick = () => {
    if (!disabled && onSelect) {
      onSelect(item);
    }
  };

  if (isCollapsed) {
    const tooltipLabel = isGroup ? `${item.label} (Submenu)` : item.label;
    return (
      <SidebarTooltip label={tooltipLabel} enabled>
        <button
          type="button"
          className={[
            'capsule-icon-btn',
            isActive ? 'active' : '',
            !isActive && hasActiveDescendant ? 'has-active-child' : '',
            isSignout ? 'capsule-signout-btn' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          onClick={handleClick}
          disabled={disabled}
          aria-label={tooltipLabel}
          aria-current={isActive ? 'page' : undefined}
          aria-haspopup={isGroup ? 'menu' : undefined}
          title={tooltipLabel}
        >
          {React.createElement(iconComponent, {
            size: 19,
            strokeWidth: isActive || hasActiveDescendant ? 2.2 : 1.8,
          })}
          {isGroup && <span className="capsule-submenu-dot" aria-hidden="true" />}
        </button>
      </SidebarTooltip>
    );
  }

  return (
    <li>
      <button
        type="button"
        className={[
          'prod-nav-btn',
          isActive ? 'active' : '',
          !isActive && hasActiveDescendant ? 'has-active-child' : '',
          isSignout ? 'signout-btn' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        onClick={handleClick}
        disabled={disabled}
        aria-current={isActive ? 'page' : undefined}
        aria-haspopup={isGroup ? 'menu' : undefined}
        title={item.label}
      >
        {React.createElement(iconComponent, {
          size: 18,
          strokeWidth: isActive || hasActiveDescendant ? 2.2 : 1.8,
          className: 'sidebar-item-icon',
        })}
        <span className="sidebar-item-label truncate">{item.label}</span>
        {isGroup && (
          <ChevronRight
            size={15}
            strokeWidth={2}
            className="sidebar-submenu-chevron"
            aria-hidden="true"
          />
        )}
      </button>
    </li>
  );
}
