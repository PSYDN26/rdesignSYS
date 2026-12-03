import React, { useState, useEffect, useMemo } from 'react';
import {
  Sliders,
  Table2,
  Upload,
  Download,
  QrCode,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
  Send,
  FileWarning,
  ShieldCheck,
  History,
} from 'lucide-react';
import { PageHeader } from './ui/UIPrimitives';
import StatusBadge from './ui/StatusBadge';
import {
  getGradingPolicy,
  updateGradingPolicy,
  computeWeightedFinalGrade,
  getGradebookEntries,
  updateGradebookScore,
  updateConditionalGrade,
  publishGradebookEntries,
  importBatchGradeCsv,
  getExamPermits,
  verifyExamPermitByQuery,
  subscribeClientWorkflowStore,
} from '../services/clientWorkflowStore';
import './CR001CR002Workspaces.css';

const SUB_TABS = [
  { id: 'gradebook', label: 'Grade Encoding & Publish', icon: Table2 },
  { id: 'config', label: 'Periods, Weights & Deadlines', icon: Sliders },
  { id: 'batch', label: 'Export Template & Batch Import', icon: Upload },
  { id: 'conditional', label: 'Conditional & Published Viewer', icon: FileWarning },
  { id: 'permits', label: 'Exam Permit QR Scanner', icon: QrCode },
];

