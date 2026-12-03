import React, { useState, useEffect, useMemo } from 'react';
import {
  Building2,
  Users,
  ShieldCheck,
  Sliders,
  Inbox,
  History,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Power,
  DoorOpen,
} from 'lucide-react';
import { PageHeader } from './ui/UIPrimitives';
import StatusBadge from './ui/StatusBadge';
import {
  getInstitutionProfile,
  updateInstitutionProfile,
  getManagedCampuses,
  addManagedCampus,
  getDepartments,
  addDepartment,
  getManagedUsers,
  toggleManagedUserStatus,
  getPolicyConfirmations,
  updatePolicyConfirmationDraft,
  getAuditTrail,
  getCurriculumGovernance,
  updateCurriculumApprovalStatus,
  getAllPromissoryNotes,
  updatePromissoryNoteStatus,
  getFinancialCorrections,
  decideFinancialCorrection,
  subscribeClientWorkflowStore,
} from '../services/clientWorkflowStore';
import './CR001CR002Workspaces.css';

const DEFERRED_ROLES_PREVIEW = [
  { code: 'DN', title: 'Academic Dean', scope: 'Pass/fail criteria (F34), grading period setup (F60), deadlines (F62), curriculum endorsement (F35)', status: 'Deferred (Pending D-01)' },
  { code: 'CLN', title: 'Clinic / Medical Officer', scope: 'Physical exam & BMI recording, color vision screening, restricted medical records (F15)', status: 'Deferred (Pending D-01)' },
  { code: 'LIB', title: 'Chief Librarian', scope: 'Parallel library clearance signatory (F17)', status: 'Deferred (Pending D-01)' },
  { code: 'SA', title: 'Student Affairs Officer', scope: 'Parallel clearance signatory (F17) & School ID issuance/validation (F29)', status: 'Deferred (Pending D-01)' },
  { code: 'LAB', title: 'Laboratory / Simulator Custodian', scope: 'Parallel laboratory clearance signatory (F17)', status: 'Deferred (Pending D-01)' },
  { code: 'IT', title: 'IT / System Administrator', scope: 'User accounts (F70), LMS account & subject sync (F27–F28), audit & navigation config (F75, F77)', status: 'Deferred (Pending D-01)' },
];

