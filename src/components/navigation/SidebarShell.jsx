import React from 'react';
import { Anchor } from 'lucide-react';
import { useNavigation } from '../../navigation/useNavigation';
import SidebarToggle from './SidebarToggle';
import SidebarMenu from './SidebarMenu';
import SidebarMenuItem from './SidebarMenuItem';
import SidebarTooltip from './SidebarTooltip';

/**
 * SidebarShell
 * Single shared hierarchical sidebar container used by every user role.
 * Preserves existing SCMBT expanded (220px) and collapsed (82px floating capsule)
 * dimensions while keeping utilities separate from primary workflow navigation.
 */
export default function SidebarShell({ onUtilityAction }) {
  const {
    currentMenuItems,
    activeGroup,
    navigationStack,
    currentLevel,
    previousLevel,
    transitionDirection,
    isTransitioning,
    activePage,
    isCollapsed,
    utilities,
    navigationSettings,
    openGroup,
    goBack,
    navigateToPage,
    toggleCollapse,
  } = useNavigation();

  const parentLabel =
    navigationStack.length > 1
      ? navigationStack[navigationStack.length - 2].label
      : 'Main Menu';

  const handleUtilitySelect = (utilityItem) => {
    if (onUtilityAction) {
      onUtilityAction(utilityItem);
    } else if (utilityItem.action_key === 'auth.signout') {
      if (window.confirm('Are you sure you want to sign out?')) {
        alert('Signed out successfully.');
      }
    }
  };

  return (
    <aside
      className={`prod-sidebar ${isCollapsed ? 'collapsed' : 'expanded'}`}
      aria-label="Main Application Navigation"
    >
      <div className={isCollapsed ? 'sidebar-collapsed-content' : 'sidebar-expanded-content'}>
        {/* Top Brand / Crest Collapse Toggle */}
        <SidebarToggle isCollapsed={isCollapsed} onToggle={toggleCollapse} />

        {/* Hierarchical Drill-Down Menu (Submenu Replacement) */}
        <SidebarMenu
          items={currentMenuItems}
          activeGroup={activeGroup}
          parentLabel={parentLabel}
          currentLevel={currentLevel}
          previousLevel={previousLevel}
          transitionDirection={transitionDirection}
          isTransitioning={isTransitioning}
          activePage={activePage}
          isCollapsed={isCollapsed}
          transitionDurationMs={navigationSettings.transition_duration_ms}
          onOpenGroup={openGroup}
          onSelectPage={(tabId) => navigateToPage(tabId, { reconstructPath: false })}
          onGoBack={goBack}
        />

        {/* Separated Utilities Footer (Signout in Expanded; Anchor Expand Trigger in Collapsed) */}
        {isCollapsed ? (
          <div className="collapsed-bottom-wrapper">
            <SidebarTooltip label="Expand navigation" enabled>
              <button
                type="button"
                className="floating-anchor-btn"
                title="Expand sidebar"
                onClick={toggleCollapse}
                aria-label="Expand sidebar"
              >
                <Anchor size={20} strokeWidth={2.2} />
              </button>
            </SidebarTooltip>
          </div>
        ) : (
          <div className="sidebar-bottom-actions">
            <ul className="prod-nav-list">
              {utilities.map((utilItem) => (
                <SidebarMenuItem
                  key={utilItem.id}
                  item={utilItem}
                  isCollapsed={false}
                  onSelect={handleUtilitySelect}
                />
              ))}
            </ul>
          </div>
        )}
      </div>
    </aside>
  );
}
