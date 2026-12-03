import React from 'react';

/**
 * SidebarTooltip
 * Lightweight CSS-driven tooltip active in collapsed sidebar mode.
 * Never shifts layout or creates floating accordions.
 */
export default function SidebarTooltip({ label, enabled = false, children }) {
  if (!enabled || !label) {
    return children;
  }

  return (
    <span className="sidebar-tooltip-wrap" data-tooltip={label}>
      {children}
      <span className="sidebar-tooltip-bubble" role="tooltip">
        {label}
      </span>
    </span>
  );
}
