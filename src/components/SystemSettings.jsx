import React, { useState } from 'react';
import { 
  SYSTEM_ROLES, 
  ROLE_TAB_MAP 
} from '../data/examMockData';
import { 
  Users, 
  UserCheck, 
  ArrowRight, 
  CheckCircle2, 
  Sparkles, 
  Shield, 
  BookOpen, 
  Layers, 
  FileSpreadsheet, 
  Calculator, 
  ShieldCheck, 
  ClipboardCheck, 
  Receipt, 
  FileCheck2, 
  GraduationCap, 
  Brain, 
  LayoutGrid, 
  ExternalLink
} from 'lucide-react';
import './SystemSettings.css';

// Page Registry mapping tab IDs to display labels and icons
const PAGE_REGISTRY = {
  'home': { label: 'Dashboard', icon: LayoutGrid, desc: 'Central institutional portal hub' },
  'gate-7': { label: 'Subject Master List', icon: BookOpen, desc: 'Course catalog & prerequisite master' },
  'gate-8': { label: 'Curriculum Builder', icon: Layers, desc: 'Degree program year/semester grid' },
  'gate-9': { label: 'Enrollment Run Setup', icon: FileSpreadsheet, desc: 'Term activation & offered subjects' },
  'gate-10': { label: 'Section Management', icon: Users, desc: 'Capacity & preferential slot allocation' },
  'gate-11': { label: 'Tuition Assessment', icon: Calculator, desc: 'Tuition fees & course installment rates' },
  'gate-12': { label: 'Academic Clearance', icon: ShieldCheck, desc: 'Parallel department clearance & slip' },
  'gate-13': { label: 'Interim Evaluation', icon: ClipboardCheck, desc: '3-Tab prerequisite audit & assessment' },
  'gate-14a': { label: 'Receipt Series Manager', icon: FileSpreadsheet, desc: 'Cashier OR booklet range allocation' },
  'gate-14b': { label: 'Cashier Register POS', icon: Receipt, desc: 'Payment register, permit unlock & SOA' },
  'gate-15': { label: 'Enrollment Confirmation & COE', icon: FileCheck2, desc: 'Official COE validation & printout' },
  'exam-bank': { label: 'Guidance Exam Bank', icon: BookOpen, desc: 'Institutional entrance exam authoring' },
  'applicant-exam': { label: 'Entrance Exam Runner', icon: ClipboardCheck, desc: 'Timed 90-minute applicant test' },
  'referral-slip': { label: 'Guidance Referral Slip', icon: FileCheck2, desc: 'Physical referral for RPM evaluation' },
  'aptitude-results': { label: 'RPM Aptitude Encoding', icon: Brain, desc: 'Mode A/B psychological test encoding' },
  'legacy-migration': { label: 'Legacy Exam Migration', icon: FileSpreadsheet, desc: 'Paper archive digitalization & EVP sign-off' },
  'faculty-roster': { label: 'Class Roster Sheet', icon: GraduationCap, desc: 'Section roll & student baseline readiness' },
  'profile': { label: 'Cadet Profile Form', icon: Users, desc: '5-Step Philippine standard biodata sheet' },
};

