import React, { useState } from 'react';
import { SYSTEM_ROLES } from '../data/examMockData';
import {
  Users,
  UserCheck,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Shield,
  ShieldCheck,
  ExternalLink
} from 'lucide-react';
import { NavigationConfigurationService } from '../navigation/NavigationConfigurationService';
import { collectAuthorizedPages } from '../navigation/NavigationPermissionFilter';
import { getPageByTabId } from '../navigation/NavigationRegistry';
import './SystemSettings.css';

function getAuthorizedTabIdsForRole(roleId) {
  const nav = NavigationConfigurationService.getNavigationForRole(roleId);
  return collectAuthorizedPages(nav.rootItems).map((p) => p.tab_id);
}

export default function SystemSettings({
  currentRole,
  allowRoleSwitch = false,
  onRoleChange,
  onNavigateToTab
}) {
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSelectRole = (roleId, targetTab = null) => {
    if (!allowRoleSwitch && roleId !== currentRole) {
      showToast('Role self-switching is disabled in production builds.');
      return;
    }
    if (allowRoleSwitch && onRoleChange) {
      onRoleChange(roleId, targetTab);
      const roleObj = SYSTEM_ROLES.find((r) => r.id === roleId);
      showToast(`Switched preview role to ${roleObj?.label} (${roleObj?.user?.name}).`);
    }
    if (targetTab && onNavigateToTab && roleId === currentRole) {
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
            <span className="settings-subtag">
              {allowRoleSwitch ? 'Development Role Preview & Matrix' : 'Institutional Role & Permission Matrix'}
            </span>
          </div>
          <h1>System Settings &amp; Role Explorer</h1>
          <p>
            9 approved V3 baseline roles active (D-01). Six proposed staff roles (Dean, Clinic, Library, Student Affairs, Laboratory, IT) remain staged pending owner approval.
          </p>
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
            <h2>Role Matrix &amp; Authorized Screen Explorer</h2>
          </div>
          <span className="section-note">
            {SYSTEM_ROLES.length} Active Baseline Roles • {allowRoleSwitch ? 'Dev Preview Switcher Enabled' : 'Production Role-Switch Locked'}
          </span>
        </div>

        <div className="roles-cards-grid">
          {SYSTEM_ROLES.map((role) => {
            const isCurrent = currentRole === role.id;
            const allowedTabs = getAuthorizedTabIdsForRole(role.id);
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
                    <span className="role-user-name">
                      {role.user.name}
                      {role.user.classification ? ` • ${role.user.classification}` : ''}
                    </span>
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
                      const pageInfo = getPageByTabId(tabId) || { title: tabId, label: tabId };
                      return (
                        <button
                          key={tabId}
                          type="button"
                          className="page-jump-chip"
                          disabled={!allowRoleSwitch && !isCurrent}
                          title={`Open ${pageInfo.title || pageInfo.label} as ${role.label}`}
                          onClick={() => handleSelectRole(role.id, tabId)}
                        >
                          <span>{pageInfo.label || pageInfo.title}</span>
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
                  ) : allowRoleSwitch ? (
                    <button
                      type="button"
                      className="btn-role-action btn-role-switch"
                      onClick={() => handleSelectRole(role.id, role.defaultTab)}
                    >
                      <span>Preview {role.label}</span>
                      <ArrowRight size={14} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn-role-action btn-role-current"
                      disabled
                    >
                      <span>Role Switch Disabled in Production</span>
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
          <span className="section-note">Master Permission &amp; Responsibility Mapping</span>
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
                const allowedTabs = getAuthorizedTabIdsForRole(role.id);
                const isCurrent = currentRole === role.id;

                let roleResponsibilities = '';
                switch (role.id) {
                  case 'registrar':
                    roleResponsibilities = 'Manages subjects, curricula, runs, sections, validates & confirms Evaluator subject loads, issues official COR, and views Legacy Migration status only (D-07).';
                    break;
                  case 'evaluator':
                    roleResponsibilities = 'Performs prerequisite audits, recommends subjects and sections for Registrar confirmation, and reviews clearances.';
                    break;
                  case 'accounting_officer':
                    roleResponsibilities = 'Configures tuition rates, LEC/LAB fees, installment charges, and views assessments and receipts.';
                    break;
                  case 'cashier':
                    roleResponsibilities = 'Allocates official receipt series ranges, operates POS terminal, records payments, and issues receipts.';
                    break;
                  case 'student':
                    roleResponsibilities = 'Dedicated Student Portal (own-record only; Maritime Cadet kept as classification): enrollment requests, progress, COR, confirmed subjects, published grades, view-only Academic Record, curriculum progress, online checkout, statements, receipts, promissory notes, exam permits, and transcript requests.';
                    break;
                  case 'applicant':
                    roleResponsibilities = 'Dedicated Applicant Portal (same account converts to Student on Registrar confirmation): biodata, admission requirements, entrance exam, released results, referral slip, aptitude schedule, confirmed subjects/schedule, assessment, online checkout, payment history/receipts, and published curricula.';
                    break;
                  case 'guidance':
                    roleResponsibilities = 'Authors entrance exams, administers testing, issues referral slips, encodes RPM aptitude batteries, and operates Legacy Migration (D-07).';
                    break;
                  case 'executive_vp':
                    roleResponsibilities = 'Approves Legacy Exam Migration records (D-07) and reviews institutional overview.';
                    break;
                  case 'faculty':
                    roleResponsibilities = 'Inspects assigned section rolls and student readiness rosters.';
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
                      <span className="persona-tier">
                        {role.user.classification || role.user.tier}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }} className="tabular-nums">
                      <strong className="matrix-count-pill">{allowedTabs.length}</strong>
                    </td>
                    <td className="responsibilities-cell">
                      {roleResponsibilities}
                    </td>
                    <td>
                      <div className="matrix-links-list">
                        {allowedTabs.slice(0, 6).map((tabId) => {
                          const pageInfo = getPageByTabId(tabId);
                          return (
                            <button
                              key={tabId}
                              type="button"
                              className="btn-matrix-link"
                              disabled={!allowRoleSwitch && !isCurrent}
                              onClick={() => handleSelectRole(role.id, tabId)}
                            >
                              {pageInfo?.label || pageInfo?.title || tabId}
                            </button>
                          );
                        })}
                        {allowedTabs.length > 6 && (
                          <span className="section-note">+{allowedTabs.length - 6} more</span>
                        )}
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
