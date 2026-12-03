import React, { useState, useEffect, useMemo } from 'react';
import {
  Layers,
  CheckCircle2,
  Sliders,
  ShieldCheck,
  AlertTriangle,
  BookOpen,
} from 'lucide-react';
import crestEmblem from '../assets/SCMBT_Crest.png';
import { PageHeader } from './ui/UIPrimitives';
import StatusBadge from './ui/StatusBadge';
import { STUDENTS_DIRECTORY } from '../services/cr001DomainService';
import { STUDENT_JUAN_DELA_CRUZ } from '../data/examMockData';
import {
  getCurriculumGovernance,
  updatePassFailCriteria,
  updateCurriculumApprovalStatus,
  subscribeClientWorkflowStore,
} from '../services/clientWorkflowStore';
import './CR001CR002Workspaces.css';

/**
 * Batch 4A: Curriculum Governance, Pass/Fail Criteria (F34), Approval Workflow (F35),
 * and Standalone-Reference Published Curriculum / Progress Viewer (F83, F84)
 */
export default function CurriculumGovernanceWorkspace({ currentRole = 'registrar' }) {
  const [tick, setTick] = useState(0);
  const [activeTab, setActiveTab] = useState('viewer'); // 'viewer' | 'pass_fail' | 'approval'
  const [viewerMode, setViewerMode] = useState('progress'); // 'curriculum' | 'progress'
  const [selectedCurrIndex, setSelectedCurrIndex] = useState(0);
  const [selectedStudentNo, setSelectedStudentNo] = useState('SCMBT-2024-0891');
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    return subscribeClientWorkflowStore(() => setTick((t) => t + 1));
  }, []);

  const gov = useMemo(() => {
    void tick;
    return getCurriculumGovernance();
  }, [tick]);

  const [criteriaDraft, setCriteriaDraft] = useState(() => ({ ...getCurriculumGovernance().passFailCriteria }));
  const selectedCurr = gov.curriculaQueue[selectedCurrIndex] || gov.curriculaQueue[0];
  const selectedStudent =
    STUDENTS_DIRECTORY.find((s) => s.studentNumber === selectedStudentNo) || STUDENTS_DIRECTORY[0];

  // Published completed subject map (strictly published grades only)
  const publishedMap = useMemo(() => {
    const map = new Map();
    (STUDENT_JUAN_DELA_CRUZ.academicHistory || []).forEach((term) => {
      (term.subjects || []).forEach((subj) => {
        if (subj.published === true) {
          map.set(subj.code.replace(/\s+/g, '').toUpperCase(), subj);
        }
      });
    });
    return map;
  }, []);

  const handleSavePassFail = (e) => {
    e.preventDefault();
    updatePassFailCriteria({
      minPassingPercent: Number(criteriaDraft.minPassingPercent),
      minPassingGradePoint: Number(criteriaDraft.minPassingGradePoint),
      maxIncCompletionDays: Number(criteriaDraft.maxIncCompletionDays),
      probationFailureThresholdPercent: Number(criteriaDraft.probationFailureThresholdPercent),
      dismissalFailureThresholdPercent: Number(criteriaDraft.dismissalFailureThresholdPercent),
      maritimeCoreStrictPass: Boolean(criteriaDraft.maritimeCoreStrictPass),
    });
    setNotice('Saved Pass/Fail & Retention Criteria draft (illustrative — pending client approval).');
  };

  return (
    <div className="navis-workspace-shell" data-testid="curriculum-governance-workspace">
      <PageHeader
        title="Curriculum Policy, Approval & Document Viewer"
        subtitle="Pass/Fail criteria (F34), Curriculum approval workflow (F35), and SCMBT bond-paper Curriculum & Progress viewers (F83, F84)."
      />

      <div className="navis-pill-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={activeTab === 'viewer'} className={`navis-pill-tab ${activeTab === 'viewer' ? 'active' : ''}`} onClick={() => setActiveTab('viewer')}>
          <BookOpen size={14} />
          <span>Curriculum &amp; Progress Viewer (F83–F84)</span>
        </button>
        <button type="button" role="tab" aria-selected={activeTab === 'pass_fail'} className={`navis-pill-tab ${activeTab === 'pass_fail' ? 'active' : ''}`} onClick={() => setActiveTab('pass_fail')}>
          <Sliders size={14} />
          <span>Pass/Fail Criteria (F34)</span>
        </button>
        <button type="button" role="tab" aria-selected={activeTab === 'approval'} className={`navis-pill-tab ${activeTab === 'approval' ? 'active' : ''}`} onClick={() => setActiveTab('approval')}>
          <ShieldCheck size={14} />
          <span>Curriculum Approval Queue (F35)</span>
        </button>
      </div>

      {notice && (
        <div className="navis-banner-success" role="status">
          <CheckCircle2 size={15} />
          <span>{notice}</span>
        </div>
      )}

      {/* TAB 1: BOND-PAPER CURRICULUM & ASSIGNED PROGRESS VIEWER (aligned to curriculum-viewer.html) */}
      {activeTab === 'viewer' && (
        <section className="navis-card">
          <div className="navis-card-header">
            <div className="navis-inline-actions">
              <select
                aria-label="Select Published Curriculum"
                className="navis-select"
                style={{ width: 'auto', minWidth: '240px' }}
                value={selectedCurrIndex}
                onChange={(e) => setSelectedCurrIndex(Number(e.target.value))}
              >
                {gov.curriculaQueue.map((c, idx) => (
                  <option key={c.id} value={idx}>{c.code} — {c.programName} ({c.approvalStatus})</option>
                ))}
              </select>
              {viewerMode === 'progress' && (
                <select
                  aria-label="Select Student for Assigned Progress"
                  className="navis-select"
                  style={{ width: 'auto', minWidth: '230px' }}
                  value={selectedStudentNo}
                  onChange={(e) => setSelectedStudentNo(e.target.value)}
                >
                  {STUDENTS_DIRECTORY.map((s) => (
                    <option key={s.studentNumber} value={s.studentNumber}>{s.studentNumber} — {s.fullName}</option>
                  ))}
                </select>
              )}
            </div>
            <div className="navis-pill-tabs">
              <button type="button" className={`navis-pill-tab ${viewerMode === 'curriculum' ? 'active' : ''}`} onClick={() => setViewerMode('curriculum')}>
                Curriculum Only (F83)
              </button>
              <button type="button" className={`navis-pill-tab ${viewerMode === 'progress' ? 'active' : ''}`} onClick={() => setViewerMode('progress')}>
                Assigned Progress (F84)
              </button>
            </div>
          </div>

          {/* Standalone Reference Bond-Paper Document (matching curriculum-viewer.html + SCMBT_Crest.png) */}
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
                {viewerMode === 'progress' ? 'Curriculum Progress' : 'Curriculum Record'}
              </div>
            </header>

            {viewerMode === 'progress' && (
              <>
                <div style={{ background: '#042a4e', color: '#ffffff', textAlign: 'center', font: '700 12px Georgia, serif', padding: '4px', marginBottom: '8px' }}>
                  Personal Information
                </div>
                <div className="navis-grid-2" style={{ fontSize: '12px', padding: '4px 8px', marginBottom: '10px' }}>
                  <div><strong>NAME:</strong> {selectedStudent.fullName}</div>
                  <div><strong>STUDENT NO.:</strong> {selectedStudent.studentNumber}</div>
                  <div><strong>PROGRAM:</strong> {selectedStudent.program}</div>
                  <div><strong>STATUS:</strong> Continuing ({selectedStudent.classification})</div>
                </div>
              </>
            )}

            <div style={{ background: '#042a4e', color: '#ffffff', textAlign: 'center', font: '700 12px Georgia, serif', padding: '4px', marginBottom: '8px' }}>
              Program Information
            </div>
            <div className="navis-grid-2" style={{ fontSize: '12px', padding: '4px 8px', marginBottom: '10px' }}>
              <div><strong>PROGRAM:</strong> {selectedCurr.programName}</div>
              <div><strong>VERSION:</strong> {selectedCurr.code} ({selectedCurr.approvalStatus})</div>
              <div><strong>SCOPE:</strong> {viewerMode === 'progress' ? 'Assigned Student Curriculum' : 'Published Institutional Curriculum'}</div>
              <div><strong>TOTAL UNITS:</strong> {selectedCurr.totalUnits}</div>
            </div>

            <div style={{ background: '#042a4e', color: '#ffffff', textAlign: 'center', font: '700 12px Georgia, serif', padding: '4px', marginBottom: '8px' }}>
              Curriculum Checklist
            </div>

            <div className="navis-table-wrap">
              <table className="navis-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Descriptive Title</th>
                    <th className="navis-num">Units</th>
                    <th>Term</th>
                    <th>Requisite</th>
                    {viewerMode === 'progress' && <th className="navis-num">Grade</th>}
                    {viewerMode === 'progress' && <th>Status</th>}
                  </tr>
                </thead>
                <tbody>
                  {(selectedCurr.subjects || []).map((subj) => {
                    const matched = publishedMap.get(subj.code.replace(/\s+/g, '').toUpperCase());
                    return (
                      <tr key={subj.code}>
                        <td style={{ whiteSpace: 'nowrap' }}><strong>{subj.code}</strong></td>
                        <td>{subj.title}</td>
                        <td className="navis-num">{subj.units}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>{subj.yearTerm || 'Year 1 · Sem 1'}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>{subj.requisite || '—'}</td>
                        {viewerMode === 'progress' && (
                          <td className="navis-num">{matched ? (matched.finalGrade ?? matched.grade ?? 'Passed') : '—'}</td>
                        )}
                        {viewerMode === 'progress' && (
                          <td>
                            <StatusBadge
                              status={matched ? 'cleared' : 'info'}
                              label={matched ? 'Completed' : 'Not Credited'}
                            />
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <footer style={{ fontSize: '11px', color: '#49596a', borderTop: '1px solid #cbd5e1', marginTop: '14px', paddingTop: '8px' }}>
              REFERENCE ONLY · Published grades only (drafts excluded). Certified curriculum copies require Registrar seal.
            </footer>
          </article>
        </section>
      )}

      {/* TAB 2: PASS/FAIL CRITERIA CONFIGURATION (F34 — DEAN PREVIEW) */}
      {activeTab === 'pass_fail' && (
        <form onSubmit={handleSavePassFail} className="navis-card">
          <div className="navis-card-header">
            <h2 className="navis-card-title">
              <Sliders size={15} />
              <span>Pass/Fail &amp; Retention Criteria Configuration (F34)</span>
            </h2>
            <StatusBadge status="pending" label="Design-Review Preview • Dean (DN)" />
          </div>
          <div className="navis-banner-warning">
            <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>Illustrative institutional grading &amp; retention criteria pending client confirmation (inactive until approved).</span>
          </div>

          <div className="navis-grid-3">
            <div className="navis-field">
              <label htmlFor="pf-min">Minimum Passing Percentage (%)</label>
              <input id="pf-min" type="number" className="navis-input navis-num" value={criteriaDraft.minPassingPercent} onChange={(e) => setCriteriaDraft({ ...criteriaDraft, minPassingPercent: e.target.value })} />
            </div>
            <div className="navis-field">
              <label htmlFor="pf-gpa">Minimum Passing Grade Point (1.0–5.0)</label>
              <input id="pf-gpa" type="number" step="0.25" className="navis-input navis-num" value={criteriaDraft.minPassingGradePoint} onChange={(e) => setCriteriaDraft({ ...criteriaDraft, minPassingGradePoint: e.target.value })} />
            </div>
            <div className="navis-field">
              <label htmlFor="pf-inc">Conditional / INC Completion Window (Days)</label>
              <input id="pf-inc" type="number" className="navis-input navis-num" value={criteriaDraft.maxIncCompletionDays} onChange={(e) => setCriteriaDraft({ ...criteriaDraft, maxIncCompletionDays: e.target.value })} />
            </div>
          </div>

          <div className="navis-grid-2">
            <div className="navis-field">
              <label htmlFor="pf-prob">Academic Probation Failure Threshold (% of enrolled units)</label>
              <input id="pf-prob" type="number" className="navis-input navis-num" value={criteriaDraft.probationFailureThresholdPercent} onChange={(e) => setCriteriaDraft({ ...criteriaDraft, probationFailureThresholdPercent: e.target.value })} />
            </div>
            <div className="navis-field">
              <label htmlFor="pf-dism">Academic Dismissal Threshold (% of enrolled units)</label>
              <input id="pf-dism" type="number" className="navis-input navis-num" value={criteriaDraft.dismissalFailureThresholdPercent} onChange={(e) => setCriteriaDraft({ ...criteriaDraft, dismissalFailureThresholdPercent: e.target.value })} />
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
            <input type="checkbox" checked={criteriaDraft.maritimeCoreStrictPass} onChange={(e) => setCriteriaDraft({ ...criteriaDraft, maritimeCoreStrictPass: e.target.checked })} />
            <span>Require strict pass on all STCW / Maritime Core subjects before shipboard training endorsement</span>
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="ui-btn ui-btn--primary">Save Pass/Fail Criteria Draft</button>
          </div>
        </form>
      )}

      {/* TAB 3: CURRICULUM APPROVAL WORKFLOW (F35) */}
      {activeTab === 'approval' && (
        <section className="navis-card">
          <div className="navis-card-header">
            <h2 className="navis-card-title">
              <Layers size={15} />
              <span>Curriculum Approval &amp; Publishing Queue (F35 — Registrar → Dean → EVP)</span>
            </h2>
          </div>
          <div className="navis-table-wrap">
            <table className="navis-table">
              <thead>
                <tr>
                  <th>Curriculum</th>
                  <th>Revision</th>
                  <th className="navis-num">Units</th>
                  <th>Dean Review</th>
                  <th>Approval Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {gov.curriculaQueue.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <strong>{c.code}</strong>
                      <div style={{ fontSize: '11.5px', color: '#64748b' }}>{c.programName}</div>
                    </td>
                    <td>{c.revision}</td>
                    <td className="navis-num">{c.totalUnits}</td>
                    <td>{c.deanReviewStatus}</td>
                    <td>
                      <StatusBadge
                        status={c.approvalStatus === 'Published' ? 'cleared' : 'pending'}
                        label={c.approvalStatus}
                      />
                    </td>
                    <td>
                      <div className="navis-inline-actions" style={{ flexWrap: 'nowrap' }}>
                        {c.approvalStatus !== 'Published' && (
                          <button
                            type="button"
                            className="ui-btn ui-btn--primary ui-btn--sm"
                            onClick={() => {
                              updateCurriculumApprovalStatus(c.id, {
                                approvalStatus: 'Published',
                                approvedBy: currentRole === 'executive_vp' ? 'Dr. R. Soriano (EVP)' : 'EVP Approval Preview',
                              });
                              setNotice(`Approved and published curriculum ${c.code}. Now visible in Applicant & Student Curriculum viewers.`);
                            }}
                          >
                            Approve &amp; Publish
                          </button>
                        )}
                        {c.approvalStatus === 'Published' && (
                          <span style={{ fontSize: '12px', color: '#047857', fontWeight: 600 }}>
                            Approved by {c.approvedBy}
                          </span>
                        )}
                      </div>
                    </td>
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
