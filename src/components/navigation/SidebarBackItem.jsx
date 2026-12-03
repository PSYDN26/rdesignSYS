import React from 'react';
import { ArrowLeft } from 'lucide-react';
import SidebarTooltip from './SidebarTooltip';

/**
 * SidebarBackItem
 * Generated dynamically from the navigation stack at the first position of every submenu.
 * - Expanded: Left-arrow icon + "Back" label
 * - Collapsed: Left-arrow icon only + tooltip
 */
export default function SidebarBackItem({
  isCollapsed,
  parentLabel = 'Main Menu',
  onBack,
  disabled = false,
}) {
  const tooltipText = `Back to ${parentLabel}`;

  if (isCollapsed) {
    return (
      <SidebarTooltip label={tooltipText} enabled>
        <button
          type="button"
          className="capsule-icon-btn capsule-back-btn"
          onClick={onBack}
          disabled={disabled}
          aria-label={tooltipText}
          title={tooltipText}
        >
          <ArrowLeft size={18} strokeWidth={2.2} />
        </button>
      </SidebarTooltip>
    );
  }

  return (
    <li>
      <button
        type="button"
        className="prod-nav-btn sidebar-back-btn"
        onClick={onBack}
        disabled={disabled}
        aria-label={tooltipText}
        title={tooltipText}
      >
        <ArrowLeft size={17} strokeWidth={2.2} />
        <span className="truncate">Back</span>
      </button>
    </li>
  );
}
