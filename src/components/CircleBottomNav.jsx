import React, { useState, useRef, useEffect } from 'react';
import {
  MoreHorizontal,
  ArrowLeft,
  ChevronRight,
  LogOut,
  X
} from 'lucide-react';
import shipMenuImg from '../assets/scmbt-ship-menu.png';
import { useNavigation } from '../navigation/useNavigation';
import { getRegisteredIcon } from '../navigation/NavigationRegistry';
import { doesGroupContainTab } from '../navigation/NavigationPermissionFilter';
import './CircleBottomNav.css';

/**
 * CircleBottomNav
 * Preserves the SCMBT full-bleed curved-notch mobile dock while sharing the exact
 * same configuration-driven NavigationProvider tree and permission filter as desktop.
 * Inside the More drawer, uses hierarchical submenu replacement with a first-position Back item.
 */
export default function CircleBottomNav({ onUtilityAction }) {
  const {
    activeTree,
    authorizedPages,
    activePage,
    utilities,
    navigateToPage,
  } = useNavigation();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerStack, setDrawerStack] = useState([]);
  const containerRef = useRef(null);
  const [navWidth, setNavWidth] = useState(390);

  useEffect(() => {
    if (!containerRef.current) return;
    const updateWidth = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        if (rect.width > 0) {
          setNavWidth(Math.round(rect.width));
        }
      }
    };
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Curved-notch SVG formula
  const height = 78;
  const c = navWidth / 2;
  const s = 61;
  const d = 42;
  const svgPath = `M 9 0 H ${c - s} C ${c - 35} 0 ${c - 36} ${d} ${c} ${d} C ${c + 36} ${d} ${c + 35} 0 ${c + s} 0 H ${navWidth - 9} Q ${navWidth} 0 ${navWidth} 9 V ${height} H 0 V 9 Q 0 0 9 0 Z`;

  // Derive top dock items directly from the active role's authorized pages (max 3 direct slots + Home CTA + More)
  const dockPages = authorizedPages.slice(0, 3);
  const homeTargetTab = authorizedPages.some((p) => p.tab_id === 'home')
    ? 'home'
    : authorizedPages[0]?.tab_id || 'settings';

  const activeDrawerGroup =
    drawerStack.length > 0 ? drawerStack[drawerStack.length - 1] : null;
  const drawerItems = activeDrawerGroup ? activeDrawerGroup.children || [] : activeTree;

  const openDrawer = () => {
    setDrawerStack([]);
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setDrawerStack([]);
  };

  const handleDrawerItemClick = (item) => {
    if (item.type === 'group') {
      setDrawerStack((prev) => [...prev, item]);
    } else if (item.type === 'page') {
      navigateToPage(item.tab_id, { reconstructPath: true });
      closeDrawer();
    }
  };

  const handleDrawerBack = () => {
    setDrawerStack((prev) => prev.slice(0, -1));
  };

  const handleSignout = (utilItem) => {
    closeDrawer();
    if (onUtilityAction) {
      onUtilityAction(utilItem);
    } else if (window.confirm('Are you sure you want to sign out?')) {
      alert('Signed out successfully.');
    }
  };

  const renderDockTab = (entry, idx) => {
    if (!entry) {
      return <span key={`spacer-${idx}`} className="circle-bottom-nav__tab" aria-hidden="true" />;
    }
    const Icon = getRegisteredIcon(entry.icon_key);
    const isActive = activePage === entry.tab_id;
    return (
      <button
        key={entry.id}
        type="button"
        className={`circle-bottom-nav__tab ${isActive ? 'is-active' : ''}`}
        onClick={() => navigateToPage(entry.tab_id, { reconstructPath: true })}
        aria-label={entry.label}
        aria-current={isActive ? 'page' : undefined}
      >
        <span className="circle-bottom-nav__icon">
          <Icon size={20} strokeWidth={isActive ? 2.4 : 1.8} />
        </span>
        <span className="circle-bottom-nav__label">{entry.label}</span>
      </button>
    );
  };

  return (
    <>
      <nav
        className="circle-bottom-nav"
        role="navigation"
        aria-label="Bottom navigation"
        ref={containerRef}
      >
        <svg
          className="circle-bottom-nav__background"
          viewBox={`0 0 ${navWidth} ${height}`}
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          preserveAspectRatio="none"
        >
          <path d={svgPath} />
        </svg>

        <div className="circle-bottom-nav__tabs">
          {renderDockTab(dockPages[0], 0)}
          {renderDockTab(dockPages[1], 1)}

          {/* Center Tab: SCMBT Ship (Primary/Home) */}
          <button
            type="button"
            className={`circle-bottom-nav__tab circle-bottom-nav__tab--center ${
              activePage === homeTargetTab ? 'is-active' : ''
            }`}
            onClick={() => navigateToPage(homeTargetTab, { reconstructPath: true })}
            aria-label="Home"
            aria-current={activePage === homeTargetTab ? 'page' : undefined}
          >
            <span className="circle-bottom-nav__center-button">
              <img
                src={shipMenuImg}
                alt="SCMBT Ship Home"
                className="circle-bottom-nav__ship-img"
              />
            </span>
            <span className="circle-bottom-nav__label">Home</span>
          </button>

          {renderDockTab(dockPages[2], 2)}

          {/* Tab 5: Hierarchical Navigation Drawer */}
          <button
            type="button"
            className={`circle-bottom-nav__tab ${isDrawerOpen ? 'is-active' : ''}`}
            onClick={openDrawer}
            aria-label="More"
          >
            <span className="circle-bottom-nav__icon">
              <MoreHorizontal size={20} strokeWidth={1.8} />
            </span>
            <span className="circle-bottom-nav__label">More</span>
          </button>
        </div>
      </nav>

      {/* Slide-Up Drawer Using Same Hierarchical Replacement Behavior */}
      {isDrawerOpen && (
        <div
          className="circle-nav-drawer-backdrop"
          onClick={closeDrawer}
          role="dialog"
          aria-modal="true"
          aria-label="Portal Navigation Drawer"
        >
          <div
            className="circle-nav-drawer-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="circle-nav-drawer-header">
              <span className="circle-nav-drawer-title">
                {activeDrawerGroup ? activeDrawerGroup.label : 'Portal Navigation'}
              </span>
              <button
                type="button"
                className="circle-nav-drawer-close"
                onClick={closeDrawer}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="circle-nav-drawer-list">
              {activeDrawerGroup && (
                <button
                  type="button"
                  className="circle-nav-drawer-row circle-nav-drawer-back"
                  onClick={handleDrawerBack}
                >
                  <ArrowLeft size={16} strokeWidth={2.2} />
                  <span>Back</span>
                </button>
              )}

              {drawerItems.map((item) => {
                const Icon = getRegisteredIcon(item.icon_key);
                const isSelected =
                  (item.type === 'page' && item.tab_id === activePage) ||
                  (item.type === 'group' && doesGroupContainTab(item, activePage));
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`circle-nav-drawer-row ${isSelected ? 'active' : ''}`}
                    onClick={() => handleDrawerItemClick(item)}
                  >
                    <Icon size={17} strokeWidth={isSelected ? 2.2 : 1.8} />
                    <span className="circle-nav-drawer-row-label">{item.label}</span>
                    {item.type === 'group' && (
                      <ChevronRight size={15} strokeWidth={2} className="circle-nav-drawer-chevron" />
                    )}
                  </button>
                );
              })}

              {!activeDrawerGroup &&
                utilities.map((utilItem) => (
                  <button
                    key={utilItem.id}
                    type="button"
                    className="circle-nav-drawer-row danger"
                    onClick={() => handleSignout(utilItem)}
                  >
                    <LogOut size={17} strokeWidth={1.8} />
                    <span className="circle-nav-drawer-row-label">{utilItem.label}</span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
