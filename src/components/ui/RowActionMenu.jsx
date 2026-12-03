import React, { useState, useRef, useEffect, useCallback } from 'react';
import { MoreVertical } from 'lucide-react';

/**
 * RowActionMenu (Sections 12 & 13)
 * Reusable three-dot vertical overflow action menu for data tables and compact cards.
 * - Fixed viewport positioning prevents clipping inside table overflow containers
 * - Separates destructive actions at the bottom with danger styling
 * - Supports Escape, ArrowUp/ArrowDown keyboard navigation, and disabled explanations
 * - Never alters table row height
 */
export default function RowActionMenu({
  actions = [],
  ariaLabel = 'Row actions',
  align = 'right',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const [focusIndex, setFocusIndex] = useState(-1);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const visibleActions = actions.filter((a) => a && !a.hidden);
  const normalActions = visibleActions.filter((a) => !a.destructive);
  const destructiveActions = visibleActions.filter((a) => a.destructive);
  const orderedActions = [...normalActions, ...destructiveActions];

  const closeMenu = useCallback(() => {
    setIsOpen(false);
    setFocusIndex(-1);
  }, []);

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const menuWidth = 188;
    const estimatedHeight = orderedActions.length * 36 + (destructiveActions.length ? 16 : 8);
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < estimatedHeight + 16 && rect.top > estimatedHeight;

    const top = openUpward
      ? Math.max(8, rect.top - estimatedHeight - 4)
      : Math.min(window.innerHeight - estimatedHeight - 8, rect.bottom + 4);

    const rawLeft = align === 'left' ? rect.left : rect.right - menuWidth;
    const left = Math.max(8, Math.min(window.innerWidth - menuWidth - 8, rawLeft));
    setMenuPos({ top, left });
  };

  const handleToggle = (e) => {
    e.stopPropagation();
    if (isOpen) {
      closeMenu();
    } else {
      updatePosition();
      setIsOpen(true);
      setFocusIndex(0);
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleOutside = (e) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target)
      ) {
        closeMenu();
      }
    };

    const handleScrollOrResize = () => closeMenu();

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [isOpen, closeMenu]);

  if (orderedActions.length === 0) return null;

  const handleMenuKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeMenu();
      triggerRef.current?.focus();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusIndex((prev) => (prev + 1) % orderedActions.length);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusIndex((prev) => (prev - 1 + orderedActions.length) % orderedActions.length);
      return;
    }
    if (e.key === 'Enter' && focusIndex >= 0) {
      e.preventDefault();
      const target = orderedActions[focusIndex];
      if (target && !target.disabled && target.onClick) {
        closeMenu();
        target.onClick();
      }
    }
  };

  const renderActionBtn = (action, idx) => {
    const isFocused = idx === focusIndex;
    return (
      <button
        key={action.id || action.label}
        type="button"
        role="menuitem"
        disabled={action.disabled}
        title={action.disabled && action.disabledReason ? action.disabledReason : action.label}
        className={[
          'ui-action-menu-item',
          action.destructive ? 'is-destructive' : '',
          isFocused ? 'is-focused' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        onMouseEnter={() => setFocusIndex(idx)}
        onClick={(e) => {
          e.stopPropagation();
          if (action.disabled) return;
          closeMenu();
          if (action.onClick) action.onClick();
        }}
      >
        {action.icon && React.createElement(action.icon, { size: 15, strokeWidth: 2 })}
        <span className="ui-action-menu-label">{action.label}</span>
      </button>
    );
  };

  return (
    <div className="ui-action-menu-anchor">
      <button
        ref={triggerRef}
        type="button"
        className={`ui-icon-btn ui-action-menu-trigger ${isOpen ? 'is-open' : ''}`}
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        title={ariaLabel}
        onClick={handleToggle}
      >
        <MoreVertical size={16} strokeWidth={2} />
      </button>

      {isOpen && (
        <div
          ref={menuRef}
          role="menu"
          className="ui-action-menu-popover"
          style={{ top: `${menuPos.top}px`, left: `${menuPos.left}px` }}
          onKeyDown={handleMenuKeyDown}
          onClick={(e) => e.stopPropagation()}
        >
          {normalActions.map((act, i) => renderActionBtn(act, i))}
          {normalActions.length > 0 && destructiveActions.length > 0 && (
            <div className="ui-action-menu-divider" role="separator" />
          )}
          {destructiveActions.map((act, i) => renderActionBtn(act, normalActions.length + i))}
        </div>
      )}
    </div>
  );
}
