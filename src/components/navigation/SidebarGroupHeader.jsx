import React from 'react';

/**
 * SidebarGroupHeader
 * Displays the active submenu group title when the sidebar is expanded.
 */
export default function SidebarGroupHeader({ groupLabel, depth = 2 }) {
  if (!groupLabel) return null;

  return (
    <div className="sidebar-group-header" aria-label={`Current menu group: ${groupLabel}`}>
      <span className="sidebar-group-title truncate">{groupLabel}</span>
      {depth > 2 && <span className="sidebar-group-depth">L{depth}</span>}
    </div>
  );
}
