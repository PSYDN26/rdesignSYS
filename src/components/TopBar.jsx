import React from 'react';
import { Search, Globe, Bell, User, Settings } from 'lucide-react';

export default function TopBar({ 
  _lessonCount = 1, 
  user = { name: 'Student Name', tier: 'Free', avatar: '01' },
  onSearchClick,
  _unreadCount = 1,
  title = 'Student Profile',
  currentRole = 'registrar',
  rolesList = null,
  onRoleChange = null,
  onSettingsClick = null,
  isSettingsActive = false
}) {
  return (
    <header className="prod-top-header" role="banner">
      {/* Left section: On mobile, displays the Page Title Capsule (Student Profile) on the left. On desktop, acts as optical spacer. */}
      <div className="header-left-section">
        <div 
          className="wireframe-navy-capsule mobile-title-capsule"
          onClick={onSearchClick}
          role="button"
          tabIndex={0}
          title={title}
        >
          <span>{title}</span>
        </div>
      </div>

      {/* Center Container Quick Bar (Desktop): [ 🔍 ] [ Navy Capsule: Page Title ] [ 🌐 ] (Hidden on mobile) */}
      <div className="header-center-section desktop-only-center">
        <div className="wireframe-search-group" role="search">
          <button 
            type="button" 
            className="wireframe-icon-btn" 
            onClick={onSearchClick}
            title="Search student records"
            aria-label="Search"
          >
            <Search size={18} color="var(--amber)" strokeWidth={2.4} />
          </button>

          <div 
            className="wireframe-navy-capsule"
            onClick={onSearchClick}
            role="button"
            tabIndex={0}
            title={title}
          >
            <span>{title}</span>
          </div>

          <button 
            type="button" 
            className="wireframe-icon-btn" 
            title="Global Resources"
            aria-label="Explore"
          >
            <Globe size={18} color="var(--amber)" strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {/* Right Wireframe Section: [ Role Selector ] [ Orange Utility Icon ] [ Light Pill: User Icon + "Student Name" ] */}
      <div className="header-actions-section">
        {rolesList && onRoleChange && (
          <div className="wireframe-role-select-wrapper">
            <select
              className="wireframe-role-select"
              value={currentRole}
              onChange={(e) => onRoleChange(e.target.value)}
              aria-label="Select User Role"
              title="Switch user role"
            >
              {rolesList.map((r) => (
                <option key={r.id} value={r.id}>
                  Role: {r.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* System Settings & Role Switcher Button (Placed beside Notification Bell) */}
        <button 
          type="button" 
          className={`wireframe-icon-btn ${isSettingsActive ? 'active-settings' : ''}`}
          title="System Settings & Role Explorer"
          aria-label="Settings"
          onClick={onSettingsClick}
          style={isSettingsActive ? { background: 'var(--navy-primary, #042B4E)', color: '#ffffff' } : undefined}
        >
          <Settings 
            size={19} 
            color={isSettingsActive ? '#ffffff' : 'var(--amber)'} 
            strokeWidth={isSettingsActive ? 2.2 : 2.0} 
          />
        </button>

        <button 
          type="button" 
          className="wireframe-icon-btn"
          title="Notifications"
          aria-label="Notifications"
        >
          <Bell size={20} color="var(--amber)" fill="var(--amber)" strokeWidth={0} />
        </button>

        {/* User Identity Pill */}
        <div className="wireframe-student-badge" title={`Signed in as ${user.name || 'User'} (${user.tier || 'Staff'})`}>
          <div className="wireframe-avatar-circle">
            <User size={13} color="#ffffff" strokeWidth={2.5} />
          </div>
          <span className="wireframe-student-name">{user.name || 'User'}</span>
        </div>
      </div>
    </header>
  );
}