export default function FacultyGradingWorkspace({ currentRole = 'faculty' }) {
  const [tick, setTick] = useState(0);
  const [activeSubTab, setActiveSubTab] = useState('gradebook');
  const [selectedSectionKey, setSelectedSectionKey] = useState('NAV 102::1-Alpha');
  const [activePeriodId, setActivePeriodId] = useState('per-1');
  const [notice, setNotice] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  // Batch CSV import state
  const [csvDraft, setCsvDraft] = useState(
    'student_number,score,period_index\nSCMBT-2024-0891,91,1\nSCMBT-2024-0902,95,1'
  );
  const [importReport, setImportReport] = useState(null);

  // Conditional grade edit inline state
  const [condTargetId, setCondTargetId] = useState('gb-3');
  const [condStatus, setCondStatus] = useState('RESOLVED');
  const [condReason, setCondReason] = useState('Completed practical simulator make-up assessment.');
  const [condDeadline, setCondDeadline] = useState('2025-06-30');

  // QR Scanner / Exam Permit verification state
  const [permitQuery, setPermitQuery] = useState('');
  const [scanResult, setScanResult] = useState(null);

  useEffect(() => {
    return subscribeClientWorkflowStore(() => setTick((t) => t + 1));
  }, []);

  const policy = useMemo(() => {
    void tick;
    return getGradingPolicy();
  }, [tick]);

  const [policyDraft, setPolicyDraft] = useState(() => structuredClone(getGradingPolicy()));

  const entries = useMemo(() => {
    void tick;
    return getGradebookEntries(selectedSectionKey);
  }, [selectedSectionKey, tick]);

  const allEntries = useMemo(() => {
    void tick;
    return getGradebookEntries('ALL');
  }, [tick]);

  const permits = useMemo(() => {
    void tick;
    return getExamPermits();
  }, [tick]);

  const activePeriod =
    policy.periods.find((p) => p.id === activePeriodId) || policy.periods[0];

  const totalPeriodWeight = policyDraft.periods.reduce(
    (sum, p) => sum + Number(p.weightPercent || 0),
    0
  );

  // Dynamic period & component management (NOT hardcoded to Prelim/Midterm/Final)
  const handleAddPeriod = () => {
    const idx = policyDraft.periods.length + 1;
    setPolicyDraft((prev) => ({
      ...prev,
      periods: [
        ...prev.periods,
        {
          id: `per-${Date.now()}`,
          code: `P${idx}`,
          label: `Grading Period ${idx}`,
          weightPercent: 0,
          submissionDeadline: '2025-06-15',
          components: [
            { id: `c-${Date.now()}-1`, name: 'Class Standing', weightPercent: 50 },
            { id: `c-${Date.now()}-2`, name: 'Major Exam', weightPercent: 50 },
          ],
        },
      ],
    }));
  };

  const handleRemovePeriod = (periodId) => {
    if (policyDraft.periods.length <= 1) return;
    setPolicyDraft((prev) => ({
      ...prev,
      periods: prev.periods.filter((p) => p.id !== periodId),
    }));
  };

  const handleUpdatePeriodField = (periodId, field, value) => {
    setPolicyDraft((prev) => ({
      ...prev,
      periods: prev.periods.map((p) =>
        p.id === periodId
          ? { ...p, [field]: field === 'weightPercent' ? Number(value) : value }
          : p
      ),
    }));
  };

  const handleAddComponent = (periodId) => {
    setPolicyDraft((prev) => ({
      ...prev,
      periods: prev.periods.map((p) =>
        p.id === periodId
          ? {
              ...p,
              components: [
                ...p.components,
                { id: `comp-${Date.now()}`, name: 'New Component', weightPercent: 0 },
              ],
            }
          : p
      ),
    }));
  };

  const handleUpdateComponent = (periodId, compId, field, value) => {
    setPolicyDraft((prev) => ({
      ...prev,
      periods: prev.periods.map((p) =>
        p.id === periodId
          ? {
              ...p,
              components: p.components.map((c) =>
                c.id === compId
                  ? { ...c, [field]: field === 'weightPercent' ? Number(value) : value }
                  : c
              ),
            }
          : p
      ),
    }));
  };

  const handleRemoveComponent = (periodId, compId) => {
    setPolicyDraft((prev) => ({
      ...prev,
      periods: prev.periods.map((p) =>
        p.id === periodId && p.components.length > 1
          ? { ...p, components: p.components.filter((c) => c.id !== compId) }
          : p
      ),
    }));
  };

  const handleSavePolicy = (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setNotice(null);
    if (totalPeriodWeight !== 100) {
      setErrorMsg(`Total period weights must equal 100% (currently ${totalPeriodWeight}%).`);
      return;
    }
    for (const per of policyDraft.periods) {
      const compSum = per.components.reduce((s, c) => s + Number(c.weightPercent || 0), 0);
      if (compSum !== 100) {
        setErrorMsg(`Components in "${per.label}" must sum to 100% (currently ${compSum}%).`);
        return;
      }
    }
    updateGradingPolicy(policyDraft);
    setNotice('Saved dynamic grading period, composition, and deadline configuration (illustrative — pending client approval).');
  };

  const handleDownloadCsvTemplate = () => {
    const header = ['student_number', 'score', 'period_index'].join(',');
    const rows = entries.map((e) => `${e.studentNumber},85,1`);
    const csvContent = [header, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `NAVIS_Grade_Template_${selectedSectionKey.replace(/[^a-zA-Z0-9]/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice(`Exported policy-bound CSV template for ${selectedSectionKey} (${policy.periods.length} configured periods).`);
  };

  const handleRunBatchImport = (e) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = importBatchGradeCsv(selectedSectionKey, csvDraft, currentRole);
    setImportReport(res);
    if (res.imported > 0) {
      setNotice(`Batch imported ${res.imported} student score record(s) into ${selectedSectionKey}.`);
    }
  };

  const handlePublishSection = () => {
    const draftIds = entries.filter((e) => e.publicationStatus !== 'published').map((e) => e.id);
    if (draftIds.length === 0) {
      setNotice('All students in this section are already published.');
      return;
    }
    publishGradebookEntries(draftIds, currentRole === 'faculty' ? 'Capt. Ricardo Mendoza, MM' : 'Registrar Desk');
    setNotice(`Published ${draftIds.length} final grade record(s). Only published grades become visible in the Student Portal.`);
  };

  const handleSaveConditional = (e) => {
    e.preventDefault();
    updateConditionalGrade(
      condTargetId,
      {
        conditionalStatus: condStatus,
        conditionalReason: condReason,
        conditionalDeadline: condDeadline,
      },
      'Capt. Ricardo Mendoza, MM'
    );
    setNotice(`Updated conditional grade record ${condTargetId} -> ${condStatus}.`);
  };

  const handleVerifyPermit = (queryText = permitQuery) => {
    const res = verifyExamPermitByQuery(queryText);
    setScanResult(res);
  };

  return (
    <div className="navis-workspace-shell" data-testid="faculty-grading-workspace">
      <PageHeader
        title="Faculty Grading Engine & Permit Verification"
        subtitle="Configurable grading periods, dynamic grade weights, grade encoding, CSV export/import, conditional grades, publishing & QR exam permits (WF-007 / F56, F60–F69)."
        actions={
          <select
            aria-label="Select Class and Subject"
            className="navis-select"
            style={{ width: 'auto', minWidth: '240px' }}
            value={selectedSectionKey}
            onChange={(e) => setSelectedSectionKey(e.target.value)}
          >
            <option value="NAV 102::1-Alpha">NAV 102 — Section 1-Alpha (BSMT)</option>
            <option value="SEAM 102::1-Alpha">SEAM 102 — Section 1-Alpha (BSMT)</option>
          </select>
        }
      />

      {/* Sub-navigation tabs */}
      <div className="navis-pill-tabs" role="tablist" aria-label="Faculty Grading Views">
        {SUB_TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeSubTab === t.id}
              className={`navis-pill-tab ${activeSubTab === t.id ? 'active' : ''}`}
              onClick={() => {
                setActiveSubTab(t.id);
                setErrorMsg(null);
              }}
            >
              <Icon size={14} />
              <span>{t.label}</span>
            </button>
          );
        })}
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

      {/* TAB 1: GRADE ENCODING & PUBLISHING (F63, F67, F69) */}
      {activeSubTab === 'gradebook' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <Table2 size={15} />
                <span>Class Grade Encoding — {selectedSectionKey.replace('::', ' • Section ')}</span>
              </h2>
              <div className="navis-inline-actions">
                <div className="navis-pill-tabs">
                  {policy.periods.map((per) => (
                    <button
                      key={per.id}
                      type="button"
                      className={`navis-pill-tab ${activePeriod?.id === per.id ? 'active' : ''}`}
                      onClick={() => setActivePeriodId(per.id)}
                    >
                      {per.code} ({per.weightPercent}%)
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="ui-btn ui-btn--primary ui-btn--sm"
                  onClick={handlePublishSection}
                >
                  <Send size={14} />
                  <span>Publish Verified Grades</span>
                </button>
              </div>
            </div>

            {activePeriod && (
              <div className="navis-banner-info">
                <ShieldCheck size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
                <span>
                  Active Period: <strong>{activePeriod.label}</strong> (Weight: <strong>{activePeriod.weightPercent}%</strong> • Submission Deadline: <strong>{activePeriod.submissionDeadline}</strong>). Draft grades are hidden from students until published.
                </span>
              </div>
            )}

            <div className="navis-table-wrap">
              <table className="navis-table">
                <thead>
                  <tr>
                    <th style={{ minWidth: '155px' }}>Student</th>
                    {activePeriod?.components.map((comp) => (
                      <th key={comp.id} className="navis-num" style={{ whiteSpace: 'normal', maxWidth: '130px', lineHeight: 1.25 }}>
                        {comp.name} ({comp.weightPercent}%)
                      </th>
                    ))}
                    <th className="navis-num">Final</th>
                    <th className="navis-num">GPA</th>
                    <th>Remark</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((entry) => {
                    const calc = computeWeightedFinalGrade(entry, policy);
                    return (
                      <tr key={entry.id}>
                        <td>
                          <div style={{ fontWeight: 600, color: '#042a4e' }}>{entry.studentName}</div>
                          <div style={{ fontSize: '11.5px', color: '#64748b' }}>{entry.studentNumber}</div>
                        </td>
                        {activePeriod?.components.map((comp) => (
                          <td key={comp.id} className="navis-num">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              step="0.5"
                              aria-label={`${entry.studentName} ${comp.name}`}
                              className="navis-input navis-num"
                              style={{ width: '82px', height: '32px', display: 'inline-block' }}
                              value={entry.periodScores?.[activePeriod.id]?.[comp.id] ?? 0}
                              onChange={(e) =>
                                updateGradebookScore(entry.id, activePeriod.id, comp.id, e.target.value)
                              }
                            />
                          </td>
                        ))}
                        <td className="navis-num"><strong>{calc.finalNumeric.toFixed(2)}</strong></td>
                        <td className="navis-num"><strong>{calc.gradePoint}</strong></td>
                        <td>
                          <StatusBadge
                            status={calc.remark === 'PASSED' ? 'cleared' : calc.remark === 'INC' ? 'pending' : 'hold'}
                            label={calc.remark}
                          />
                        </td>
                        <td>
                          <StatusBadge
                            status={entry.publicationStatus === 'published' ? 'cleared' : 'info'}
                            label={entry.publicationStatus === 'published' ? 'Published' : entry.publicationStatus}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Grade Revision History (F69) */}
          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <History size={15} />
                <span>Grade Revision &amp; Publishing Audit History (F69)</span>
              </h2>
            </div>
            <div className="navis-table-wrap">
              <table className="navis-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Timestamp</th>
                    <th>Actor</th>
                    <th>Audit Note</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.flatMap((e) =>
                    (e.revisionHistory || []).map((h, i) => (
                      <tr key={`${e.id}-${i}`}>
                        <td><strong>{e.studentName}</strong> ({e.studentNumber})</td>
                        <td style={{ whiteSpace: 'nowrap' }}>{h.timestamp}</td>
                        <td>{h.actor}</td>
                        <td>{h.note}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: CONFIGURABLE GRADING PERIODS, DYNAMIC WEIGHTS & DEADLINES (F60, F61, F62) */}
      {activeSubTab === 'config' && (
        <form onSubmit={handleSavePolicy} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="navis-banner-warning">
            <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>
              <strong>Design-Review Preview (Dean / Faculty Policy — Illustrative, Inactive):</strong> Grading periods and components are fully dynamic (not hardcoded to Prelim/Midterm/Final). Add or remove periods, adjust weights to 100%, and set submission deadlines for client sign-off.
            </span>
          </div>

          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <Sliders size={15} />
                <span>Configured Grading Periods ({policyDraft.periods.length}) — Total Weight: {totalPeriodWeight}%</span>
              </h2>
              <div className="navis-inline-actions">
                <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm" onClick={handleAddPeriod}>
                  <Plus size={14} />
                  <span>Add Grading Period</span>
                </button>
                <button type="submit" className="ui-btn ui-btn--primary ui-btn--sm">
                  <CheckCircle2 size={14} />
                  <span>Save Policy Draft</span>
                </button>
              </div>
            </div>

            {policyDraft.periods.map((per) => {
              const compSum = per.components.reduce((s, c) => s + Number(c.weightPercent || 0), 0);
              return (
                <div key={per.id} className="navis-schedule-row-card">
                  <div className="navis-schedule-row-head">
                    <strong style={{ color: '#042a4e', fontSize: '13.5px' }}>
                      {per.label} ({per.code}) — Component Sum: {compSum}%
                    </strong>
                    {policyDraft.periods.length > 1 && (
                      <button
                        type="button"
                        className="ui-btn ui-btn--ghost ui-btn--sm"
                        onClick={() => handleRemovePeriod(per.id)}
                      >
                        <Trash2 size={13} color="#dc2626" />
                        <span>Remove Period</span>
                      </button>
                    )}
                  </div>

                  <div className="navis-grid-4">
                    <div className="navis-field">
                      <label>Period Code</label>
                      <input
                        type="text"
                        className="navis-input"
                        value={per.code}
                        onChange={(e) => handleUpdatePeriodField(per.id, 'code', e.target.value.toUpperCase())}
                      />
                    </div>
                    <div className="navis-field">
                      <label>Period Label</label>
                      <input
                        type="text"
                        className="navis-input"
                        value={per.label}
                        onChange={(e) => handleUpdatePeriodField(per.id, 'label', e.target.value)}
                      />
                    </div>
                    <div className="navis-field">
                      <label>Period Weight (%)</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        className="navis-input navis-num"
                        value={per.weightPercent}
                        onChange={(e) => handleUpdatePeriodField(per.id, 'weightPercent', e.target.value)}
                      />
                    </div>
                    <div className="navis-field">
                      <label>Submission Deadline (F62)</label>
                      <input
                        type="date"
                        className="navis-input"
                        value={per.submissionDeadline}
                        onChange={(e) => handleUpdatePeriodField(per.id, 'submissionDeadline', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="navis-table-wrap" style={{ background: '#ffffff' }}>
                    <table className="navis-table">
                      <thead>
                        <tr>
                          <th>Grade Component Name (F61)</th>
                          <th style={{ width: '140px' }} className="navis-num">Weight (%)</th>
                          <th style={{ width: '70px' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {per.components.map((comp) => (
                          <tr key={comp.id}>
                            <td>
                              <input
                                type="text"
                                className="navis-input"
                                style={{ height: '32px' }}
                                value={comp.name}
                                onChange={(e) => handleUpdateComponent(per.id, comp.id, 'name', e.target.value)}
                              />
                            </td>
                            <td className="navis-num">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                className="navis-input navis-num"
                                style={{ height: '32px' }}
                                value={comp.weightPercent}
                                onChange={(e) => handleUpdateComponent(per.id, comp.id, 'weightPercent', e.target.value)}
                              />
                            </td>
                            <td>
                              <button
                                type="button"
                                className="ui-icon-btn"
                                onClick={() => handleRemoveComponent(per.id, comp.id)}
                                disabled={per.components.length <= 1}
                                title="Remove component"
                              >
                                <Trash2 size={13} color="#dc2626" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div>
                    <button
                      type="button"
                      className="ui-btn ui-btn--outline ui-btn--sm"
                      onClick={() => handleAddComponent(per.id)}
                    >
                      <Plus size={13} />
                      <span>Add Component to {per.code}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </section>
        </form>
      )}

      {/* TAB 3: CSV TEMPLATE EXPORT & BATCH IMPORT (F64, F65) */}
      {activeSubTab === 'batch' && (
        <div className="navis-grid-2">
          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <Download size={15} />
                <span>1. Export Policy-Bound Grade Template (F64)</span>
              </h2>
            </div>
            <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>
              Generates a pre-filled CSV sheet bound to <strong>{selectedSectionKey}</strong> and policy <strong>{policy.id}</strong> ({policy.periods.map((p) => p.code).join(' / ')}).
            </p>
            <div>
              <button type="button" className="ui-btn ui-btn--primary" onClick={handleDownloadCsvTemplate}>
                <Download size={14} />
                <span>Download CSV Template</span>
              </button>
            </div>
          </section>

          <form onSubmit={handleRunBatchImport} className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <Upload size={15} />
                <span>2. Validated Batch Grade Import (F65)</span>
              </h2>
            </div>
            <div className="navis-field">
              <label htmlFor="csv-import-area">Paste CSV Content (`student_number,score,period_index`)</label>
              <textarea
                id="csv-import-area"
                rows={5}
                className="navis-input"
                style={{ height: 'auto', padding: '8px', fontFamily: 'monospace', fontSize: '12px' }}
                value={csvDraft}
                onChange={(e) => setCsvDraft(e.target.value)}
              />
            </div>
            <button type="submit" className="ui-btn ui-btn--primary">
              <Upload size={14} />
              <span>Validate &amp; Import Batch</span>
            </button>
            {importReport && (
              <div className={importReport.errors.length ? 'navis-banner-warning' : 'navis-banner-success'}>
                <span>
                  Imported: <strong>{importReport.imported}</strong> • Errors: <strong>{importReport.errors.length}</strong>
                  {importReport.errors.length > 0 ? ` — ${importReport.errors[0]}` : ''}
                </span>
              </div>
            )}
          </form>
        </div>
      )}

      {/* TAB 4: CONDITIONAL GRADES & PUBLISHED GRADE VIEWER (F66, F68) */}
      {activeSubTab === 'conditional' && (
        <div className="navis-grid-2">
          <form onSubmit={handleSaveConditional} className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <FileWarning size={15} />
                <span>Conditional / Incomplete (INC) Grade Management (F66)</span>
              </h2>
            </div>
            <div className="navis-field">
              <label htmlFor="cond-entry">Student Grade Record</label>
              <select
                id="cond-entry"
                className="navis-select"
                value={condTargetId}
                onChange={(e) => setCondTargetId(e.target.value)}
              >
                {allEntries.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.studentNumber} — {e.studentName} ({e.subjectCode} • {e.conditionalStatus})
                  </option>
                ))}
              </select>
            </div>
            <div className="navis-grid-2">
              <div className="navis-field">
                <label htmlFor="cond-status">Conditional Status</label>
                <select
                  id="cond-status"
                  className="navis-select"
                  value={condStatus}
                  onChange={(e) => setCondStatus(e.target.value)}
                >
                  <option value="INC">INC (Incomplete)</option>
                  <option value="CONDITIONAL">Conditional (Re-exam Required)</option>
                  <option value="RESOLVED">Resolved / Cleared</option>
                  <option value="none">None (Regular)</option>
                </select>
              </div>
              <div className="navis-field">
                <label htmlFor="cond-deadline">Completion Deadline</label>
                <input
                  id="cond-deadline"
                  type="date"
                  className="navis-input"
                  value={condDeadline}
                  onChange={(e) => setCondDeadline(e.target.value)}
                />
              </div>
            </div>
            <div className="navis-field">
              <label htmlFor="cond-reason">Reason / Completion Requirement</label>
              <input
                id="cond-reason"
                type="text"
                className="navis-input"
                value={condReason}
                onChange={(e) => setCondReason(e.target.value)}
              />
            </div>
            <button type="submit" className="ui-btn ui-btn--primary">
              <CheckCircle2 size={14} />
              <span>Save Conditional Grade Update</span>
            </button>
          </form>

          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <CheckCircle2 size={15} />
                <span>Published Grades Viewer (F68 — Drafts Excluded)</span>
              </h2>
            </div>
            <div className="navis-table-wrap">
              <table className="navis-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Subject</th>
                    <th className="navis-num">Final</th>
                    <th className="navis-num">GPA</th>
                    <th>Published</th>
                  </tr>
                </thead>
                <tbody>
                  {allEntries
                    .filter((e) => e.publicationStatus === 'published')
                    .map((e) => {
                      const calc = computeWeightedFinalGrade(e, policy);
                      return (
                        <tr key={e.id}>
                          <td><strong>{e.studentName}</strong> ({e.studentNumber})</td>
                          <td>{e.subjectCode}</td>
                          <td className="navis-num">{calc.finalNumeric.toFixed(2)}</td>
                          <td className="navis-num"><strong>{calc.gradePoint}</strong></td>
                          <td style={{ whiteSpace: 'nowrap' }}>{e.publishedAt}</td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: EXAM PERMIT VERIFICATION & QR SCANNER (F56) */}
      {activeSubTab === 'permits' && (
        <div className="navis-split-layout">
          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <QrCode size={15} />
                <span>QR / Permit Scanner (F56)</span>
              </h2>
            </div>
            <div className="navis-field">
              <label htmlFor="qr-permit-input">Scan QR Token, Permit No., or Student ID</label>
              <input
                id="qr-permit-input"
                type="text"
                className="navis-input"
                placeholder="e.g. NAVIS-EP-2025-8801-0891 or SCMBT-2024-0914"
                value={permitQuery}
                onChange={(e) => setPermitQuery(e.target.value)}
              />
            </div>
            <div className="navis-inline-actions">
              <button
                type="button"
                className="ui-btn ui-btn--primary"
                onClick={() => handleVerifyPermit(permitQuery)}
              >
                <QrCode size={14} />
                <span>Verify Exam Permit</span>
              </button>
              <button
                type="button"
                className="ui-btn ui-btn--outline ui-btn--sm"
                onClick={() => {
                  setPermitQuery('NAVIS-EP-2025-8803-0914');
                  handleVerifyPermit('NAVIS-EP-2025-8803-0914');
                }}
              >
                Simulate PN QR Scan
              </button>
            </div>

            {scanResult && (
              <div className={scanResult.found ? 'navis-banner-success' : 'navis-banner-error'}>
                {scanResult.found ? (
                  <div>
                    <strong>VERIFIED:</strong> {scanResult.permit.studentName} ({scanResult.permit.studentNumber}) — {scanResult.permit.examPeriod} • <strong>{scanResult.permit.permitType}</strong> (Valid until {scanResult.permit.expiresAt}).
                  </div>
                ) : (
                  <span>{scanResult.message}</span>
                )}
              </div>
            )}
          </section>

          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">Active Exam Permits Roster ({permits.length})</h2>
              <span className="navis-card-meta">Synced live with Finance Exam Permit Issuance</span>
            </div>
            <div className="navis-table-wrap">
              <table className="navis-table">
                <thead>
                  <tr>
                    <th>Permit ID</th>
                    <th>Student</th>
                    <th>Period</th>
                    <th>Type</th>
                    <th>Verification</th>
                  </tr>
                </thead>
                <tbody>
                  {permits.map((p) => (
                    <tr key={p.id}>
                      <td><strong>{p.id}</strong></td>
                      <td>{p.studentName} ({p.studentNumber})</td>
                      <td>{p.examPeriod}</td>
                      <td>
                        <StatusBadge
                          status={p.permitType.includes('Promissory') ? 'pending' : 'cleared'}
                          label={p.permitType}
                        />
                      </td>
                      <td style={{ fontSize: '12px', color: '#475569' }}>
                        {p.verifiedByFaculty || 'Not yet scanned'}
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
