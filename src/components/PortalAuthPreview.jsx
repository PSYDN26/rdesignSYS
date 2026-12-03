import React, { useState } from 'react';
import { Lock, LogIn, ShieldCheck, ArrowRight } from 'lucide-react';
import crestEmblem from '../assets/SCMBT_Crest.png';
import { SYSTEM_ROLES } from '../data/examMockData';
import './CR001CR002Workspaces.css';

/**
 * F16: SCMBT Institutional & Portal Authentication Screen Preview
 *
 * Triggered cleanly via Sidebar Signout (replaces browser alert/confirm).
 * Demonstrates single-account Applicant -> Student conversion architecture.
 * Live Supabase Auth SSO activates in Prompt 03C (D-08).
 */
export default function PortalAuthPreview({
  allowDemoRoleSwitch = false,
  currentRole = 'registrar',
  onSignIn,
}) {
  const [identifier, setIdentifier] = useState('f.morales@scmbt.edu.ph');
  const [password, setPassword] = useState('••••••••••••');
  const [selectedRole, setSelectedRole] = useState(currentRole);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSignIn(allowDemoRoleSwitch ? selectedRole : currentRole);
  };

  return (
    <div
      data-testid="portal-auth-screen"
      style={{
        minHeight: '100vh',
        width: '100%',
        background: '#eef2f6',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          background: '#ffffff',
          border: '1px solid #cbd5e1',
          borderRadius: '16px',
          padding: '28px',
          boxShadow: '0 8px 30px rgba(4, 42, 78, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid #e2e8f0', paddingBottom: '14px' }}>
          <img src={crestEmblem} alt="SCMBT Crest" style={{ width: '52px', height: '52px', objectFit: 'contain' }} />
          <div>
            <div style={{ fontSize: '15px', fontWeight: 700, color: '#042a4e' }}>SCMBT NAVIS EIMS</div>
            <div style={{ fontSize: '12px', color: '#475569' }}>Institutional Staff, Student &amp; Applicant Portal</div>
          </div>
        </div>

        <div className="navis-banner-info">
          <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
          <span>
            <strong>Single-Account Architecture (F16 / F85):</strong> Applicants register once and automatically convert to Student role on the same account upon Registrar enrollment confirmation. Live Supabase Auth activates in Prompt 03C (`D-08`).
          </span>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="navis-field">
            <label htmlFor="auth-id">Institutional Email / Student or Applicant ID</label>
            <input
              id="auth-id"
              type="text"
              className="navis-input"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />
          </div>

          <div className="navis-field">
            <label htmlFor="auth-pass">Password</label>
            <input
              id="auth-pass"
              type="password"
              className="navis-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {allowDemoRoleSwitch && (
            <div className="navis-field">
              <label htmlFor="auth-demo-role">Client Walkthrough Role (Dev Preview Only)</label>
              <select
                id="auth-demo-role"
                className="navis-select"
                value={selectedRole}
                onChange={(e) => {
                  setSelectedRole(e.target.value);
                  const roleObj = SYSTEM_ROLES.find((r) => r.id === e.target.value);
                  if (roleObj?.user?.name) {
                    setIdentifier(`${e.target.value}@scmbt.edu.ph`);
                  }
                }}
              >
                {SYSTEM_ROLES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label} — {r.user.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button type="submit" className="ui-btn ui-btn--primary" style={{ width: '100%', height: '40px' }}>
            <LogIn size={15} />
            <span>Sign In to NAVIS Portal</span>
            <ArrowRight size={14} />
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', color: '#64748b', justifyContent: 'center' }}>
          <Lock size={12} />
          <span>Role-based permissions enforced via PostgreSQL RLS upon Supabase activation</span>
        </div>
      </div>
    </div>
  );
}
