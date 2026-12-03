import React from 'react';
import { Search, Bell, User, Settings, HelpCircle } from 'lucide-react';

export default function TopBar({ 
  _lessonCount = 1, 
  user = { name: 'Student Name', tier: 'Student', avatar: '01' },
  onSearchClick,
  _unreadCount = 1,
  _title = 'Student Profile',
  currentRole = 'registrar',
  rolesList = null,
  onRoleChange = null,
  showSettingsButton = true,
  onSettingsClick = null,
  isSettingsActive = false,
  onSupportClick = null,
  isSupportActive = false
}) {
  return (
    <header className="prod-top-header" role="banner">
      {/* Simple Cmd+K Search Bar Component */}
      <div className="header-center-section">
        <button
          type="button"
          className="topbar-cmdk-trigger"
          onClick={onSearchClick}
          aria-label="Search (Command+K)"
          title="Search (⌘K)"
        >
          <Search size={16} strokeWidth={2} className="topbar-cmdk-icon" />
          <span className="topbar-cmdk-placeholder">Search...</span>
          <kbd className="topbar-cmdk-kbd">⌘K</kbd>
        </button>
      </div>

      {/* Right Utility Section: [ Dev Role Selector ] [ Support ] [ Settings (staff) ] [ Bell ] [ User Pill ] */}
      <div className="header-actions-section">
        {rolesList && onRoleChange && (
          <div className="wireframe-role-select-wrapper">
            <select
              className="wireframe-role-select"
              value={currentRole}
              onChange={(e) => onRoleChange(e.target.value)}
              aria-label="Select User Role"
              title="Development preview role switcher (disabled in production)"
            >
              {rolesList.map((r) => (
                <option key={r.id} value={r.id}>
                  Role: {r.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Support, Settings (authorized only), and Notification Bell Utility Group */}
        <div className="header-utility-icons">
          <button
            type="button"
            className={`wireframe-icon-btn ${isSupportActive ? 'active-utility' : ''}`}
            title="Support & Help Desk"
            aria-label="Support"
            onClick={onSupportClick}
          >
            <HelpCircle
              size={19}
              color={isSupportActive ? '#ffffff' : 'var(--amber)'}
              strokeWidth={isSupportActive ? 2.2 : 2.0}
            />
          </button>

          {showSettingsButton && onSettingsClick && (
            <button 
              type="button" 
              className={`wireframe-icon-btn ${isSettingsActive ? 'active-utility' : ''}`}
              title="System Settings & Role Explorer"
              aria-label="Settings"
              onClick={onSettingsClick}
            >
              <Settings 
                size={19} 
                color={isSettingsActive ? '#ffffff' : 'var(--amber)'} 
                strokeWidth={isSettingsActive ? 2.2 : 2.0} 
              />
            </button>
          )}

          <button 
            type="button" 
            className="wireframe-icon-btn"
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell size={19} color="var(--amber)" fill="var(--amber)" strokeWidth={0} />
          </button>
        </div>

        {/* User Identity Pill */}
        <div
          className="wireframe-student-badge"
          title={`Signed in as ${user.name || 'User'} (${user.tier || 'Staff'}${user.classification ? ` • ${user.classification}` : ''})`}
        >
          <div className="wireframe-avatar-circle">
            <User size={13} color="#ffffff" strokeWidth={2.5} />
          </div>
          <span className="wireframe-student-name">{user.name || 'User'}</span>
        </div>
      </div>
    </header>
  );
}
