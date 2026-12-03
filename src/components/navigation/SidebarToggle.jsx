import React from 'react';
import BrandLogo from '../BrandLogo';
import crestEmblem from '../../assets/SCMBT_Crest.png';
import SidebarTooltip from './SidebarTooltip';

/**
 * SidebarToggle
 * Preserves the SCMBT brand-click collapse/expand interaction:
 * - Expanded: Horizontal SCMBT BrandLogo
 * - Collapsed: Centered SCMBT Maritime Crest Emblem
 */
export default function SidebarToggle({ isCollapsed, onToggle }) {
  if (isCollapsed) {
    return (
      <div className="collapsed-crest-wrapper">
        <SidebarTooltip label="Expand navigation" enabled>
          <button
            type="button"
            onClick={onToggle}
            className="crest-btn"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <img
              src={crestEmblem}
              alt="SCMBT Maritime College Crest Emblem"
              className="collapsed-crest-img"
            />
          </button>
        </SidebarTooltip>
      </div>
    );
  }

  return (
    <div className="sidebar-brand-wrapper">
      <button
        type="button"
        onClick={onToggle}
        className="brand-logo-toggle-btn"
        title="Click logo to collapse sidebar"
        aria-label="Collapse sidebar"
      >
        <BrandLogo style={{ height: '44px', width: 'auto' }} />
      </button>
    </div>
  );
}
