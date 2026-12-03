import React, { useState, useEffect, useMemo } from 'react';
import {
  MonitorSmartphone,
  IdCard,
  CheckCircle2,
  RefreshCw,
  ShieldAlert,
  BookOpen,
} from 'lucide-react';
import { PageHeader } from './ui/UIPrimitives';
import StatusBadge from './ui/StatusBadge';
import {
  getPostEnrollmentRecords,
  provisionStudentLms,
  updateSchoolIdStatus,
  subscribeClientWorkflowStore,
} from '../services/clientWorkflowStore';
import './CR001CR002Workspaces.css';

export default function PostEnrollmentProvisioning() {
  const [tick, setTick] = useState(0);
  const [activeTab, setActiveTab] = useState('lms'); // 'lms' | 'school_id'
  const [selectedStudentNo, setSelectedStudentNo] = useState('SCMBT-2024-0891');
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    return subscribeClientWorkflowStore(() => setTick((t) => t + 1));
  }, []);

  const records = useMemo(() => {
    void tick;
    return getPostEnrollmentRecords();
  }, [tick]);

  const selectedRecord =
    records.find((r) => r.studentNumber === selectedStudentNo) || records[0];

  return (
    <div className="navis-workspace-shell" data-testid="post-enrollment-provisioning">
      <PageHeader
        title="Post-Enrollment: LMS Provisioning & School ID Validation"
        subtitle="Track LMS account creation, confirmed subject sync (F27, F28), and Student School ID issuance & term validation (F29)."
      />

      <div className="navis-banner-warning">
        <ShieldAlert size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
        <div>
          <strong>Design-Review Preview (Deferred Roles `IT` &amp; `SA` — Pending D-01 Activation):</strong> LMS provisioning (`F27`/`F28`) is assigned to IT Support and School ID validation (`F29`) to Student Affairs (`SA`). Shown here for client workflow confirmation without activating deferred production role permissions.
        </div>
      </div>

      <div className="navis-pill-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'lms'}
          className={`navis-pill-tab ${activeTab === 'lms' ? 'active' : ''}`}
          onClick={() => setActiveTab('lms')}
        >
          <MonitorSmartphone size={14} />
          <span>LMS Provisioning &amp; Subject Listing (F27–F28)</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'school_id'}
          className={`navis-pill-tab ${activeTab === 'school_id' ? 'active' : ''}`}
          onClick={() => setActiveTab('school_id')}
        >
          <IdCard size={14} />
          <span>School ID Issuance &amp; Validation (F29)</span>
        </button>
      </div>

      {notice && (
        <div className="navis-banner-success" role="status">
          <CheckCircle2 size={15} />
          <span>{notice}</span>
        </div>
      )}

      {activeTab === 'lms' && (
        <div className="navis-split-layout">
          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <BookOpen size={15} />
                <span>Synced LMS Subjects — {selectedRecord.fullName}</span>
              </h2>
            </div>
            <div style={{ fontSize: '12.5px', color: '#475569' }}>
              <div><strong>LMS Account:</strong> {selectedRecord.lmsAccountEmail}</div>
              <div><strong>Status:</strong> {selectedRecord.lmsProvisionStatus}</div>
              <div><strong>COR Prerequisite:</strong> {selectedRecord.corStatus}</div>
            </div>
            {selectedRecord.lmsSubjectsList.length === 0 ? (
              <div className="navis-banner-info">
                <span>No LMS subjects provisioned yet. Confirm COR and click &ldquo;Provision &amp; Sync&rdquo;.</span>
              </div>
            ) : (
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#0f172a', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {selectedRecord.lmsSubjectsList.map((subj) => (
                  <li key={subj}>{subj}</li>
                ))}
              </ul>
            )}
          </section>

          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">LMS Account &amp; Course Sync Roster</h2>
              <span className="navis-card-meta">Triggered upon Registrar COR Confirmation</span>
            </div>
            <div className="navis-table-wrap">
              <table className="navis-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>COR Status</th>
                    <th>LMS Email</th>
                    <th>Status</th>
                    <th className="navis-num">Subjects</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((rec) => (
                    <tr
                      key={rec.studentNumber}
                      className={rec.studentNumber === selectedStudentNo ? 'is-selected' : ''}
                      onClick={() => setSelectedStudentNo(rec.studentNumber)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>
                        <strong>{rec.fullName}</strong>
                        <div style={{ fontSize: '11.5px', color: '#64748b' }}>{rec.studentNumber} • {rec.programCode}</div>
                      </td>
                      <td>{rec.corStatus}</td>
                      <td style={{ fontSize: '12px' }}>{rec.lmsAccountEmail}</td>
                      <td>
                        <StatusBadge
                          status={rec.lmsProvisionStatus === 'Provisioned' ? 'cleared' : 'pending'}
                          label={rec.lmsProvisionStatus}
                        />
                      </td>
                      <td className="navis-num">{rec.lmsSubjectsCount}</td>
                      <td>
                        <button
                          type="button"
                          className="ui-btn ui-btn--secondary ui-btn--sm"
                          disabled={rec.corStatus !== 'Confirmed & Issued'}
                          onClick={(e) => {
                            e.stopPropagation();
                            provisionStudentLms(rec.studentNumber);
                            setNotice(`Provisioned LMS account & synced confirmed subjects for ${rec.fullName}.`);
                          }}
                        >
                          <RefreshCw size={12} />
                          <span>{rec.lmsProvisionStatus === 'Provisioned' ? 'Re-sync' : 'Provision'}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'school_id' && (
        <div className="navis-split-layout">
          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <IdCard size={15} />
                <span>Institutional ID Preview</span>
              </h2>
            </div>
            <div
              style={{
                border: '2px solid #042a4e',
                borderRadius: '12px',
                padding: '16px',
                background: 'linear-gradient(135deg, #042a4e 0%, #0b4175 100%)',
                color: '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div style={{ fontSize: '11px', letterSpacing: '0.06em', opacity: 0.85, textTransform: 'uppercase' }}>
                Southwestern College of Maritime, Business &amp; Technology
              </div>
              <div style={{ fontSize: '17px', fontWeight: 700 }}>{selectedRecord.fullName}</div>
              <div style={{ fontSize: '12.5px', color: '#fde68a', fontWeight: 600 }}>
                {selectedRecord.studentNumber} • {selectedRecord.classification}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginTop: '6px', borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '8px' }}>
                <span>Card: {selectedRecord.schoolIdNumber}</span>
                <span>Validated: {selectedRecord.validatedTerm}</span>
              </div>
            </div>
          </section>

          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">School ID Issuance &amp; Term Validation Queue (F29)</h2>
            </div>
            <div className="navis-table-wrap">
              <table className="navis-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>ID Number</th>
                    <th>Status</th>
                    <th>Validated Term</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((rec) => (
                    <tr
                      key={rec.studentNumber}
                      className={rec.studentNumber === selectedStudentNo ? 'is-selected' : ''}
                      onClick={() => setSelectedStudentNo(rec.studentNumber)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>
                        <strong>{rec.fullName}</strong>
                        <div style={{ fontSize: '11.5px', color: '#64748b' }}>{rec.studentNumber}</div>
                      </td>
                      <td>{rec.schoolIdNumber}</td>
                      <td>
                        <StatusBadge
                          status={rec.schoolIdStatus === 'Issued & Validated' ? 'cleared' : 'pending'}
                          label={rec.schoolIdStatus}
                        />
                      </td>
                      <td>{rec.validatedTerm}</td>
                      <td>
                        <button
                          type="button"
                          className="ui-btn ui-btn--primary ui-btn--sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateSchoolIdStatus(rec.studentNumber, 'Issued & Validated');
                            setNotice(`Validated School ID (${rec.schoolIdNumber}) for ${rec.fullName}.`);
                          }}
                        >
                          <CheckCircle2 size={12} />
                          <span>Issue / Validate</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
