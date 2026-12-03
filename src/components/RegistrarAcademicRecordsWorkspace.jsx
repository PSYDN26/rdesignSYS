import React, { useState, useEffect, useMemo } from 'react';
import {
  FileText,
  Printer,
  CheckCircle2,
  Sliders,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import crestEmblem from '../assets/SCMBT_Crest.png';
import { PageHeader } from './ui/UIPrimitives';
import StatusBadge from './ui/StatusBadge';
import { STUDENTS_DIRECTORY } from '../services/cr001DomainService';
import { STUDENT_JUAN_DELA_CRUZ } from '../data/examMockData';
import {
  getOfficialTranscriptQueue,
  advanceTranscriptRequest,
  getTranscriptPolicy,
  updateTranscriptPolicy,
  subscribeClientWorkflowStore,
} from '../services/clientWorkflowStore';
import './CR001CR002Workspaces.css';

/**
 * Batch 4B: Registrar Academic Record Viewer (F80) & Official Transcript Processing / Issuance (F81, F82)
 * Faithfully implements NAVIS_V3_Screen_Architecture/academic-record-viewer.html using SCMBT_Crest.png.
 */
export default function RegistrarAcademicRecordsWorkspace({ currentRole = 'registrar' }) {
  const [tick, setTick] = useState(0);
  const [activeTab, setActiveTab] = useState('record_viewer'); // 'record_viewer' | 'transcript_queue' | 'transcript_policy'
  const [selectedStudentNo, setSelectedStudentNo] = useState('SCMBT-2024-0891');
  const [issuingRequestId, setIssuingRequestId] = useState('TOR-REQ-2025-0041');
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    return subscribeClientWorkflowStore(() => setTick((t) => t + 1));
  }, []);

  const transcriptQueue = useMemo(() => {
    void tick;
    return getOfficialTranscriptQueue();
  }, [tick]);

  const [policyDraft, setPolicyDraft] = useState(() => ({ ...getTranscriptPolicy() }));

  const selectedStudent =
    STUDENTS_DIRECTORY.find((s) => s.studentNumber === selectedStudentNo) || STUDENTS_DIRECTORY[0];

  const publishedTerms = useMemo(() => {
    return (STUDENT_JUAN_DELA_CRUZ.academicHistory || [])
      .map((term) => ({
        ...term,
        subjects: (term.subjects || []).filter((s) => s.published === true),
      }))
      .filter((term) => term.subjects.length > 0);
  }, []);

  const totalEarnedUnits = publishedTerms.reduce(
    (sum, t) => sum + t.subjects.reduce((s, sub) => s + Number(sub.units || 0), 0),
    0
  );

  const selectedTorRequest =
    transcriptQueue.find((r) => r.id === issuingRequestId) || transcriptQueue[0];

  const isRegistrar = currentRole === 'registrar';

  const handleSavePolicy = (e) => {
    e.preventDefault();
    updateTranscriptPolicy({
      feePerCopyPhp: Number(policyDraft.feePerCopyPhp),
      processingSlaWorkingDays: Number(policyDraft.processingSlaWorkingDays),
      requireFullClearance: Boolean(policyDraft.requireFullClearance),
    });
    setNotice('Saved Official Transcript Policy draft (illustrative — pending Owner Decision D-05).');
  };

  return (
    <div className="navis-workspace-shell" data-testid="registrar-academic-records">
      <PageHeader
        title="Academic Records & Official Transcript Issuance"
        subtitle="Registrar transcript-style academic record viewer (F80), Official Transcript request queue & issuance (F81–F82)."
      />

      <div className="navis-pill-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={activeTab === 'record_viewer'} className={`navis-pill-tab ${activeTab === 'record_viewer' ? 'active' : ''}`} onClick={() => setActiveTab('record_viewer')}>
          <FileText size={14} />
          <span>Registrar Academic Record Viewer (F80)</span>
        </button>
        <button type="button" role="tab" aria-selected={activeTab === 'transcript_queue'} className={`navis-pill-tab ${activeTab === 'transcript_queue' ? 'active' : ''}`} onClick={() => setActiveTab('transcript_queue')}>
          <ShieldCheck size={14} />
          <span>Official Transcript Queue &amp; Issuance ({transcriptQueue.length})</span>
        </button>
        <button type="button" role="tab" aria-selected={activeTab === 'transcript_policy'} className={`navis-pill-tab ${activeTab === 'transcript_policy' ? 'active' : ''}`} onClick={() => setActiveTab('transcript_policy')}>
          <Sliders size={14} />
          <span>Transcript Policy &amp; Channels (D-05)</span>
        </button>
      </div>

      {notice && (
        <div className="navis-banner-success" role="status">
          <CheckCircle2 size={15} />
          <span>{notice}</span>
        </div>
      )}

      {/* TAB 1: REGISTRAR ACADEMIC RECORD VIEWER (matching academic-record-viewer.html) */}
      {activeTab === 'record_viewer' && (
        <section className="navis-card">
          <div className="navis-card-header">
            <div className="navis-inline-actions">
              <select
                aria-label="Select Student Record"
                className="navis-select"
                style={{ width: 'auto', minWidth: '280px' }}
                value={selectedStudentNo}
                onChange={(e) => setSelectedStudentNo(e.target.value)}
              >
                {STUDENTS_DIRECTORY.map((s) => (
                  <option key={s.studentNumber} value={s.studentNumber}>
                    {s.studentNumber} — {s.fullName} ({s.programCode})
                  </option>
                ))}
              </select>
            </div>
            {isRegistrar && (
              <button type="button" className="ui-btn ui-btn--primary ui-btn--sm" onClick={() => window.print()}>
                <Printer size={14} />
                <span>Print Official Registrar Copy</span>
              </button>
            )}
          </div>

          <article
            style={{
              maxWidth: '816px',
              width: '100%',
              margin: '0 auto',
              background: '#ffffff',
              border: '1px solid #c4ccd5',
              padding: '24px',
              boxSizing: 'border-box',
              boxShadow: '0 4px 16px rgba(4, 42, 78, 0.06)',
            }}
          >
            <header style={{ display: 'grid', gridTemplateColumns: '64px 1fr 150px', alignItems: 'center', gap: '12px', borderBottom: '2px solid #042a4e', paddingBottom: '12px', marginBottom: '12px' }}>
              <img src={crestEmblem} alt="SCMBT Official Crest" style={{ width: '56px', height: '56px', objectFit: 'contain' }} />
              <div style={{ textAlign: 'center', fontFamily: 'Georgia, serif', fontSize: '14px', fontWeight: 700, color: '#042a4e' }}>
                SOUTHWESTERN COLLEGE OF MARITIME,<br />BUSINESS AND TECHNOLOGY
                <div style={{ fontFamily: 'Arial, sans-serif', fontSize: '12px', fontWeight: 500, marginTop: '4px', color: '#475569' }}>
                  Office of the Registrar
                </div>
              </div>
              <div style={{ textAlign: 'right', color: '#042a4e', fontSize: '12.5px', fontWeight: 700, textTransform: 'uppercase' }}>
                Academic Record
              </div>
            </header>

            <div style={{ background: '#042a4e', color: '#ffffff', textAlign: 'center', font: '700 12px Georgia, serif', padding: '4px', marginBottom: '8px' }}>
              Personal Information
            </div>
            <div className="navis-grid-2" style={{ fontSize: '12px', padding: '4px 8px', marginBottom: '10px' }}>
              <div><strong>NAME:</strong> {selectedStudent.fullName}</div>
              <div><strong>STUDENT NO.:</strong> {selectedStudent.studentNumber}</div>
              <div><strong>PROGRAM:</strong> {selectedStudent.program}</div>
              <div><strong>CLASSIFICATION:</strong> {selectedStudent.classification}</div>
            </div>

            <div style={{ background: '#042a4e', color: '#ffffff', textAlign: 'center', font: '700 12px Georgia, serif', padding: '4px', marginBottom: '8px' }}>
              Entrance Data
            </div>
            <div className="navis-grid-2" style={{ fontSize: '12px', padding: '4px 8px', marginBottom: '10px' }}>
              <div><strong>ADMISSION YEAR:</strong> 2024</div>
              <div><strong>CATEGORY:</strong> Continuing Student</div>
              <div><strong>PREVIOUS SCHOOL:</strong> Calapan National High School</div>
              <div><strong>CURRICULUM:</strong> {selectedStudent.programCode} · 2024 Revision</div>
            </div>

            <div style={{ background: '#042a4e', color: '#ffffff', textAlign: 'center', font: '700 12px Georgia, serif', padding: '4px', marginBottom: '8px' }}>
              Published Academic Record
            </div>
            <div className="navis-table-wrap">
              <table className="navis-table">
                <thead>
                  <tr>
                    <th>Term / School Year</th>
                    <th>Subject Code</th>
                    <th>Descriptive Title</th>
                    <th className="navis-num">Final Grade</th>
                    <th className="navis-num">Credits</th>
                  </tr>
                </thead>
                <tbody>
                  {publishedTerms.map((term) => (
                    <React.Fragment key={`${term.academicYear}-${term.semester}`}>
                      <tr style={{ background: '#f4f6f8' }}>
                        <td colSpan={5} style={{ fontWeight: 700, color: '#042a4e' }}>
                          {term.academicYear} · {term.semester}
                        </td>
                      </tr>
                      {term.subjects.map((sub) => (
                        <tr key={sub.code}>
                          <td />
                          <td style={{ whiteSpace: 'nowrap' }}><strong>{sub.code}</strong></td>
                          <td>{sub.title}</td>
                          <td className="navis-num">{sub.finalGrade ?? sub.grade ?? '—'}</td>
                          <td className="navis-num">{sub.units}</td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', border: '1px solid #cbd5e1', padding: '8px 12px', marginTop: '10px', fontSize: '12px' }}>
              <span>Published Terms: <strong>{publishedTerms.length}</strong></span>
              <span>Total Earned Credits: <strong>{totalEarnedUnits.toFixed(1)} units</strong></span>
            </div>

            <footer style={{ fontSize: '11px', color: '#49596a', borderTop: '1px solid #cbd5e1', marginTop: '14px', paddingTop: '8px' }}>
              REGISTRAR RECORD VIEW · Student Portal displays view-only published record without official print action. Official Transcripts are issued exclusively via F82.
            </footer>
          </article>
        </section>
      )}

      {/* TAB 2: OFFICIAL TRANSCRIPT REQUEST QUEUE & ISSUANCE (F81, F82) */}
      {activeTab === 'transcript_queue' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">Official Transcript Request Processing Queue (F81–F82)</h2>
              <span className="navis-card-meta">Synced with Student Portal Transcript Requests</span>
            </div>

            <div className="navis-table-wrap">
              <table className="navis-table">
                <thead>
                  <tr>
                    <th>Request ID</th>
                    <th>Student</th>
                    <th>Purpose &amp; Copies</th>
                    <th className="navis-num">Fee</th>
                    <th>Status</th>
                    <th>Document No.</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {transcriptQueue.map((req) => (
                    <tr
                      key={req.id}
                      className={req.id === issuingRequestId ? 'is-selected' : ''}
                      onClick={() => setIssuingRequestId(req.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td><strong>{req.id}</strong></td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{req.studentName}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748b' }}>{req.studentNumber}</div>
                      </td>
                      <td>
                        <div>{req.purpose}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748b' }}>{req.copies} copy/copies • {req.releaseChannel}</div>
                      </td>
                      <td className="navis-num">₱{Number(req.feeAmount || 0).toFixed(2)}</td>
                      <td>
                        <StatusBadge
                          status={req.status === 'Released' || req.status === 'Ready for Release' ? 'cleared' : 'pending'}
                          label={req.status}
                        />
                      </td>
                      <td style={{ fontSize: '12px' }}>{req.documentNumber || '—'}</td>
                      <td>
                        {isRegistrar && (
                          <div className="navis-inline-actions" style={{ flexWrap: 'nowrap' }}>
                            <button
                              type="button"
                              className="ui-btn ui-btn--secondary ui-btn--sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                advanceTranscriptRequest(req.id, 'Ready for Release');
                                setNotice(`Prepared Official Transcript for ${req.studentName} (Ready for Release).`);
                              }}
                            >
                              Prepare
                            </button>
                            <button
                              type="button"
                              className="ui-btn ui-btn--primary ui-btn--sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                advanceTranscriptRequest(req.id, 'Released');
                                setNotice(`Issued & Released Official Transcript ${req.id} with immutable verification hash.`);
                              }}
                            >
                              Issue &amp; Release
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {selectedTorRequest && (
            <section className="navis-card">
              <div className="navis-card-header">
                <h2 className="navis-card-title">
                  Official Transcript Issuance Metadata — {selectedTorRequest.id}
                </h2>
                <StatusBadge status="info" label={selectedTorRequest.verificationHash || 'Awaiting Issuance Hash'} />
              </div>
              <div className="navis-grid-4">
                <div className="navis-kpi-box">
                  <span className="navis-kpi-label">Document Number</span>
                  <span className="navis-kpi-value" style={{ fontSize: '14px' }}>{selectedTorRequest.documentNumber || 'Pending Issue'}</span>
                </div>
                <div className="navis-kpi-box">
                  <span className="navis-kpi-label">Release Channel</span>
                  <span className="navis-kpi-value" style={{ fontSize: '13px' }}>{selectedTorRequest.releaseChannel}</span>
                </div>
                <div className="navis-kpi-box">
                  <span className="navis-kpi-label">Clearance Check</span>
                  <span className="navis-kpi-value" style={{ fontSize: '14px' }}>Cleared</span>
                </div>
                <div className="navis-kpi-box">
                  <span className="navis-kpi-label">Signatory</span>
                  <span className="navis-kpi-value" style={{ fontSize: '13px' }}>Atty. F. Morales</span>
                </div>
              </div>
            </section>
          )}
        </div>
      )}

      {/* TAB 3: TRANSCRIPT POLICY CONFIRMATION (D-05) */}
      {activeTab === 'transcript_policy' && (
        <form onSubmit={handleSavePolicy} className="navis-card">
          <div className="navis-card-header">
            <h2 className="navis-card-title">Official Transcript Policy Configuration (D-05 — Illustrative Draft)</h2>
          </div>
          <div className="navis-banner-warning">
            <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>Fees, clearance requirements, release channels, and SLA deadlines remain pending owner/client confirmation (`D-05`).</span>
          </div>
          <div className="navis-grid-2">
            <div className="navis-field">
              <label htmlFor="tor-fee">Fee per Copy (₱)</label>
              <input id="tor-fee" type="number" min="0" className="navis-input navis-num" value={policyDraft.feePerCopyPhp} onChange={(e) => setPolicyDraft({ ...policyDraft, feePerCopyPhp: e.target.value })} />
            </div>
            <div className="navis-field">
              <label htmlFor="tor-sla">Processing SLA (Working Days)</label>
              <input id="tor-sla" type="number" min="1" className="navis-input navis-num" value={policyDraft.processingSlaWorkingDays} onChange={(e) => setPolicyDraft({ ...policyDraft, processingSlaWorkingDays: e.target.value })} />
            </div>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
            <input type="checkbox" checked={policyDraft.requireFullClearance} onChange={(e) => setPolicyDraft({ ...policyDraft, requireFullClearance: e.target.checked })} />
            <span>Require full financial &amp; office clearance prior to Official Transcript release</span>
          </label>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="ui-btn ui-btn--primary">Save Transcript Policy Draft</button>
          </div>
        </form>
      )}
    </div>
  );
}
