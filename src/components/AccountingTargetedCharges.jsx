import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Tag,
  Search,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Send,
  Filter,
  ShieldAlert,
} from 'lucide-react';
import { PageHeader } from './ui/UIPrimitives';
import StatusBadge from './ui/StatusBadge';
import {
  CAMPUSES,
  STUDENTS_DIRECTORY,
  getChargeCatalog,
  searchStudentsDirectory,
  previewTargetedChargeBatch,
  postTargetedChargeBatch,
  reverseTargetedChargeEntry,
  getTargetedChargeBatches,
  getAllTargetedStudentCharges,
  subscribeChargeCatalog,
  subscribeTargetedCharges,
} from '../services/cr001DomainService';
import { hasRolePermission } from '../navigation/NavigationRegistry';
import './CR001CR002Workspaces.css';

function formatPHP(amount) {
  return `₱${Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

const TARGET_MODES = [
  { id: 'individual', label: 'Individual Student' },
  { id: 'multi_select', label: 'Multiple Selected Students' },
  { id: 'section_group', label: 'Group / Section' },
  { id: 'program', label: 'Program' },
];

/**
 * CR-001: Finance > Targeted Charges
 *
 * Dedicated separate page for assigning targeted/one-time charges to specific student subsets:
 * - Individual Student, Multiple Selected Students, Group/Section, or Program
 * - Searchable multi-select student picker by ID or name
 * - Safety rule: empty filters NEVER auto-select all students
 * - Strict deduplication + exact recipient & total preview before posting
 * - Idempotent posting with frozen recipient snapshot + auditable reversal (no delete)
 */
export default function AccountingTargetedCharges({ currentRole = 'accounting_officer' }) {
  const canOperate = hasRolePermission(currentRole, 'operate:targeted_charges');

  const [catalog, setCatalog] = useState(() => getChargeCatalog({ activeOnly: true }));
  const [batches, setBatches] = useState(() => getTargetedChargeBatches());
  const [entries, setEntries] = useState(() => getAllTargetedStudentCharges());

  // Form state
  const [mode, setMode] = useState('multi_select');
  const [chargeItemId, setChargeItemId] = useState('chg-id-rep');
  const [amountPerStudent, setAmountPerStudent] = useState(350);
  const [termLabel, setTermLabel] = useState('AY 2024–2025 • 2nd Semester');
  const [dueDate, setDueDate] = useState('2025-01-20');
  const [remarks, setRemarks] = useState('');

  // Filters & Selection (default explicit empty — zero auto-select!)
  const [campusId, setCampusId] = useState('ALL');
  const [programFilter, setProgramFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('ALL');
  const [sectionFilter, setSectionFilter] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [selectedStudentNumbers, setSelectedStudentNumbers] = useState([]);
  const [draftIdempotencyKey, setDraftIdempotencyKey] = useState(() => `tc-${Date.now()}`);

  // Reversal form state
  const [reversingEntryId, setReversingEntryId] = useState(null);
  const [reversalReason, setReversalReason] = useState('');

  const [notice, setNotice] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    const u1 = subscribeChargeCatalog(() => setCatalog(getChargeCatalog({ activeOnly: true })));
    const u2 = subscribeTargetedCharges((state) => {
      setBatches(state.batches);
      setEntries(state.entries);
    });
    return () => {
      u1();
      u2();
    };
  }, []);

  const uniquePrograms = useMemo(
    () => [...new Set(STUDENTS_DIRECTORY.map((s) => s.program))],
    []
  );
  const uniqueSections = useMemo(
    () => [...new Set(STUDENTS_DIRECTORY.map((s) => s.sectionName))],
    []
  );
  const uniqueYears = useMemo(
    () => [...new Set(STUDENTS_DIRECTORY.map((s) => s.yearLevel))],
    []
  );

  const searchableStudents = useMemo(
    () =>
      searchStudentsDirectory({
        campusId,
        program: programFilter || 'ALL',
        yearLevel: yearFilter,
        sectionName: sectionFilter || 'ALL',
        search: studentSearch,
      }),
    [campusId, programFilter, yearFilter, sectionFilter, studentSearch]
  );

  const draftPayload = useMemo(
    () => ({
      mode,
      chargeItemId,
      amountPerStudent: Number(amountPerStudent),
      termLabel,
      dueDate,
      remarks,
      campusId,
      program: programFilter,
      yearLevel: yearFilter,
      sectionName: sectionFilter,
      selectedStudentNumbers,
      idempotencyKey: draftIdempotencyKey,
    }),
    [
      mode,
      chargeItemId,
      amountPerStudent,
      termLabel,
      dueDate,
      remarks,
      campusId,
      programFilter,
      yearFilter,
      sectionFilter,
      selectedStudentNumbers,
      draftIdempotencyKey,
    ]
  );

  const preview = useMemo(() => previewTargetedChargeBatch(draftPayload), [draftPayload]);

  const handleChargeSelect = (nextId) => {
    setChargeItemId(nextId);
    const item = catalog.find((c) => c.id === nextId);
    if (item && item.defaultAmount > 0) {
      setAmountPerStudent(item.defaultAmount);
    }
  };

  const handleToggleStudentPick = (studentNumber) => {
    if (mode === 'individual') {
      setSelectedStudentNumbers((prev) => (prev[0] === studentNumber ? [] : [studentNumber]));
      return;
    }
    setSelectedStudentNumbers((prev) =>
      prev.includes(studentNumber)
        ? prev.filter((id) => id !== studentNumber)
        : [...prev, studentNumber]
    );
  };

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    if (nextMode === 'individual' && selectedStudentNumbers.length > 1) {
      setSelectedStudentNumbers(selectedStudentNumbers.slice(0, 1));
    }
    setNotice(null);
    setErrorMsg(null);
  };

  const handlePostBatch = (e) => {
    e.preventDefault();
    setNotice(null);
    setErrorMsg(null);
    try {
      const result = postTargetedChargeBatch(currentRole, draftPayload);
      if (result.idempotentReplay) {
        setNotice(`Batch ${result.batch.id} was already posted (idempotent replay prevented duplicate charges).`);
      } else {
        setNotice(
          `Posted ${result.batch.id}: ${result.batch.chargeName} (${formatPHP(result.batch.amountPerStudent)}) to ${result.batch.recipientCount} student(s) — Total ${formatPHP(result.batch.totalBatchAmount)}.`
        );
      }
      setSelectedStudentNumbers([]);
      setRemarks('');
      setDraftIdempotencyKey(`tc-${Date.now()}`);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleConfirmReversal = (entryId) => {
    setNotice(null);
    setErrorMsg(null);
    try {
      const updated = reverseTargetedChargeEntry(currentRole, entryId, reversalReason);
      setReversingEntryId(null);
      setReversalReason('');
      setNotice(`Reversed targeted charge ${updated.id} for ${updated.studentName} (history preserved).`);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="navis-workspace-shell" data-testid="accounting-targeted-charges">
      <PageHeader
        title="Targeted Student Charges"
        subtitle="Assign one-time or special charges to a specific student, selected students, section group, or program."
      />

      <div className="navis-banner-info">
        <ShieldAlert size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
        <div>
          <strong>Targeted Billing Safeguard:</strong> Empty filters select <strong>0 students</strong>. Posted charges apply strictly to the previewed, deduplicated recipients and immediately reflect only on those students&apos; statements and Cashier balances.
        </div>
      </div>

      {notice && (
        <div className="navis-banner-success" role="status">
          <CheckCircle2 size={16} />
          <span>{notice}</span>
        </div>
      )}

      {errorMsg && (
        <div className="navis-banner-error" role="alert">
          <AlertCircle size={16} />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="navis-split-layout">
        {/* LEFT COLUMN: Charge Details & Target Selection */}
        <form onSubmit={handlePostBatch} className="navis-card">
          <div className="navis-card-header">
            <h2 className="navis-card-title">
              <Tag size={15} />
              <span>1. Charge &amp; Target Criteria</span>
            </h2>
          </div>

          <div className="navis-field">
            <label htmlFor="tc-charge-type">Charge Type (from Charge Catalog) *</label>
            <select
              id="tc-charge-type"
              className="navis-select"
              value={chargeItemId}
              onChange={(e) => handleChargeSelect(e.target.value)}
            >
              {catalog.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.name} ({c.category})
                </option>
              ))}
            </select>
          </div>

          <div className="navis-grid-2">
            <div className="navis-field">
              <label htmlFor="tc-amount">Amount per Student (₱) *</label>
              <input
                id="tc-amount"
                type="number"
                min="0.01"
                step="0.01"
                className="navis-input"
                value={amountPerStudent}
                onChange={(e) => setAmountPerStudent(e.target.value)}
                required
              />
            </div>
            <div className="navis-field">
              <label htmlFor="tc-due-date">Due Date</label>
              <input
                id="tc-due-date"
                type="date"
                className="navis-input"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div className="navis-field">
            <label htmlFor="tc-term">Academic Term *</label>
            <select
              id="tc-term"
              className="navis-select"
              value={termLabel}
              onChange={(e) => setTermLabel(e.target.value)}
            >
              <option value="AY 2024–2025 • 2nd Semester">AY 2024–2025 • 2nd Semester</option>
              <option value="AY 2025–2026 • 1st Semester">AY 2025–2026 • 1st Semester</option>
            </select>
          </div>

          <div className="navis-field">
            <label htmlFor="tc-remarks">Billing Remarks / Reference</label>
            <input
              id="tc-remarks"
              type="text"
              className="navis-input"
              placeholder="e.g. Lost ID card replacement / STCW pool kit"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </div>

          <div className="navis-field">
            <label>Recipient Targeting Mode *</label>
            <div className="navis-pill-tabs">
              {TARGET_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`navis-pill-tab ${mode === m.id ? 'active' : ''}`}
                  onClick={() => handleModeChange(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Filters */}
          <div className="navis-grid-2">
            <div className="navis-field">
              <label htmlFor="tc-campus">Campus Filter</label>
              <select
                id="tc-campus"
                className="navis-select"
                value={campusId}
                onChange={(e) => setCampusId(e.target.value)}
              >
                <option value="ALL">All Campuses</option>
                {CAMPUSES.map((c) => (
                  <option key={c.id} value={c.id}>{c.code}</option>
                ))}
              </select>
            </div>
            <div className="navis-field">
              <label htmlFor="tc-year">Year Level Filter</label>
              <select
                id="tc-year"
                className="navis-select"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
              >
                <option value="ALL">All Year Levels</option>
                {uniqueYears.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>

          {mode === 'section_group' && (
            <div className="navis-field">
              <label htmlFor="tc-section">Target Section / Group *</label>
              <select
                id="tc-section"
                className="navis-select"
                value={sectionFilter}
                onChange={(e) => setSectionFilter(e.target.value)}
              >
                <option value="">-- Select explicit section (none selected) --</option>
                {uniqueSections.map((sec) => (
                  <option key={sec} value={sec}>{sec}</option>
                ))}
              </select>
            </div>
          )}

          {mode === 'program' && (
            <div className="navis-field">
              <label htmlFor="tc-program">Target Program *</label>
              <select
                id="tc-program"
                className="navis-select"
                value={programFilter}
                onChange={(e) => setProgramFilter(e.target.value)}
              >
                <option value="">-- Select explicit program (none selected) --</option>
                {uniquePrograms.map((prog) => (
                  <option key={prog} value={prog}>{prog}</option>
                ))}
              </select>
            </div>
          )}

          {(mode === 'individual' || mode === 'multi_select') && (
            <div className="navis-field">
              <label htmlFor="tc-student-search">
                Search &amp; Pick Student(s) by ID or Name ({selectedStudentNumbers.length} selected)
              </label>
              <div style={{ position: 'relative', marginBottom: '6px' }}>
                <Search size={14} style={{ position: 'absolute', left: '10px', top: '11px', color: '#64748b' }} />
                <input
                  id="tc-student-search"
                  type="text"
                  className="navis-input"
                  style={{ paddingLeft: '32px' }}
                  placeholder="Type student ID or name..."
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                />
              </div>

              <div className="navis-student-pick-list">
                {searchableStudents.map((st) => {
                  const checked = selectedStudentNumbers.includes(st.studentNumber);
                  return (
                    <label
                      key={st.studentNumber}
                      className={`navis-student-pick-item ${checked ? 'selected' : ''}`}
                    >
                      <input
                        type={mode === 'individual' ? 'radio' : 'checkbox'}
                        name="targeted-student-pick"
                        checked={checked}
                        onChange={() => handleToggleStudentPick(st.studentNumber)}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, color: '#042a4e' }}>{st.fullName}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748b' }}>
                          {st.studentNumber} • {st.programCode} • {st.sectionName}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <button
            type="submit"
            className="ui-btn ui-btn--primary"
            disabled={!canOperate || !preview.valid}
          >
            <Send size={14} />
            <span>
              Post Targeted Charge ({preview.recipientCount} Student{preview.recipientCount === 1 ? '' : 's'})
            </span>
          </button>
        </form>

        {/* RIGHT COLUMN: Exact Preview + Posted Audit Ledger */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>
          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <Filter size={15} />
                <span>2. Resolved Recipient &amp; Total Preview</span>
              </h2>
              <StatusBadge
                status={preview.valid ? 'cleared' : 'pending'}
                label={preview.valid ? 'Ready to Post' : 'Selection Incomplete'}
              />
            </div>

            <div className="navis-grid-3">
              <div className="navis-kpi-box">
                <span className="navis-kpi-label">Deduplicated Recipients</span>
                <span className="navis-kpi-value">{preview.recipientCount}</span>
              </div>
              <div className="navis-kpi-box">
                <span className="navis-kpi-label">Amount / Student</span>
                <span className="navis-kpi-value">{formatPHP(preview.amountPerStudent)}</span>
              </div>
              <div className="navis-kpi-box">
                <span className="navis-kpi-label">Total Batch Amount</span>
                <span className="navis-kpi-value">{formatPHP(preview.totalBatchAmount)}</span>
              </div>
            </div>

            {preview.errors.length > 0 && (
              <div className="navis-banner-warning">
                <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
                <span>{preview.errors[0]}</span>
              </div>
            )}

            <div className="navis-table-wrap">
              <table className="navis-table">
                <thead>
                  <tr>
                    <th>Student ID</th>
                    <th>Student Name</th>
                    <th>Program</th>
                    <th>Section</th>
                    <th className="navis-num">Charge</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.recipients.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', color: '#64748b', padding: '16px' }}>
                        No recipients selected. Choose a specific student, section group, or program.
                      </td>
                    </tr>
                  ) : (
                    preview.recipients.map((st) => (
                      <tr key={st.studentNumber}>
                        <td><strong>{st.studentNumber}</strong></td>
                        <td>{st.fullName}</td>
                        <td>{st.programCode}</td>
                        <td>{st.sectionName}</td>
                        <td className="navis-num"><strong>{formatPHP(preview.amountPerStudent)}</strong></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Posted Targeted Charges Ledger */}
          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <Users size={15} />
                <span>Posted Targeted Charges Ledger</span>
              </h2>
              <span className="navis-card-meta">
                {batches.length} batch(es) • {entries.length} student charge(s)
              </span>
            </div>

            <div className="navis-table-wrap">
              <table className="navis-table">
                <thead>
                  <tr>
                    <th>Batch</th>
                    <th>Student</th>
                    <th>Charge</th>
                    <th className="navis-num">Amount</th>
                    <th>Status</th>
                    <th>Adjustment</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: '#64748b', padding: '16px' }}>
                        No targeted charges posted yet in this session.
                      </td>
                    </tr>
                  ) : (
                    entries.map((entry) => (
                      <tr key={entry.id}>
                        <td><strong>{entry.batchId}</strong></td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{entry.studentName}</div>
                          <div style={{ fontSize: '11.5px', color: '#64748b' }}>{entry.studentNumber}</div>
                        </td>
                        <td>
                          <div>{entry.chargeName}</div>
                          <div style={{ fontSize: '11.5px', color: '#64748b' }}>{entry.remarks}</div>
                        </td>
                        <td className="navis-num"><strong>{formatPHP(entry.amount)}</strong></td>
                        <td>
                          <StatusBadge
                            status={entry.status === 'posted' ? 'cleared' : 'hold'}
                            label={entry.status === 'posted' ? 'Posted' : 'Reversed'}
                          />
                        </td>
                        <td>
                          {entry.status === 'posted' && canOperate ? (
                            reversingEntryId === entry.id ? (
                              <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                                <input
                                  type="text"
                                  className="navis-input"
                                  style={{ height: '30px', width: '140px' }}
                                  placeholder="Reversal reason..."
                                  value={reversalReason}
                                  onChange={(e) => setReversalReason(e.target.value)}
                                />
                                <button
                                  type="button"
                                  className="ui-btn ui-btn--destructive ui-btn--sm"
                                  onClick={() => handleConfirmReversal(entry.id)}
                                >
                                  Confirm
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                className="ui-btn ui-btn--outline ui-btn--sm"
                                onClick={() => {
                                  setReversingEntryId(entry.id);
                                  setReversalReason('');
                                }}
                              >
                                <RotateCcw size={12} />
                                <span>Reverse</span>
                              </button>
                            )
                          ) : (
                            <span style={{ fontSize: '11.5px', color: '#64748b' }}>
                              {entry.reversalReason || '—'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