export default function InstitutionalAdminWorkspace({
  currentRole = 'executive_vp',
  onNavigateToFacilities,
}) {
  const [tick, setTick] = useState(0);
  const [activeTab, setActiveTab] = useState('policies'); // 'institution' | 'users' | 'policies' | 'approvals' | 'audit'
  const [notice, setNotice] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  // Institution & Campus forms
  const [profileForm, setProfileForm] = useState(() => getInstitutionProfile());
  const [campusForm, setCampusForm] = useState({ code: '', name: '', address: '', campusDirector: '' });
  const [deptForm, setDeptForm] = useState({ code: '', name: '', head: '', campusCode: 'MAIN' });

  useEffect(() => {
    return subscribeClientWorkflowStore(() => setTick((t) => t + 1));
  }, []);

  const campuses = useMemo(() => { void tick; return getManagedCampuses(); }, [tick]);
  const departments = useMemo(() => { void tick; return getDepartments(); }, [tick]);
  const users = useMemo(() => { void tick; return getManagedUsers(); }, [tick]);
  const policies = useMemo(() => { void tick; return getPolicyConfirmations(); }, [tick]);
  const auditTrail = useMemo(() => { void tick; return getAuditTrail(); }, [tick]);
  const curriculaQueue = useMemo(() => { void tick; return getCurriculumGovernance().curriculaQueue; }, [tick]);
  const promissoryNotes = useMemo(() => { void tick; return getAllPromissoryNotes(); }, [tick]);
  const corrections = useMemo(() => { void tick; return getFinancialCorrections(); }, [tick]);

  const pendingApprovalsCount =
    curriculaQueue.filter((c) => c.approvalStatus !== 'Published').length +
    promissoryNotes.filter((p) => p.status !== 'Approved' && p.status !== 'Rejected').length +
    corrections.filter((f) => f.status === 'Pending Independent Approval').length;

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateInstitutionProfile(profileForm);
    setNotice('Saved Institutional Profile metadata.');
  };

  const handleAddCampus = (e) => {
    e.preventDefault();
    if (!campusForm.code.trim() || !campusForm.name.trim()) return;
    addManagedCampus(campusForm);
    setCampusForm({ code: '', name: '', address: '', campusDirector: '' });
    setNotice(`Added campus ${campusForm.code.toUpperCase()} — ${campusForm.name}.`);
  };

  const handleAddDept = (e) => {
    e.preventDefault();
    if (!deptForm.code.trim() || !deptForm.name.trim()) return;
    addDepartment(deptForm);
    setDeptForm({ code: '', name: '', head: '', campusCode: 'MAIN' });
    setNotice(`Added department ${deptForm.code.toUpperCase()} — ${deptForm.name}.`);
  };

  return (
    <div className="navis-workspace-shell" data-testid="institutional-admin-workspace">
      <PageHeader
        title="Institutional Administration, Governance & Policy Hub"
        subtitle="Institution profile, campuses, departments, registered users, deferred role previews, configurable policies, approval inbox & audit trail (F70–F75)."
        actions={
          onNavigateToFacilities && (
            <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm" onClick={onNavigateToFacilities}>
              <DoorOpen size={14} />
              <span>Facilities &amp; Rooms</span>
            </button>
          )
        }
      />

      <div className="navis-pill-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={activeTab === 'policies'} className={`navis-pill-tab ${activeTab === 'policies' ? 'active' : ''}`} onClick={() => setActiveTab('policies')}>
          <Sliders size={14} />
          <span>Policy Confirmation Hub (7)</span>
        </button>
        <button type="button" role="tab" aria-selected={activeTab === 'approvals'} className={`navis-pill-tab ${activeTab === 'approvals' ? 'active' : ''}`} onClick={() => setActiveTab('approvals')}>
          <Inbox size={14} />
          <span>Approval Inbox ({pendingApprovalsCount})</span>
        </button>
        <button type="button" role="tab" aria-selected={activeTab === 'institution'} className={`navis-pill-tab ${activeTab === 'institution' ? 'active' : ''}`} onClick={() => setActiveTab('institution')}>
          <Building2 size={14} />
          <span>Institution, Campuses &amp; Depts</span>
        </button>
        <button type="button" role="tab" aria-selected={activeTab === 'users'} className={`navis-pill-tab ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
          <Users size={14} />
          <span>Users &amp; Deferred Roles</span>
        </button>
        <button type="button" role="tab" aria-selected={activeTab === 'audit'} className={`navis-pill-tab ${activeTab === 'audit' ? 'active' : ''}`} onClick={() => setActiveTab('audit')}>
          <History size={14} />
          <span>Config History &amp; Audit Trail</span>
        </button>
      </div>

      {notice && (
        <div className="navis-banner-success" role="status">
          <CheckCircle2 size={15} />
          <span>{notice}</span>
        </div>
      )}

      {errorMsg && (
        <div className="navis-banner-error" role="alert">
          <AlertTriangle size={15} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* TAB 1: ALL-7 POLICY CONFIGURATION CONFIRMATION HUB (SECTION 05 — INACTIVE UNTIL APPROVED) */}
      {activeTab === 'policies' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="navis-banner-warning">
            <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
            <div>
              <strong>Client Policy Confirmation Mode (All Policies Inactive / Fail-Closed):</strong> Below are illustrative values for all 7 configurable institutional policies (`D-03`, `D-04`, `D-05`, `D-06`, `WF-004`, `WF-007`). Saving updates the discussion draft only — no policy is activated for production until formally signed off.
            </div>
          </div>

          <div className="navis-grid-2">
            {Object.entries(policies).map(([key, pol]) => (
              <section key={key} className="navis-card">
                <div className="navis-card-header">
                  <div>
                    <h2 className="navis-card-title">{pol.label}</h2>
                    <div style={{ fontSize: '11.5px', color: '#64748b' }}>
                      Config Type: <code>{pol.configType}</code> • Decision Ref: <strong>{pol.decisionId}</strong>
                    </div>
                  </div>
                  <StatusBadge status="pending" label="Inactive • Pending Approval" />
                </div>

                <div className="navis-field">
                  <label htmlFor={`pol-summary-${key}`}>Illustrative Rule Summary (For Client Confirmation)</label>
                  <input
                    id={`pol-summary-${key}`}
                    type="text"
                    className="navis-input"
                    defaultValue={pol.illustrativeValue}
                    onBlur={(e) => {
                      if (e.target.value !== pol.illustrativeValue) {
                        updatePolicyConfirmationDraft(key, {}, e.target.value);
                        setNotice(`Saved illustrative draft for ${pol.configType} (remains inactive pending approval).`);
                      }
                    }}
                  />
                </div>
                <div style={{ fontSize: '12px', color: '#475569' }}>
                  <strong>Structured Parameters:</strong>{' '}
                  {Object.entries(pol.fields)
                    .map(([fk, fv]) => `${fk}: ${String(fv)}`)
                    .join(' • ')}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: UNIFIED APPROVAL INBOX (F74) */}
      {activeTab === 'approvals' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <Inbox size={15} />
                <span>Consolidated Executive &amp; Governance Approval Inbox (F74)</span>
              </h2>
              <span className="navis-card-meta">{pendingApprovalsCount} pending item(s)</span>
            </div>

            <div className="navis-table-wrap">
              <table className="navis-table">
                <thead>
                  <tr>
                    <th>Workflow</th>
                    <th>Reference</th>
                    <th>Summary</th>
                    <th>Status</th>
                    <th>Decision</th>
                  </tr>
                </thead>
                <tbody>
                  {curriculaQueue
                    .filter((c) => c.approvalStatus !== 'Published')
                    .map((c) => (
                      <tr key={c.id}>
                        <td><strong>Curriculum (F35)</strong></td>
                        <td>{c.code}</td>
                        <td>{c.programName} ({c.totalUnits} units)</td>
                        <td><StatusBadge status="pending" label={c.approvalStatus} /></td>
                        <td>
                          <button
                            type="button"
                            className="ui-btn ui-btn--primary ui-btn--sm"
                            onClick={() => {
                              updateCurriculumApprovalStatus(c.id, { approvalStatus: 'Published', approvedBy: 'Dr. R. Soriano (EVP)' });
                              setNotice(`Approved & published curriculum ${c.code}.`);
                            }}
                          >
                            Approve &amp; Publish
                          </button>
                        </td>
                      </tr>
                    ))}

                  {promissoryNotes
                    .filter((p) => p.status !== 'Approved' && p.status !== 'Rejected')
                    .map((p) => (
                      <tr key={p.id}>
                        <td><strong>Promissory Note (F53)</strong></td>
                        <td>{p.id}</td>
                        <td>{p.studentName} — ₱{Number(p.requestedAmount).toLocaleString()} ({p.examPeriod})</td>
                        <td><StatusBadge status="pending" label={p.status} /></td>
                        <td>
                          <button
                            type="button"
                            className="ui-btn ui-btn--primary ui-btn--sm"
                            onClick={() => {
                              updatePromissoryNoteStatus(p.id, 'Approved', 'Dr. R. Soriano (EVP)');
                              setNotice(`Approved Promissory Note ${p.id}.`);
                            }}
                          >
                            Approve PN
                          </button>
                        </td>
                      </tr>
                    ))}

                  {corrections
                    .filter((f) => f.status === 'Pending Independent Approval')
                    .map((f) => (
                      <tr key={f.id}>
                        <td><strong>Financial Correction (F58)</strong></td>
                        <td>{f.id}</td>
                        <td>{f.targetReference} ({f.correctionKind}: ₱{f.amountDelta}) — Req: {f.requesterName}</td>
                        <td><StatusBadge status="pending" label={f.status} /></td>
                        <td>
                          <button
                            type="button"
                            className="ui-btn ui-btn--primary ui-btn--sm"
                            onClick={() => {
                              setErrorMsg(null);
                              try {
                                decideFinancialCorrection(f.id, {
                                  decision: 'Approved',
                                  approverRole: currentRole,
                                  approverName: currentRole === 'executive_vp' ? 'Dr. R. Soriano (EVP)' : 'Authorized Governance Approver',
                                });
                                setNotice(`Approved financial correction ${f.id} (dual-control verified).`);
                              } catch (err) {
                                setErrorMsg(err.message);
                              }
                            }}
                          >
                            Approve Correction
                          </button>
                        </td>
                      </tr>
                    ))}

                  {pendingApprovalsCount === 0 && (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', color: '#047857', padding: '16px', fontWeight: 600 }}>
                        All governance approvals are currently cleared.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: INSTITUTION PROFILE, CAMPUSES & DEPARTMENTS */}
      {activeTab === 'institution' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <form onSubmit={handleSaveProfile} className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">Institutional Profile</h2>
              <button type="submit" className="ui-btn ui-btn--primary ui-btn--sm">Save Profile</button>
            </div>
            <div className="navis-grid-3">
              <div className="navis-field">
                <label htmlFor="inst-legal">Legal Institution Name</label>
                <input id="inst-legal" type="text" className="navis-input" value={profileForm.legalName} onChange={(e) => setProfileForm({ ...profileForm, legalName: e.target.value })} />
              </div>
              <div className="navis-field">
                <label htmlFor="inst-ched">CHED Institution Code</label>
                <input id="inst-ched" type="text" className="navis-input" value={profileForm.chedInstitutionCode} onChange={(e) => setProfileForm({ ...profileForm, chedInstitutionCode: e.target.value })} />
              </div>
              <div className="navis-field">
                <label htmlFor="inst-marina">MARINA Accreditation No.</label>
                <input id="inst-marina" type="text" className="navis-input" value={profileForm.marinaAccreditationNo} onChange={(e) => setProfileForm({ ...profileForm, marinaAccreditationNo: e.target.value })} />
              </div>
            </div>
          </form>

          <div className="navis-grid-2">
            <section className="navis-card">
              <div className="navis-card-header">
                <h2 className="navis-card-title">Multi-Campus Directory ({campuses.length})</h2>
              </div>
              <form onSubmit={handleAddCampus} className="navis-grid-3" style={{ alignItems: 'end' }}>
                <div className="navis-field">
                  <label htmlFor="cmp-code">Code</label>
                  <input id="cmp-code" type="text" className="navis-input" placeholder="e.g. CEBU" value={campusForm.code} onChange={(e) => setCampusForm({ ...campusForm, code: e.target.value })} required />
                </div>
                <div className="navis-field">
                  <label htmlFor="cmp-name">Campus Name</label>
                  <input id="cmp-name" type="text" className="navis-input" placeholder="SCMBT Cebu Annex" value={campusForm.name} onChange={(e) => setCampusForm({ ...campusForm, name: e.target.value })} required />
                </div>
                <button type="submit" className="ui-btn ui-btn--secondary">
                  <Plus size={14} />
                  <span>Add Campus</span>
                </button>
              </form>
              <div className="navis-table-wrap">
                <table className="navis-table">
                  <thead>
                    <tr><th>Code</th><th>Campus</th><th>Director</th></tr>
                  </thead>
                  <tbody>
                    {campuses.map((c) => (
                      <tr key={c.id}>
                        <td><strong>{c.code}</strong></td>
                        <td>{c.name}</td>
                        <td>{c.campusDirector || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="navis-card">
              <div className="navis-card-header">
                <h2 className="navis-card-title">Departments ({departments.length})</h2>
              </div>
              <form onSubmit={handleAddDept} className="navis-grid-3" style={{ alignItems: 'end' }}>
                <div className="navis-field">
                  <label htmlFor="dept-code">Code</label>
                  <input id="dept-code" type="text" className="navis-input" placeholder="e.g. QA" value={deptForm.code} onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })} required />
                </div>
                <div className="navis-field">
                  <label htmlFor="dept-name">Department Name</label>
                  <input id="dept-name" type="text" className="navis-input" placeholder="Quality Assurance" value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} required />
                </div>
                <button type="submit" className="ui-btn ui-btn--secondary">
                  <Plus size={14} />
                  <span>Add Dept</span>
                </button>
              </form>
              <div className="navis-table-wrap">
                <table className="navis-table">
                  <thead>
                    <tr><th>Code</th><th>Department</th><th>Head</th></tr>
                  </thead>
                  <tbody>
                    {departments.map((d) => (
                      <tr key={d.id}>
                        <td><strong>{d.code}</strong></td>
                        <td>{d.name}</td>
                        <td>{d.head || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 4: REGISTERED USERS & DEFERRED ROLES PREVIEW (F70, F71) */}
      {activeTab === 'users' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <Users size={15} />
                <span>Registered Institutional Users (F70 — Linked to Faculty Dropdown)</span>
              </h2>
            </div>
            <div className="navis-table-wrap">
              <table className="navis-table">
                <thead>
                  <tr>
                    <th>Employee ID</th>
                    <th>Full Name</th>
                    <th>Role</th>
                    <th>Department</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td><strong>{u.employeeId}</strong></td>
                      <td>
                        <div>{u.fullName}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748b' }}>{u.email}</div>
                      </td>
                      <td><code>{u.role}</code></td>
                      <td>{u.department}</td>
                      <td><StatusBadge status={u.status === 'active' ? 'cleared' : 'hold'} label={u.status} /></td>
                      <td>
                        <button
                          type="button"
                          className="ui-btn ui-btn--outline ui-btn--sm"
                          onClick={() => {
                            toggleManagedUserStatus(u.id);
                            setNotice(`Toggled account status for ${u.fullName}.`);
                          }}
                        >
                          <Power size={12} />
                          <span>{u.status === 'active' ? 'Deactivate' : 'Activate'}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <ShieldCheck size={15} />
                <span>Proposed Additional Staff Roles (6 Deferred Roles — Pending D-01 Confirmation)</span>
              </h2>
            </div>
            <div className="navis-table-wrap">
              <table className="navis-table">
                <thead>
                  <tr><th>Role Code</th><th>Title</th><th>Proposed Authority Scope</th><th>Activation Status</th></tr>
                </thead>
                <tbody>
                  {DEFERRED_ROLES_PREVIEW.map((r) => (
                    <tr key={r.code}>
                      <td><strong>{r.code}</strong></td>
                      <td>{r.title}</td>
                      <td>{r.scope}</td>
                      <td><StatusBadge status="pending" label={r.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: CONFIGURATION HISTORY & AUDIT TRAIL (F73, F75) */}
      {activeTab === 'audit' && (
        <section className="navis-card">
          <div className="navis-card-header">
            <h2 className="navis-card-title">
              <History size={15} />
              <span>Configuration History &amp; Immutable Audit Trail (F73 / F75)</span>
            </h2>
            <span className="navis-card-meta">{auditTrail.length} event(s)</span>
          </div>
          <div className="navis-table-wrap">
            <table className="navis-table">
              <thead>
                <tr>
                  <th>Event ID</th>
                  <th>Timestamp</th>
                  <th>Category</th>
                  <th>Action</th>
                  <th>Actor</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {auditTrail.map((ev) => (
                  <tr key={ev.id}>
                    <td><strong>{ev.id}</strong></td>
                    <td style={{ whiteSpace: 'nowrap' }}>{ev.timestamp}</td>
                    <td><code>{ev.category}</code></td>
                    <td><strong>{ev.action}</strong></td>
                    <td>{ev.actor}</td>
                    <td>{ev.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
