import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  Settings,
  HelpCircle,
  UserCheck,
  CornerDownLeft,
  X
} from 'lucide-react';
import { SYSTEM_ROLES } from '../data/examMockData';
import { useNavigation } from '../navigation/useNavigation';
import { getRegisteredIcon } from '../navigation/NavigationRegistry';
import { isDemoRoleSwitchAllowed } from '../services/portalDomainService';

const ALLOW_ROLE_SWITCH = isDemoRoleSwitchAllowed({
  DEV: import.meta.env.DEV,
  PROD: import.meta.env.PROD,
  VITE_ALLOW_DEMO_ROLE_SWITCH: import.meta.env.VITE_ALLOW_DEMO_ROLE_SWITCH,
});

function CommandSearchDialog({ onClose, onOpenSupport }) {
  const {
    activeRole,
    authorizedPages,
    canAccessTab,
    navigateToPage,
    switchRole,
  } = useNavigation();

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();

    // Only authorized pages from the active role's validated navigation tree (Section 20)
    const pageItems = authorizedPages
      .filter((entry) => {
        if (!q) return true;
        const meta = entry.page_meta || {};
        const groupLabels = (entry.groupPath || []).map((g) => g.label.toLowerCase()).join(' ');
        return (
          entry.label.toLowerCase().includes(q) ||
          (meta.title || '').toLowerCase().includes(q) ||
          (meta.section || '').toLowerCase().includes(q) ||
          (meta.keywords || '').toLowerCase().includes(q) ||
          groupLabels.includes(q)
        );
      })
      .map((entry) => {
        const pathLabel =
          entry.groupPath && entry.groupPath.length > 0
            ? entry.groupPath.map((g) => g.label).join(' › ')
            : entry.page_meta?.section || 'Main Menu';
        return {
          key: `page-${entry.id}`,
          type: 'page',
          tabId: entry.tab_id,
          label: entry.page_meta?.title || entry.label,
          meta: pathLabel,
          icon: getRegisteredIcon(entry.icon_key),
        };
      });

    // Authorized Settings entry (lives in TopBar utility cluster)
    const settingsItem =
      canAccessTab('settings') &&
      (!q || 'settings preferences roles system'.includes(q) || q.includes('set'))
        ? [
            {
              key: 'page-settings',
              type: 'page',
              tabId: 'settings',
              label: 'System Settings & Role Explorer',
              meta: 'Utility',
              icon: Settings,
            },
          ]
        : [];

    const supportItem =
      !q || 'support help desk contact assistance'.includes(q) || q.includes('support') || q.includes('help')
        ? [
            {
              key: 'action-support',
              type: 'support',
              label: 'Support & Help Desk',
              meta: 'Utility',
              icon: HelpCircle,
            },
          ]
        : [];

    // Role switcher only in non-production / demo mode (Section 20)
    const roleItems =
      ALLOW_ROLE_SWITCH && q
        ? SYSTEM_ROLES.filter(
            (role) =>
              role.id !== activeRole &&
              (role.label.toLowerCase().includes(q) ||
                role.user.name.toLowerCase().includes(q) ||
                'switch role'.includes(q))
          ).map((role) => ({
            key: `role-${role.id}`,
            type: 'role',
            roleId: role.id,
            label: `Switch to ${role.label}`,
            meta: role.user.name,
            icon: UserCheck,
          }))
        : [];

    return [...pageItems, ...settingsItem, ...supportItem, ...roleItems];
  }, [query, authorizedPages, canAccessTab, activeRole]);

  const safeActiveIndex = results.length ? Math.min(activeIndex, results.length - 1) : 0;

  const handleSelect = (item) => {
    if (!item) return;
    if (item.type === 'page') {
      // Reconstructs authorized navigation stack path for the selected page (Section 17)
      navigateToPage(item.tabId, { reconstructPath: true });
    } else if (item.type === 'role' && ALLOW_ROLE_SWITCH) {
      switchRole(item.roleId);
    } else if (item.type === 'support') {
      onOpenSupport();
    }
    onClose();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
      return;
    }
    if (e.key === 'Enter' && results[safeActiveIndex]) {
      e.preventDefault();
      handleSelect(results[safeActiveIndex]);
    }
  };

  return (
    <div
      className="cmdk-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Quick Search"
    >
      <div
        className="cmdk-dialog"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="cmdk-input-row">
          <Search size={17} strokeWidth={2} className="cmdk-input-icon" />
          <input
            ref={inputRef}
            type="text"
            className="cmdk-input"
            placeholder="Search authorized pages and utilities..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            aria-label="Search portal"
          />
          {query && (
            <button
              type="button"
              className="cmdk-clear-btn"
              onClick={() => {
                setQuery('');
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
            >
              <X size={14} strokeWidth={2.2} />
            </button>
          )}
          <kbd className="cmdk-esc-kbd">ESC</kbd>
        </div>

        <div className="cmdk-results" role="listbox">
          {results.length === 0 ? (
            <div className="cmdk-empty">
              No authorized pages matching &ldquo;{query}&rdquo;
            </div>
          ) : (
            results.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === safeActiveIndex;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`cmdk-item ${isSelected ? 'is-selected' : ''}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => handleSelect(item)}
                >
                  <span className="cmdk-item-left">
                    <Icon size={16} strokeWidth={2} className="cmdk-item-icon" />
                    <span className="cmdk-item-label">{item.label}</span>
                  </span>
                  <span className="cmdk-item-right">
                    <span className="cmdk-item-meta">{item.meta}</span>
                    {isSelected && <CornerDownLeft size={13} strokeWidth={2} className="cmdk-enter-icon" />}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="cmdk-footer">
          <span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>
          <span><kbd>↵</kbd> Open</span>
          <span><kbd>Esc</kbd> Close</span>
        </div>
      </div>
    </div>
  );
}

export default function CommandSearchModal({ isOpen, ...props }) {
  if (!isOpen) return null;
  return <CommandSearchDialog {...props} />;
}
