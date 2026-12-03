import React from 'react';
import SidebarBackItem from './SidebarBackItem';
import SidebarGroupHeader from './SidebarGroupHeader';
import SidebarMenuItem from './SidebarMenuItem';
import { doesGroupContainTab } from '../../navigation/NavigationPermissionFilter';

/**
 * SidebarMenu
 * Implements full submenu replacement with horizontal slide transitions (180-250ms).
 * - Never renders main menu and submenu simultaneously except briefly during slide swap
 * - Never expands inline accordions
 * - Preserves current level when collapsed/expanded
 */
export default function SidebarMenu({
  items,
  activeGroup,
  parentLabel,
  currentLevel,
  previousLevel,
  transitionDirection,
  isTransitioning,
  activePage,
  isCollapsed,
  transitionDurationMs = 220,
  onOpenGroup,
  onSelectPage,
  onGoBack,
}) {
  const handleItemSelect = (item) => {
    if (item.type === 'group') {
      onOpenGroup(item);
    } else if (item.type === 'page') {
      onSelectPage(item.tab_id);
    }
  };

  const renderLevelContent = (levelItems, levelGroup, levelDepth, isOutgoing = false) => {
    const isSubmenu = Boolean(levelGroup);

    if (isCollapsed) {
      return (
        <div className="capsule-menu-items" role="menu">
          {isSubmenu && (
            <SidebarBackItem
              isCollapsed
              parentLabel={parentLabel}
              onBack={onGoBack}
              disabled={isOutgoing || isTransitioning}
            />
          )}
          {levelItems.map((item) => {
            const isActive = item.type === 'page' && item.tab_id === activePage;
            const hasActiveChild =
              item.type === 'group' && doesGroupContainTab(item, activePage);
            return (
              <SidebarMenuItem
                key={item.id}
                item={item}
                isCollapsed
                isActive={isActive}
                hasActiveDescendant={hasActiveChild}
                onSelect={handleItemSelect}
                disabled={isOutgoing || isTransitioning}
              />
            );
          })}
        </div>
      );
    }

    return (
      <div className="expanded-menu-level">
        {isSubmenu && (
          <SidebarGroupHeader groupLabel={levelGroup.label} depth={levelDepth} />
        )}
        <ul className="prod-nav-list" role="menu">
          {isSubmenu && (
            <SidebarBackItem
              isCollapsed={false}
              parentLabel={parentLabel}
              onBack={onGoBack}
              disabled={isOutgoing || isTransitioning}
            />
          )}
          {levelItems.map((item) => {
            const isActive = item.type === 'page' && item.tab_id === activePage;
            const hasActiveChild =
              item.type === 'group' && doesGroupContainTab(item, activePage);
            return (
              <SidebarMenuItem
                key={item.id}
                item={item}
                isCollapsed={false}
                isActive={isActive}
                hasActiveDescendant={hasActiveChild}
                onSelect={handleItemSelect}
                disabled={isOutgoing || isTransitioning}
              />
            );
          })}
        </ul>
      </div>
    );
  };

  const incomingClass =
    transitionDirection === 'forward'
      ? 'nav-slide-in-from-right'
      : transitionDirection === 'backward'
      ? 'nav-slide-in-from-left'
      : '';

  const outgoingClass =
    transitionDirection === 'forward'
      ? 'nav-slide-out-to-left'
      : transitionDirection === 'backward'
      ? 'nav-slide-out-to-right'
      : '';

  const styleVars = { '--nav-transition-ms': `${transitionDurationMs}ms` };

  if (isCollapsed) {
    return (
      <nav
        className="floating-nav-capsule"
        aria-label="Collapsed Navigation Menu"
        style={styleVars}
      >
        <div className={`sidebar-nav-viewport collapsed-viewport ${isTransitioning ? 'is-transitioning' : ''}`}>
          {previousLevel && (
            <div
              className={`sidebar-nav-layer sidebar-nav-outgoing ${outgoingClass}`}
              aria-hidden="true"
            >
              {renderLevelContent(
                previousLevel.items,
                previousLevel.group,
                previousLevel.depth,
                true
              )}
            </div>
          )}
          <div
            key={activeGroup ? activeGroup.id : 'root'}
            className={`sidebar-nav-layer sidebar-nav-incoming ${incomingClass}`}
          >
            {renderLevelContent(items, activeGroup, currentLevel, false)}
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav
      className="sidebar-nav-container"
      aria-label="Primary Role Navigation"
      style={styleVars}
    >
      <div className={`sidebar-nav-viewport ${isTransitioning ? 'is-transitioning' : ''}`}>
        {previousLevel && (
          <div
            className={`sidebar-nav-layer sidebar-nav-outgoing ${outgoingClass}`}
            aria-hidden="true"
          >
            {renderLevelContent(
              previousLevel.items,
              previousLevel.group,
              previousLevel.depth,
              true
            )}
          </div>
        )}
        <div
          key={activeGroup ? activeGroup.id : 'root'}
          className={`sidebar-nav-layer sidebar-nav-incoming ${incomingClass}`}
        >
          {renderLevelContent(items, activeGroup, currentLevel, false)}
        </div>
      </div>
    </nav>
  );
}