export default function SystemSettings({
  currentRole,
  onRoleChange,
  onNavigateToTab
}) {
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSelectRole = (roleId, targetTab = null) => {
    onRoleChange(roleId);
    const roleObj = SYSTEM_ROLES.find((r) => r.id === roleId);
    showToast(`Switched active user to ${roleObj?.label} (${roleObj?.user?.name}).`);
    if (targetTab && onNavigateToTab) {
      onNavigateToTab(targetTab);
    }
  };

  return (
    <div className="system-settings-workspace">
      {/* Top Header Card */}
      <div className="settings-header-card">
        <div className="settings-header-left">
          <div className="settings-tag-strip">
            <span className="settings-badge">SCMBT Settings</span>
            <span className="settings-subtag">Role Switcher & Navigation Console</span>
          </div>
          <h1>System Settings & Role Explorer</h1>
          <p>Switch user roles to navigate through institutional features, page permissions, and workflows.</p>
        </div>

        <div className="active-role-indicator-badge">
          <Shield size={16} color="#042B4E" />
          <div className="role-indicator-text">
            <span className="role-indicator-sub">CURRENT ACTIVE ROLE:</span>
            <strong>{SYSTEM_ROLES.find((r) => r.id === currentRole)?.label || currentRole}</strong>
          </div>
        </div>
      </div>

      {toastMessage && (
        <div className="settings-toast-banner">
          <span>✓ {toastMessage}</span>
        </div>
      )}

      {/* SECTION 1: ROLE EXPLORER GRID */}
      <div className="settings-section">
        <div className="section-title-strip">
          <div className="title-left">
            <Users size={18} color="#042B4E" />
            <h2>Interactive Role Switcher & Feature Explorer</h2>
          </div>
          <span className="section-note">8 Institutional User Roles Configured</span>
        </div>

        <div className="roles-cards-grid">
          {SYSTEM_ROLES.map((role) => {
            const isCurrent = currentRole === role.id;
            const allowedTabs = ROLE_TAB_MAP[role.id] || [];
            const pageCount = allowedTabs.length;

            return (
              <div 
                key={role.id} 
                className={`role-explorer-card ${isCurrent ? 'role-card-active' : ''}`}
              >
                <div className="role-card-top">
                  <div className="role-user-avatar">
                    <UserCheck size={18} color={isCurrent ? '#042B4E' : '#64748b'} />
                  </div>
                  <div className="role-info-block">
                    <div className="role-label-row">
                      <h3>{role.label}</h3>
                      {isCurrent && (
                        <span className="active-pill">
                          <CheckCircle2 size={11} />
                          <span>Active</span>
                        </span>
                      )}
                    </div>
                    <span className="role-user-name">{role.user.name}</span>
                  </div>
                  <span className="page-count-badge">
                    {pageCount} {pageCount === 1 ? 'Page' : 'Pages'}
                  </span>
                </div>

                <div className="role-card-body">
                  <div className="authorized-pages-header">
                    <span>Authorized Pages ({pageCount}):</span>
                  </div>
                  <div className="pages-tags-container">
                    {allowedTabs.map((tabId) => {
                      const pageInfo = PAGE_REGISTRY[tabId] || { label: tabId };
                      return (
                        <button
                          key={tabId}
                          type="button"
                          className="page-jump-chip"
                          title={`Jump to ${pageInfo.label} as ${role.label}`}
                          onClick={() => handleSelectRole(role.id, tabId)}
                        >
                          <span>{pageInfo.label}</span>
                          <ExternalLink size={10} />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="role-card-footer">
                  {isCurrent ? (
                    <button
                      type="button"
                      className="btn-role-action btn-role-current"
                      disabled
                    >
                      <CheckCircle2 size={14} />
                      <span>Currently Active Role</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn-role-action btn-role-switch"
                      onClick={() => handleSelectRole(role.id, role.defaultTab)}
                    >
                      <span>Switch to {role.label}</span>
                      <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: COMPREHENSIVE ROLE & PAGE MATRIX TABLE */}
      <div className="settings-section">
        <div className="section-title-strip">
          <div className="title-left">
            <Sparkles size={18} color="#B45309" />
            <h2>Institutional Page Matrix by Role</h2>
          </div>
          <span className="section-note">Master Permission & Responsibility Mapping</span>
        </div>

        <div className="matrix-table-card">
          <table className="role-matrix-table">
            <thead>
              <tr>
                <th style={{ width: '18%' }}>User Role</th>
                <th style={{ width: '16%' }}>Active Persona</th>
                <th style={{ width: '12%', textAlign: 'center' }}>Total Pages</th>
                <th style={{ width: '32%' }}>Primary Responsibilities</th>
                <th style={{ width: '22%' }}>Authorized Navigation Links</th>
              </tr>
            </thead>
            <tbody>
              {SYSTEM_ROLES.map((role) => {
                const allowedTabs = ROLE_TAB_MAP[role.id] || [];
                const isCurrent = currentRole === role.id;

                let roleResponsibilities = '';
                switch (role.id) {
                  case 'registrar':
                    roleResponsibilities = 'Manages subjects, curriculum builders, enrollment runs, sections with preferential slots, and issues official COEs.';
                    break;
                  case 'evaluator':
                    roleResponsibilities = 'Performs 3-tab interim prerequisite evaluations, resolves repeated subject deficiencies, and verifies clearances.';
                    break;
                  case 'accounting_officer':
                    roleResponsibilities = 'Configures per-unit tuition rates, laboratory fees, course installment charges, and views digital receipt ledgers.';
                    break;
                  case 'cashier':
                    roleResponsibilities = 'Allocates official receipt series ranges, operates POS terminal, records payments, and unlocks exam permits.';
                    break;
                  case 'cadet':
                    roleResponsibilities = 'Views academic standing, clearance checklists, enrolled subjects, digital receipts/SOA, and downloadable COEs.';
                    break;
                  case 'guidance':
                    roleResponsibilities = 'Authors entrance exams, runs applicant testing, issues referral slips, and encodes Mode A/B aptitude batteries.';
                    break;
                  case 'executive_vp':
                    roleResponsibilities = 'Digital sign-off for historical legacy migrations, transferees, and high-level institutional oversight.';
                    break;
                  case 'faculty':
                    roleResponsibilities = 'Inspects section rolls, student prerequisite baselines, and CHED/MARINA readiness dossiers.';
                    break;
                  default:
                    roleResponsibilities = 'Standard institutional access.';
                }

                return (
                  <tr key={role.id} className={isCurrent ? 'matrix-row-active' : ''}>
                    <td>
                      <div className="matrix-role-cell">
                        <strong>{role.label}</strong>
                        {isCurrent && <span className="active-dot">● Current</span>}
                      </div>
                    </td>
                    <td>
                      <span className="persona-name">{role.user.name}</span>
                      <span className="persona-tier">{role.user.tier}</span>
                    </td>
                    <td style={{ textAlign: 'center' }} className="tabular-nums">
                      <strong className="matrix-count-pill">{allowedTabs.length}</strong>
                    </td>
                    <td className="responsibilities-cell">
                      {roleResponsibilities}
                    </td>
                    <td>
                      <div className="matrix-links-list">
                        {allowedTabs.map((tabId) => (
                          <button
                            key={tabId}
                            type="button"
                            className="btn-matrix-link"
                            onClick={() => handleSelectRole(role.id, tabId)}
                          >
                            {PAGE_REGISTRY[tabId]?.label || tabId}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 3: SYSTEM ENVIRONMENT PREFERENCES */}
      <div className="settings-section">
        <div className="section-title-strip">
          <div className="title-left">
            <ShieldCheck size={18} color="#042B4E" />
            <h2>System Standards & Specifications</h2>
          </div>
          <span className="section-note">Maritime Compliance & UI Architecture</span>
        </div>

        <div className="environment-specs-grid">
          <div className="spec-card">
            <span className="spec-label">ACTIVE ACADEMIC TERM</span>
            <strong className="spec-value">AY 2024–2025 • 2nd Semester</strong>
            <p className="spec-desc">Active enrollment run and cashiering operations term.</p>
          </div>
          <div className="spec-card">
            <span className="spec-label">DOCUMENT PRINT STANDARD</span>
            <strong className="spec-value">Physical Bond Paper (8.5" × 11")</strong>
            <p className="spec-desc">Max-width 816px–840px with official crest and print stylesheets.</p>
          </div>
          <div className="spec-card">
            <span className="spec-label">UI DESIGN COMPLIANCE</span>
            <strong className="spec-value">SCMBT Unslop High-Craft</strong>
            <p className="spec-desc">20 Ways to Unslop AI Designs active across all 15 Gates.</p>
          </div>
          <div className="spec-card">
            <span className="spec-label">ASD-STE100 COMPLIANCE</span>
            <strong className="spec-value">80% Strictness Standard</strong>
            <p className="spec-desc">Under 20 words per sentence, active voice, approved terminology.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
