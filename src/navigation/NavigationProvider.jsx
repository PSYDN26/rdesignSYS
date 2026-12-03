import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { NavigationContext } from './NavigationContext';
import { NavigationConfigurationService } from './NavigationConfigurationService';
import {
  canRoleAccessTab,
  collectAuthorizedPages,
  findNavigationPathForTab,
} from './NavigationPermissionFilter';
import { getPageByTabId } from './NavigationRegistry';

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function NavigationProvider({
  initialRole = 'registrar',
  initialPage = 'gate-7',
  children,
}) {
  const initialResolved = NavigationConfigurationService.getNavigationForRole(initialRole);
  const safeInitialPage = canRoleAccessTab(initialRole, initialPage)
    ? initialPage
    : initialResolved.defaultTabId;

  const [activeRole, setActiveRole] = useState(initialRole);
  const [activePage, setActivePage] = useState(safeInitialPage);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Stack of opened parent groups (empty array [] = root main menu)
  const [navigationStack, setNavigationStack] = useState([]);
  const [previousLevel, setPreviousLevel] = useState(null);
  const [transitionDirection, setTransitionDirection] = useState(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [accessDeniedNotice, setAccessDeniedNotice] = useState(null);

  const transitionTimerRef = useRef(null);
  const noticeTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const roleNav = useMemo(
    () => NavigationConfigurationService.getNavigationForRole(activeRole),
    [activeRole]
  );

  const activeTree = roleNav.rootItems;
  const navigationSettings = roleNav.settings;
  const utilities = roleNav.utilities;
  const transitionDurationMs = navigationSettings.transition_duration_ms || 220;

  const activeGroup = navigationStack.length > 0
    ? navigationStack[navigationStack.length - 1]
    : null;

  const currentLevel = navigationStack.length + 1;

  const currentMenuItems = useMemo(() => {
    if (!activeGroup) return activeTree;
    return activeGroup.children || [];
  }, [activeGroup, activeTree]);

  const authorizedPages = useMemo(
    () => collectAuthorizedPages(activeTree),
    [activeTree]
  );

  const triggerAccessDenied = useCallback((message) => {
    setAccessDeniedNotice(message);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setAccessDeniedNotice(null), 3200);
  }, []);

  const runTransition = useCallback(
    (direction, outgoingSnapshot, nextStack) => {
      if (isTransitioning) return;

      if (prefersReducedMotion()) {
        setPreviousLevel(null);
        setTransitionDirection(null);
        setNavigationStack(nextStack);
        return;
      }

      setPreviousLevel(outgoingSnapshot);
      setTransitionDirection(direction);
      setIsTransitioning(true);
      setNavigationStack(nextStack);

      if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = setTimeout(() => {
        setPreviousLevel(null);
        setTransitionDirection(null);
        setIsTransitioning(false);
      }, transitionDurationMs);
    },
    [isTransitioning, transitionDurationMs]
  );

  /**
   * Opens a group submenu using full list replacement.
   * Preserves activePage and preserves collapsed/expanded state.
   */
  const openGroup = useCallback(
    (groupItem) => {
      if (!groupItem || groupItem.type !== 'group' || !Array.isArray(groupItem.children)) {
        return;
      }
      if (groupItem.children.length === 0 || isTransitioning) {
        return;
      }

      const outgoing = {
        items: currentMenuItems,
        group: activeGroup,
        depth: currentLevel,
      };
      runTransition('forward', outgoing, [...navigationStack, groupItem]);
    },
    [activeGroup, currentLevel, currentMenuItems, isTransitioning, navigationStack, runTransition]
  );

  /**
   * Returns to the immediate parent menu level (never forces root).
   * Preserves activePage and workspace content.
   */
  const goBack = useCallback(() => {
    if (navigationStack.length === 0 || isTransitioning) return;

    const outgoing = {
      items: currentMenuItems,
      group: activeGroup,
      depth: currentLevel,
    };
    runTransition('backward', outgoing, navigationStack.slice(0, -1));
  }, [activeGroup, currentLevel, currentMenuItems, isTransitioning, navigationStack, runTransition]);

  /**
   * Navigates to a page with route-level authorization enforcement (Section 17 & 20).
   * When reconstructPath is true (command search, cross-page link, direct access),
   * reconstructs the authorized menu stack so the active page is highlighted in its level.
   */
  const navigateToPage = useCallback(
    (targetTabId, { reconstructPath = false } = {}) => {
      const normalizedTab = targetTabId === 'gate-14' ? 'gate-14b' : targetTabId;

      if (!canRoleAccessTab(activeRole, normalizedTab)) {
        const pageInfo = getPageByTabId(normalizedTab);
        triggerAccessDenied(
          `Access denied: Your active role cannot open "${pageInfo?.title || normalizedTab}".`
        );
        return false;
      }

      setActivePage(normalizedTab);

      if (reconstructPath) {
        const reconstructed = findNavigationPathForTab(activeTree, normalizedTab, []);
        if (reconstructed) {
          setPreviousLevel(null);
          setTransitionDirection(null);
          setIsTransitioning(false);
          setNavigationStack(reconstructed);
        }
      }

      return true;
    },
    [activeRole, activeTree, triggerAccessDenied]
  );

  /**
   * Switches active role:
   *  - Loads the new role's navigation tree
   *  - Clears the previous role's navigation stack
   *  - Selects an authorized default page (never retains unauthorized pages)
   */
  const switchRole = useCallback((newRoleKey, targetTabId = null) => {
    const nextNav = NavigationConfigurationService.getNavigationForRole(newRoleKey);
    const normalizedTarget = targetTabId === 'gate-14' ? 'gate-14b' : targetTabId;

    if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    setPreviousLevel(null);
    setTransitionDirection(null);
    setIsTransitioning(false);
    setActiveRole(newRoleKey);

    let nextPage = nextNav.defaultTabId;
    if (normalizedTarget && canRoleAccessTab(newRoleKey, normalizedTarget)) {
      nextPage = normalizedTarget;
    }

    setActivePage(nextPage);

    const reconstructed = findNavigationPathForTab(nextNav.rootItems, nextPage, []);
    setNavigationStack(normalizedTarget && reconstructed ? reconstructed : []);
  }, []);

  /**
   * Toggles sidebar collapsed/expanded state WITHOUT altering navigationStack or activePage.
   */
  const toggleCollapse = useCallback(() => {
    setIsCollapsed((prev) => !prev);
  }, []);

  // Breadcrumb path synchronized with active page hierarchy
  const breadcrumbs = useMemo(() => {
    const pageInfo = getPageByTabId(activePage);
    if (!pageInfo) return [];
    const pathGroups = findNavigationPathForTab(activeTree, activePage, []) || [];
    return [
      ...pathGroups.map((g) => ({ id: g.id, label: g.label, type: 'group' })),
      { id: pageInfo.page_key, label: pageInfo.label, type: 'page', tab_id: pageInfo.tab_id },
    ];
  }, [activePage, activeTree]);

  const value = useMemo(
    () => ({
      activeRole,
      activeTree,
      navigationSettings,
      utilities,
      navigationStack,
      currentLevel,
      activeGroup,
      currentMenuItems,
      previousLevel,
      transitionDirection,
      isTransitioning,
      activePage,
      isCollapsed,
      authorizedPages,
      breadcrumbs,
      accessDeniedNotice,
      openGroup,
      goBack,
      navigateToPage,
      switchRole,
      toggleCollapse,
      canAccessTab: (tabId) => canRoleAccessTab(activeRole, tabId),
    }),
    [
      activeRole,
      activeTree,
      navigationSettings,
      utilities,
      navigationStack,
      currentLevel,
      activeGroup,
      currentMenuItems,
      previousLevel,
      transitionDirection,
      isTransitioning,
      activePage,
      isCollapsed,
      authorizedPages,
      breadcrumbs,
      accessDeniedNotice,
      openGroup,
      goBack,
      navigateToPage,
      switchRole,
      toggleCollapse,
    ]
  );

  return (
    <NavigationContext.Provider value={value}>
      {children}
    </NavigationContext.Provider>
  );
}
