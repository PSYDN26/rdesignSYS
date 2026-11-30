import React from 'react';
import BrandLogo from './BrandLogo';
import crestEmblem from '../assets/SCMBT_Crest.png';
import { 
  LayoutGrid, 
  ClipboardCheck, 
  Users, 
  GraduationCap, 
  HelpCircle,
  Settings,
  LogOut,
  BookOpen,
  Brain,
  FileSpreadsheet,
  FileText,
  Anchor,
  Layers,
  ShieldCheck,
  Calculator,
  Receipt,
  FileCheck2
} from 'lucide-react';
import { ROLE_TAB_MAP } from '../data/examMockData';

const ALL_NAV_ITEMS = [
  { id: 'home', label: 'Dashboard', icon: LayoutGrid },
  { id: 'exam-bank', label: 'Exam Bank', icon: BookOpen },
  { id: 'applicant-exam', label: 'Exam Runner', icon: ClipboardCheck },
  { id: 'referral-slip', label: 'Referral Slip', icon: FileText },
  { id: 'aptitude-results', label: 'Aptitude Results', icon: Brain },
  { id: 'legacy-migration', label: 'Migration', icon: FileSpreadsheet },
  { id: 'faculty-roster', label: 'Class Roster', icon: GraduationCap },
  { id: 'profile', label: 'Cadet Profile', icon: Users },
  // Gates 7 through 15 (Spec 00 through 05)
  { id: 'gate-7', label: 'Subjects', icon: BookOpen },
  { id: 'gate-8', label: 'Curriculum', icon: Layers },
  { id: 'gate-9', label: 'Enrollment', icon: FileSpreadsheet },
  { id: 'gate-10', label: 'Sections', icon: Users },
  { id: 'gate-11', label: 'Assessment', icon: Calculator },
  { id: 'gate-12', label: 'Clearance', icon: ShieldCheck },
  { id: 'gate-13', label: 'Evaluation', icon: ClipboardCheck },
  { id: 'gate-14a', label: 'Series', icon: FileSpreadsheet },
  { id: 'gate-14b', label: 'Cashier POS', icon: Receipt },
  { id: 'gate-15', label: 'Enrollment Cert', icon: FileCheck2 },
];

export default function Sidebar({ 
  activeTab = 'gate-7', 
  onTabSelect, 
  _todoCount = 1,
  isCollapsed = false,
  onToggleCollapse,
  currentRole = 'registrar'
}) {
  const allowedTabs = ROLE_TAB_MAP[currentRole] || ALL_NAV_ITEMS.map((item) => item.id);
  const mainNavItems = ALL_NAV_ITEMS.filter((item) => allowedTabs.includes(item.id));


  return (
    <aside 
      className={`prod-sidebar ${isCollapsed ? 'collapsed' : 'expanded'}`} 
      aria-label="Main Application Navigation"
    >
      {/* =========================================================
          STATE A: EXPANDED WIDE SIDEBAR
          ========================================================= */}
      <div className={`sidebar-expanded-content ${isCollapsed ? 'hidden-fade' : 'visible-fade'}`}>
        {/* Header with Centered Logo (Click logo directly to collapse) */}
        <div className="sidebar-brand-wrapper">
          <button 
            type="button" 
            onClick={onToggleCollapse} 
            className="brand-logo-toggle-btn"
            title="Click logo to collapse sidebar"
            aria-label="Collapse sidebar"
          >
            <BrandLogo style={{ height: '44px', width: 'auto' }} />
          </button>
        </div>

        {/* Navigation List - 1 Word Item Names */}
        <nav className="sidebar-nav-container">
          <ul className="prod-nav-list">
            {mainNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`prod-nav-btn ${isActive ? 'active' : ''}`}
                    onClick={() => onTabSelect(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    title={item.label}
                  >
                    <Icon size={18} strokeWidth={isActive ? 2.3 : 1.8} />
                    <span className="truncate">{item.label}</span>
                    {item.badge ? (
                      <span className="prod-nav-badge">
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Utility Links & Signout Action at Bottom - 1 Word Names */}
        <div className="sidebar-bottom-actions">
          <button type="button" className="prod-nav-btn" title="Support">
            <HelpCircle size={17} strokeWidth={1.8} />
            <span>Support</span>
          </button>
          <button 
            type="button" 
            className={`prod-nav-btn ${activeTab === 'settings' ? 'active' : ''}`} 
            title="Settings"
            onClick={() => onTabSelect('settings')}
          >
            <Settings size={17} strokeWidth={1.8} />
            <span>Settings</span>
          </button>
          <button 
            type="button" 
            className="prod-nav-btn signout-btn" 
            title="Signout"
            onClick={() => {
              if (window.confirm('Are you sure you want to sign out?')) {
                alert('Signed out successfully.');
              }
            }}
          >
            <LogOut size={17} strokeWidth={1.8} />
            <span>Signout</span>
          </button>
        </div>
      </div>

      {/* =========================================================
          STATE B: COLLAPSED CAPSULE SIDEBAR
          ========================================================= */}
      <div className={`sidebar-collapsed-content ${isCollapsed ? 'visible-fade' : 'hidden-fade'}`}>
        {/* Top: Large Centered Maritime Crest Emblem (Click crest directly to expand) */}
        <div className="collapsed-crest-wrapper" title="Southwestern College of Maritime, Business and Technology">
          <button 
            type="button" 
            onClick={onToggleCollapse} 
            className="crest-btn" 
            title="Click crest to expand sidebar"
            aria-label="Expand sidebar"
          >
            <img 
              src={crestEmblem} 
              alt="SCMBT Maritime College Crest Emblem" 
              className="collapsed-crest-img"
            />
          </button>
        </div>

        {/* Middle: Floating White Capsule with Navigation Icons */}
        <div className="floating-nav-capsule">
          {mainNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`capsule-icon-btn ${isActive ? 'active' : ''}`}
                onClick={() => onTabSelect(item.id)}
                title={item.label}
                aria-label={item.label}
              >
                <Icon size={19} strokeWidth={isActive ? 2.2 : 1.75} />
              </button>
            );
          })}
        </div>

        {/* Bottom: Floating Circular Button with Anchor Icon and Settings */}
        <div className="collapsed-bottom-wrapper">
          <button 
            type="button" 
            className="floating-anchor-btn"
            title="System Settings & Role Switcher"
            onClick={() => onTabSelect('settings')}
            aria-label="Settings"
            style={{ 
              marginBottom: '8px', 
              background: activeTab === 'settings' ? '#042B4E' : '#ffffff', 
              color: activeTab === 'settings' ? '#ffffff' : '#475569', 
              borderColor: activeTab === 'settings' ? '#042B4E' : '#cbd5e1' 
            }}
          >
            <Settings size={18} strokeWidth={2} />
          </button>
          <button 
            type="button" 
            className="floating-anchor-btn"
            title="Maritime Portal (Click to expand)"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
          >
            <Anchor size={20} strokeWidth={2.2} />
          </button>
        </div>
      </div>
    </aside>
  );
}
