import React, { useState, useEffect, useMemo } from 'react';
import {
  Lock,
  Unlock,
  Clock,
  CalendarClock,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Layers,
  History,
  Eye,
  Filter,
} from 'lucide-react';
import { PageHeader } from './ui/UIPrimitives';
import StatusBadge from './ui/StatusBadge';
import {
  getGradingPolicy,
  getGradeSubmissionWindows,
  getGradeSubmissionAuditLogs,
  getGradebookEntries,
  computeWeightedFinalGrade,
  guardedSetSubmissionDeadline,
  guardedLockSubmissionWindow,
  guardedUnlockSubmissionWindow,
  guardedAuthorizeLateSubmission,
  guardedBulkSubmissionWindowControl,
  subscribeClientWorkflowStore,
} from '../services/clientWorkflowStore';
import './CR001CR002Workspaces.css';

function defaultFutureDatetime(daysAhead = 7) {
  const dt = new Date(Date.now() + daysAhead * 86400_000);
  const yyyy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T23:59`;
}

export default function RegistrarGradeSubmissionControl({ currentRole = 'registrar' }) {
  const [tick, setTick] = useState(0);
  const [periodFilter, setPeriodFilter] = useState('ALL');
  const [stateFilter, setStateFilter] = useState('ALL');
  const [selectedWindowIds, setSelectedWindowIds] = useState([]);
  const [activeWindowId, setActiveWindowId] = useState('win-nav102-per1');

  const [notice, setNotice] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  // Bulk control form state
  const [bulkAction, setBulkAction] = useState('authorize_late');
  const [bulkDeadline, setBulkDeadline] = useState(() => defaultFutureDatetime(10));
  const [bulkReason, setBulkReason] = useState('');

  // Individual control form state
  const [indivDeadline, setIndivDeadline] = useState(() => defaultFutureDatetime(14));
  const [indivActionReason, setIndivActionReason] = useState('');
  const [lateExtendedDeadline, setLateExtendedDeadline] = useState(() => defaultFutureDatetime(7));
  const [lateReason, setLateReason] = useState('');

  useEffect(() => {
    return subscribeClientWorkflowStore(() => setTick((t) => t + 1));
  }, []);

  const policy = useMemo(() => {
    void tick;
    return getGradingPolicy();
  }, [tick]);

  const allWindows = useMemo(() => {
    void tick;
    return getGradeSubmissionWindows();
  }, [tick]);

  const filteredWindows = useMemo(() => {
    void tick;
    return getGradeSubmissionWindows({
      periodId: periodFilter,
      state: stateFilter,
    });
  }, [periodFilter, stateFilter, tick]);

  const activeWindow = useMemo(() => {
    return allWindows.find((w) => w.id === activeWindowId) || allWindows[0] || null;
  }, [allWindows, activeWindowId]);

  const sectionGradesReadOnly = useMemo(() => {
    void tick;
    if (!activeWindow) return [];
    return getGradebookEntries(activeWindow.sectionKey);
  }, [activeWindow, tick]);

  const auditLogs = useMemo(() => {
    void tick;
    return getGradeSubmissionAuditLogs();
  }, [tick]);

  const isRegistrar = currentRole === 'registrar';
  const registrarActor = 'Maria Santos (Registrar)';

  const kpis = useMemo(() => {
    const openCount = allWindows.filter((w) => w.evaluated.state === 'OPEN').length;
    const autoLockedCount = allWindows.filter(
      (w) => w.evaluated.state === 'AUTO_LOCKED_DEADLINE' || w.evaluated.state === 'AUTO_LOCKED_EXPIRED'
    ).length;
    const lateAuthCount = allWindows.filter((w) => w.evaluated.state === 'OPEN_LATE_AUTHORIZED').length;
    const manualOrSubCount = allWindows.filter(
      (w) => w.evaluated.state === 'LOCKED_MANUAL' || w.evaluated.state === 'LOCKED_SUBMITTED'
    ).length;
    return { openCount, autoLockedCount, lateAuthCount, manualOrSubCount };
  }, [allWindows]);

  const handleToggleWindowSelection = (windowId) => {
    setSelectedWindowIds((prev) =>
      prev.includes(windowId) ? prev.filter((id) => id !== windowId) : [...prev, windowId]
    );
  };

  const handleSelectAllFiltered = () => {
    setSelectedWindowIds(filteredWindows.map((w) => w.id));
  };

  const handleSelectLockedOrPastDue = () => {
    setSelectedWindowIds(
      filteredWindows.filter((w) => !w.evaluated.canFacultyEdit).map((w) => w.id)
    );
  };

  const handleSelectActiveWindow = (win) => {
    setActiveWindowId(win.id);
    setIndivDeadline(win.baseDeadline || defaultFutureDatetime(14));
    setErrorMsg(null);
  };

  const handleBulkSubmit = (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setNotice(null);
    try {
      const result = guardedBulkSubmissionWindowControl(currentRole, selectedWindowIds, {
        action: bulkAction,
        newDeadline: bulkAction === 'set_deadline' || bulkAction === 'unlock' ? bulkDeadline : null,
        extendedDeadline: bulkAction === 'authorize_late' ? bulkDeadline : null,
        reason: bulkReason,
        actor: registrarActor,
      });
      setNotice(
        `Applied bulk action "${bulkAction}" across ${result.count} submission window(s). Grade records and audit history preserved.`
      );
      setBulkReason('');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleIndividualDeadlineUpdate = (e) => {
    e.preventDefault();
    if (!activeWindow) return;
    setErrorMsg(null);
    setNotice(null);
    try {
      guardedSetSubmissionDeadline(currentRole, activeWindow.id, {
        newDeadline: indivDeadline,
        reason: indivActionReason,
        actor: registrarActor,
      });
      setNotice(
        `Updated submission deadline for ${activeWindow.sectionKey} (${activeWindow.periodCode}) to ${indivDeadline}.`
      );
      setIndivActionReason('');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleIndividualLock = () => {
    if (!activeWindow) return;
    setErrorMsg(null);
    setNotice(null);
    try {
      guardedLockSubmissionWindow(currentRole, activeWindow.id, {
        reason: indivActionReason,
        actor: registrarActor,
      });
      setNotice(
        `Locked submission window for ${activeWindow.sectionKey} (${activeWindow.periodCode}). Faculty encoding is now blocked.`
      );
      setIndivActionReason('');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleIndividualUnlock = () => {
    if (!activeWindow) return;
    setErrorMsg(null);
    setNotice(null);
    try {
      guardedUnlockSubmissionWindow(currentRole, activeWindow.id, {
        reason: indivActionReason,
        actor: registrarActor,
      });
      setNotice(
        `Unlocked submission window for ${activeWindow.sectionKey} (${activeWindow.periodCode}). Existing grade history preserved.`
      );
      setIndivActionReason('');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleIndividualLateAuth = (e) => {
    e.preventDefault();
    if (!activeWindow) return;
    setErrorMsg(null);
    setNotice(null);
    try {
      guardedAuthorizeLateSubmission(currentRole, activeWindow.id, {
        extendedDeadline: lateExtendedDeadline,
        reason: lateReason,
        actor: registrarActor,
      });
      setNotice(
        `Authorized late submission for ${activeWindow.sectionKey} (${activeWindow.periodCode}) until ${lateExtendedDeadline}. Window will auto-lock automatically once the extended deadline passes.`
      );
      setLateReason('');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="navis-workspace-shell" data-testid="registrar-grade-submission-control">
      <PageHeader
        title="Registrar Grade Submission Control"
        subtitle="CR-003 governance desk for grade submission deadlines, automatic & manual locking, unlocking, and late submission authorization across individual or bulk sections."
      />

      <div className="navis-banner-info" role="note">
        <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
        <span>
          <strong>CR-003 Strict Authority Separation:</strong> The Registrar exclusively manages submission deadlines, lock/unlock controls, and late submission authorizations. <strong>Registrar cannot edit or alter student grades</strong> — grade encoding, CSV import, and submission are performed exclusively by assigned Faculty while a window is open.
        </span>
      </div>

      {!isRegistrar && (
        <div className="navis-banner-error" role="alert">
          <Lock size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
          <span>
            Active role <strong>{currentRole}</strong> is not authorized to modify submission windows. Only the Registrar role may execute deadline, lock, unlock, or late-submission controls.
          </span>
        </div>
      )}

      {notice && (
        <div className="navis-banner-success" role="status" data-testid="registrar-control-notice">
          <CheckCircle2 size={15} />
          <span>{notice}</span>
        </div>
      )}

      {errorMsg && (
        <div className="navis-banner-error" role="alert" data-testid="registrar-control-error">
          <AlertTriangle size={15} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* KPI Strip */}
      <div className="navis-grid-4">
        <div className="navis-card" style={{ gap: '4px' }}>
          <span className="navis-card-meta">Open for Faculty Encoding</span>
          <strong style={{ fontSize: '22px', color: '#042a4e' }}>{kpis.openCount}</strong>
          <span style={{ fontSize: '11.5px', color: '#059669' }}>Within Registrar deadline</span>
        </div>
        <div className="navis-card" style={{ gap: '4px' }}>
          <span className="navis-card-meta">Auto-Locked (Past Deadline)</span>
          <strong style={{ fontSize: '22px', color: '#b91c1c' }}>{kpis.autoLockedCount}</strong>
          <span style={{ fontSize: '11.5px', color: '#64748b' }}>Requires late authorization</span>
        </div>
        <div className="navis-card" style={{ gap: '4px' }}>
          <span className="navis-card-meta">Late Submission Authorized</span>
          <strong style={{ fontSize: '22px', color: '#b45309' }}>{kpis.lateAuthCount}</strong>
          <span style={{ fontSize: '11.5px', color: '#64748b' }}>Auto-locks after extension</span>
        </div>
        <div className="navis-card" style={{ gap: '4px' }}>
          <span className="navis-card-meta">Submitted / Manually Locked</span>
          <strong style={{ fontSize: '22px', color: '#042a4e' }}>{kpis.manualOrSubCount}</strong>
          <span style={{ fontSize: '11.5px', color: '#64748b' }}>History &amp; grades preserved</span>
        </div>
      </div>

      {/* Bulk Submission Window Controls */}
      <form
        onSubmit={handleBulkSubmit}
        className="navis-card"
        data-testid="registrar-bulk-control-panel"
      >
        <div className="navis-card-header">
          <h2 className="navis-card-title">
            <Layers size={15} />
            <span>Bulk Submission Window Controls ({selectedWindowIds.length} Selected)</span>
          </h2>
          <div className="navis-inline-actions" style={{ flexWrap: 'wrap' }}>
            <button
              type="button"
              className="ui-btn ui-btn--outline ui-btn--sm"
              onClick={handleSelectAllFiltered}
            >
              Select All Filtered ({filteredWindows.length})
            </button>
            <button
              type="button"
              className="ui-btn ui-btn--outline ui-btn--sm"
              onClick={handleSelectLockedOrPastDue}
            >
              Select Locked / Past Due
            </button>
            <button
              type="button"
              className="ui-btn ui-btn--ghost ui-btn--sm"
              onClick={() => setSelectedWindowIds([])}
            >
              Clear Selection
            </button>
          </div>
        </div>

        <div className="navis-grid-4">
          <div className="navis-field">
            <label htmlFor="bulk-action-select">Bulk Action</label>
            <select
              id="bulk-action-select"
              data-testid="bulk-action-select"
              className="navis-select"
              value={bulkAction}
              onChange={(e) => setBulkAction(e.target.value)}
            >
              <option value="authorize_late">Authorize Late Submission</option>
              <option value="set_deadline">Update Base Deadline</option>
              <option value="lock">Lock Selected Windows</option>
              <option value="unlock">Unlock Selected Windows</option>
            </select>
          </div>

          <div className="navis-field">
            <label htmlFor="bulk-deadline-input">
              {bulkAction === 'authorize_late'
                ? 'Extended Deadline * (Required)'
                : bulkAction === 'set_deadline'
                  ? 'New Base Deadline * (Required)'
                  : 'Optional Revised Deadline'}
            </label>
            <input
              id="bulk-deadline-input"
              data-testid="bulk-deadline-input"
              type="datetime-local"
              className="navis-input"
              disabled={bulkAction === 'lock'}
              value={bulkDeadline}
              onChange={(e) => setBulkDeadline(e.target.value)}
            />
          </div>

          <div className="navis-field">
            <label htmlFor="bulk-reason-input">
              Audit Reason {bulkAction === 'authorize_late' ? '* (Required)' : '(Recommended)'}
            </label>
            <input
              id="bulk-reason-input"
              data-testid="bulk-reason-input"
              type="text"
              className="navis-input"
              placeholder="e.g. Typhoon class suspension extension approved by VPAA"
              value={bulkReason}
              onChange={(e) => setBulkReason(e.target.value)}
            />
          </div>

          <div className="navis-field" style={{ justifyContent: 'flex-end' }}>
            <label style={{ visibility: 'hidden' }}>Execute</label>
            <button
              type="submit"
              data-testid="bulk-apply-btn"
              className="ui-btn ui-btn--primary"
              disabled={!isRegistrar || selectedWindowIds.length === 0}
            >
              <CalendarClock size={14} />
              <span>Apply to {selectedWindowIds.length} Window(s)</span>
            </button>
          </div>
        </div>
      </form>

      {/* Section & Period Submission Windows Table */}
      <section className="navis-card">
        <div className="navis-card-header">
          <h2 className="navis-card-title">
            <Filter size={15} />
            <span>Section &amp; Period Submission Windows ({filteredWindows.length})</span>
          </h2>
          <div className="navis-inline-actions" style={{ flexWrap: 'wrap' }}>
            <select
              aria-label="Filter by Grading Period"
              className="navis-select"
              style={{ width: 'auto', minWidth: '160px' }}
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
            >
              <option value="ALL">All Periods</option>
              {policy.periods.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.label}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by Window Status"
              className="navis-select"
              style={{ width: 'auto', minWidth: '190px' }}
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
            >
              <option value="ALL">All Window Statuses</option>
              <option value="OPEN">Open for Encoding</option>
              <option value="AUTO_LOCKED_DEADLINE">Auto-Locked (Past Deadline)</option>
              <option value="OPEN_LATE_AUTHORIZED">Late Submission Authorized</option>
              <option value="LOCKED_MANUAL">Manually Locked</option>
              <option value="LOCKED_SUBMITTED">Submitted &amp; Locked</option>
            </select>
          </div>
        </div>

        <div className="navis-table-wrap">
          <table className="navis-table" data-testid="registrar-windows-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}>Sel</th>
                <th>Subject &amp; Section</th>
                <th>Assigned Faculty</th>
                <th>Period</th>
                <th>Effective Deadline</th>
                <th>Window State</th>
                <th>Grades Progress (Read-Only)</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredWindows.map((win) => {
                const checked = selectedWindowIds.includes(win.id);
                const isActive = activeWindow?.id === win.id;
                return (
                  <tr
                    key={win.id}
                    className={isActive ? 'is-selected' : ''}
                    data-testid={`window-row-${win.id}`}
                  >
                    <td>
                      <input
                        type="checkbox"
                        aria-label={`Select ${win.subjectCode} ${win.sectionName} ${win.periodCode}`}
                        checked={checked}
                        onChange={() => handleToggleWindowSelection(win.id)}
                      />
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, color: '#042a4e' }}>
                        {win.subjectCode} • {win.sectionName}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#64748b' }}>{win.subjectTitle}</div>
                    </td>
                    <td>{win.assignedFaculty}</td>
                    <td>
                      <strong>{win.periodCode}</strong>
                    </td>
                    <td style={{ whiteSpace: 'nowrap', fontSize: '12.5px' }}>
                      <div>{win.evaluated.effectiveDeadline}</div>
                      {win.lateAuthorization?.authorized && (
                        <div style={{ fontSize: '11px', color: '#b45309' }}>
                          Extended from {win.baseDeadline}
                        </div>
                      )}
                    </td>
                    <td>
                      <StatusBadge
                        status={win.evaluated.badgeStatus}
                        label={win.evaluated.label}
                      />
                    </td>
                    <td style={{ fontSize: '12px', color: '#475569' }}>
                      {win.summary.submittedCount}/{win.summary.enrolledCount} submitted • {win.summary.draftCount} draft
                    </td>
                    <td>
                      <button
                        type="button"
                        data-testid={`manage-window-${win.id}`}
                        className={`ui-btn ui-btn--sm ${isActive ? 'ui-btn--primary' : 'ui-btn--outline'}`}
                        onClick={() => handleSelectActiveWindow(win)}
                      >
                        {isActive ? 'Managing' : 'Manage'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Individual Window Control Workbench + Read-Only Grade Summary */}
      {activeWindow && (
        <div className="navis-grid-2" data-testid="registrar-individual-workbench">
          {/* LEFT: Individual Controls */}
          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <Clock size={15} />
                <span>
                  Individual Control — {activeWindow.subjectCode} ({activeWindow.sectionName}) • {activeWindow.periodCode}
                </span>
              </h2>
              <StatusBadge
                status={activeWindow.evaluated.badgeStatus}
                label={activeWindow.evaluated.label}
              />
            </div>

            <div className="navis-schedule-row-card">
              <div style={{ fontSize: '12.5px', color: '#334155', lineHeight: 1.5 }}>
                <div>
                  Assigned Faculty: <strong>{activeWindow.assignedFaculty}</strong>
                </div>
                <div>
                  Base Deadline: <strong>{activeWindow.baseDeadline}</strong> • Submission Status:{' '}
                  <strong>{activeWindow.submissionStatus}</strong>
                </div>
                <div>Status Detail: {activeWindow.evaluated.reason}</div>
              </div>
            </div>

            {/* 1. Update Deadline & Lock / Unlock */}
            <form onSubmit={handleIndividualDeadlineUpdate} className="navis-schedule-row-card">
              <strong style={{ fontSize: '13px', color: '#042a4e' }}>
                1. Submission Deadline &amp; Lock / Unlock Control
              </strong>
              <div className="navis-grid-2">
                <div className="navis-field">
                  <label htmlFor="indiv-deadline-input">Base Submission Deadline</label>
                  <input
                    id="indiv-deadline-input"
                    data-testid="indiv-deadline-input"
                    type="datetime-local"
                    className="navis-input"
                    value={indivDeadline}
                    onChange={(e) => setIndivDeadline(e.target.value)}
                  />
                </div>
                <div className="navis-field">
                  <label htmlFor="indiv-reason-input">Audit Note / Reason</label>
                  <input
                    id="indiv-reason-input"
                    type="text"
                    className="navis-input"
                    placeholder="Reason for deadline change, lock, or unlock"
                    value={indivActionReason}
                    onChange={(e) => setIndivActionReason(e.target.value)}
                  />
                </div>
              </div>
              <div className="navis-inline-actions" style={{ flexWrap: 'wrap' }}>
                <button
                  type="submit"
                  data-testid="indiv-save-deadline-btn"
                  className="ui-btn ui-btn--primary ui-btn--sm"
                  disabled={!isRegistrar}
                >
                  <CalendarClock size={14} />
                  <span>Update Deadline</span>
                </button>
                <button
                  type="button"
                  data-testid="indiv-lock-btn"
                  className="ui-btn ui-btn--outline ui-btn--sm"
                  disabled={!isRegistrar}
                  onClick={handleIndividualLock}
                >
                  <Lock size={14} />
                  <span>Lock Window</span>
                </button>
                <button
                  type="button"
                  data-testid="indiv-unlock-btn"
                  className="ui-btn ui-btn--secondary ui-btn--sm"
                  disabled={!isRegistrar}
                  onClick={handleIndividualUnlock}
                >
                  <Unlock size={14} />
                  <span>Unlock Window</span>
                </button>
              </div>
            </form>

            {/* 2. Late Submission Authorization (Reason + Extended Deadline Strictly Required) */}
            <form
              onSubmit={handleIndividualLateAuth}
              className="navis-schedule-row-card"
              data-testid="late-auth-form"
            >
              <strong style={{ fontSize: '13px', color: '#042a4e' }}>
                2. Authorize Late Submission (Mandatory Audit Reason &amp; Extended Deadline)
              </strong>
              <p style={{ margin: 0, fontSize: '12px', color: '#475569' }}>
                Reopens encoding exclusively for the assigned Faculty until the extended deadline, after which the system automatically re-locks the window.
              </p>
              <div className="navis-field">
                <label htmlFor="late-ext-deadline">Extended Deadline * (Must be future &amp; after base deadline)</label>
                <input
                  id="late-ext-deadline"
                  data-testid="late-extended-deadline-input"
                  type="datetime-local"
                  className="navis-input"
                  value={lateExtendedDeadline}
                  onChange={(e) => setLateExtendedDeadline(e.target.value)}
                />
              </div>
              <div className="navis-field">
                <label htmlFor="late-reason">Written Authorization Reason * (Minimum 5 characters)</label>
                <textarea
                  id="late-reason"
                  data-testid="late-reason-input"
                  rows={2}
                  className="navis-input"
                  style={{ height: 'auto', padding: '8px' }}
                  placeholder="Document verified reason for granting late grade submission..."
                  value={lateReason}
                  onChange={(e) => setLateReason(e.target.value)}
                />
              </div>
              <div>
                <button
                  type="submit"
                  data-testid="late-authorize-btn"
                  className="ui-btn ui-btn--primary"
                  disabled={!isRegistrar}
                >
                  <CheckCircle2 size={14} />
                  <span>Authorize Late Submission</span>
                </button>
              </div>
            </form>
          </section>

          {/* RIGHT: Read-Only Section Grade Summary (Zero Grade Edit Controls) */}
          <section className="navis-card" data-testid="registrar-readonly-grade-summary">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <Eye size={15} />
                <span>Read-Only Grade Summary — {activeWindow.subjectCode} ({activeWindow.sectionName})</span>
              </h2>
              <StatusBadge status="info" label="Grades Read-Only" />
            </div>

            <div className="navis-banner-warning">
              <Lock size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>
                Student numeric grades and remarks are strictly read-only for the Registrar. Only the assigned Faculty (<strong>{activeWindow.assignedFaculty}</strong>) may edit scores when this window is open.
              </span>
            </div>

            <div className="navis-table-wrap">
              <table className="navis-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th className="navis-num">Final</th>
                    <th className="navis-num">GPA</th>
                    <th>Remark</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sectionGradesReadOnly.map((entry) => {
                    const calc = computeWeightedFinalGrade(entry, policy);
                    return (
                      <tr key={entry.id}>
                        <td>
                          <div style={{ fontWeight: 600, color: '#042a4e' }}>{entry.studentName}</div>
                          <div style={{ fontSize: '11.5px', color: '#64748b' }}>{entry.studentNumber}</div>
                        </td>
                        <td className="navis-num">{calc.finalNumeric.toFixed(2)}</td>
                        <td className="navis-num"><strong>{calc.gradePoint}</strong></td>
                        <td>
                          <StatusBadge
                            status={calc.remark === 'PASSED' ? 'cleared' : calc.remark === 'INC' ? 'pending' : 'hold'}
                            label={calc.remark}
                          />
                        </td>
                        <td>
                          <StatusBadge
                            status={entry.publicationStatus === 'published' ? 'cleared' : entry.publicationStatus === 'submitted' ? 'pending' : 'info'}
                            label={entry.publicationStatus}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: '4px' }}>
              <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#042a4e', marginBottom: '6px' }}>
                Preserved Grade Revision History (Read-Only)
              </div>
              <div className="navis-table-wrap">
                <table className="navis-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Timestamp</th>
                      <th>Actor</th>
                      <th>Revision Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sectionGradesReadOnly.flatMap((e) =>
                      (e.revisionHistory || []).slice(0, 3).map((h, idx) => (
                        <tr key={`${e.id}-rev-${idx}`}>
                          <td><strong>{e.studentName}</strong></td>
                          <td style={{ whiteSpace: 'nowrap' }}>{h.timestamp}</td>
                          <td>{h.actor}</td>
                          <td>{h.note}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Immutable Submission Control Audit Log */}
      <section className="navis-card" data-testid="registrar-window-audit-log">
        <div className="navis-card-header">
          <h2 className="navis-card-title">
            <History size={15} />
            <span>Immutable Grade Submission Control Audit Trail ({auditLogs.length})</span>
          </h2>
          <span className="navis-card-meta">Preserved across all lock, unlock, deadline &amp; late authorization events</span>
        </div>

        <div className="navis-table-wrap">
          <table className="navis-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Section / Period</th>
                <th>Action</th>
                <th>Actor</th>
                <th>Transition</th>
                <th>Effective Deadline</th>
                <th>Audit Reason</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>{log.timestamp}</td>
                  <td>
                    <strong>{log.sectionKey.replace('::', ' • ')}</strong> ({log.periodCode})
                  </td>
                  <td>
                    <StatusBadge
                      status={
                        log.action === 'AUTHORIZE_LATE'
                          ? 'pending'
                          : log.action === 'LOCK'
                            ? 'hold'
                            : 'cleared'
                      }
                      label={log.action}
                    />
                  </td>
                  <td>{log.actor}</td>
                  <td style={{ fontSize: '12px', color: '#475569', whiteSpace: 'nowrap' }}>
                    {log.previousState} → {log.newState}
                  </td>
                  <td style={{ whiteSpace: 'nowrap', fontSize: '12px' }}>{log.effectiveDeadline}</td>
                  <td>{log.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
