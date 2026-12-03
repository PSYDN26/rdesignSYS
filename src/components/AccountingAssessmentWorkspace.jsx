import React, { useState, useEffect, useMemo } from 'react';
import {
  Calculator,
  FileCheck2,
  Lock,
  Receipt,
  Search,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Tag,
} from 'lucide-react';
import { PageHeader } from './ui/UIPrimitives';
import StatusBadge from './ui/StatusBadge';
import {
  getAccountingAssessmentRoster,
  getDynamicOtherCharges,
  computeDynamicAssessmentBreakdown,
  issueAccountingFinancialAssessment,
  getIssuedAssessmentSnapshots,
  subscribeChargeCatalog,
  subscribeTargetedCharges,
} from '../services/cr001DomainService';
import { getTuitionRates, subscribeTuitionRates, subscribeAssessments } from '../data/examMockData';
import { hasRolePermission } from '../navigation/NavigationRegistry';
import './CR001CR002Workspaces.css';

function formatPHP(amount) {
  return `₱${Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * CR-002: Dedicated Accounting Officer Financial Assessment Workspace
 *
 * Strictly financial-only:
 * - Reads Registrar-confirmed subject load summary (read-only; zero academic mutation controls)
 * - Computes tuition + dynamic other charges + assigned targeted charges
 * - Issues immutable financial assessment snapshots
 */
export default function AccountingAssessmentWorkspace({
  currentRole = 'accounting_officer',
  onNavigateToCashier,
  onNavigateToTargetedCharges,
}) {
  const canOperate = hasRolePermission(currentRole, 'operate:accounting_assessment');

  const [refreshTick, setRefreshTick] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudentNo, setSelectedStudentNo] = useState('SCMBT-2024-0891');
  const [paymentPlan, setPaymentPlan] = useState('Installment');
  const [notice, setNotice] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    const bump = () => setRefreshTick((t) => t + 1);
    const u1 = subscribeTuitionRates(bump);
    const u2 = subscribeAssessments(bump);
    const u3 = subscribeChargeCatalog(bump);
    const u4 = subscribeTargetedCharges(bump);
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, []);

  const roster = useMemo(() => {
    void refreshTick;
    return getAccountingAssessmentRoster();
  }, [refreshTick]);

  const filteredRoster = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return roster;
    return roster.filter((r) =>
      `${r.studentNumber} ${r.fullName} ${r.programCode} ${r.sectionName}`.toLowerCase().includes(q)
    );
  }, [roster, searchQuery]);

  const selectedStudent = useMemo(() => {
    return roster.find((r) => r.studentNumber === selectedStudentNo) || roster[0] || null;
  }, [roster, selectedStudentNo]);

  const activeRate = useMemo(() => {
    void refreshTick;
    if (!selectedStudent) return null;
    const rates = getTuitionRates();
    return rates.find((r) => r.id === selectedStudent.rateScheduleId) || rates[0] || null;
  }, [selectedStudent, refreshTick]);

  const liveBreakdown = useMemo(() => {
    void refreshTick;
    if (!selectedStudent || !activeRate) return null;
    const otherRows = getDynamicOtherCharges(activeRate.id);
    return computeDynamicAssessmentBreakdown({
      tuitionPerUnit: activeRate.tuitionPerUnit,
      labFeePerUnit: activeRate.labFeePerUnit,
      lecUnits: selectedStudent.totalLecUnits,
      labUnits: selectedStudent.totalLabUnits,
      otherChargeRows: otherRows,
      installmentCharge: activeRate.installmentCharge,
      paymentPlan,
      targetedCharges: selectedStudent.targetedCharges,
      downpaymentMinimumPercent: activeRate.downpaymentMinimumPercent ?? 30,
      prelimPercent: activeRate.prelimPercent ?? 25,
      midtermPercent: activeRate.midtermPercent ?? 25,
      finalPercent: activeRate.finalPercent ?? 20,
    });
  }, [selectedStudent, activeRate, paymentPlan, refreshTick]);

  const studentSnapshots = useMemo(() => {
    void refreshTick;
    if (!selectedStudent) return [];
    return getIssuedAssessmentSnapshots(selectedStudent.studentNumber);
  }, [selectedStudent, refreshTick]);

  const handleIssueAssessment = () => {
    if (!selectedStudent) return;
    setErrorMsg(null);
    setNotice(null);
    try {
      const result = issueAccountingFinancialAssessment(currentRole, {
        studentNumber: selectedStudent.studentNumber,
        paymentPlan,
        issuedBy: 'Accounting Officer',
      });
      setNotice(
        `Financial assessment ${result.assessment.assessmentNumber} issued for ${selectedStudent.fullName} (${formatPHP(result.snapshot.grossTotal)}). Snapshot locked.`
      );
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="navis-workspace-shell" data-testid="accounting-assessment-workspace">
      <PageHeader
        title="Financial Assessment & Billing"
        subtitle="Prepare, review, and issue student tuition assessments from Registrar-confirmed subject loads."
        actions={
          <div className="navis-inline-actions">
            {onNavigateToTargetedCharges && canOperate && (
              <button
                type="button"
                className="ui-btn ui-btn--outline ui-btn--sm"
                onClick={onNavigateToTargetedCharges}
              >
                <Tag size={14} />
                <span>Targeted Charges</span>
              </button>
            )}
            {onNavigateToCashier && (
              <button
                type="button"
                className="ui-btn ui-btn--secondary ui-btn--sm"
                onClick={onNavigateToCashier}
              >
                <Receipt size={14} />
                <span>Cashier POS</span>
              </button>
            )}
          </div>
        }
      />

      <div className="navis-banner-info">
        <Lock size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
        <div>
          <strong>Financial-Only Accounting Scope (CR-002):</strong> Academic subject recommendations, section assignments, and enrollment confirmation remain exclusively under Evaluator and Registrar authority. This screen computes and issues financial assessments from read-only confirmed subject loads, active dynamic charges, and assigned targeted charges.
        </div>
      </div>

      {!canOperate && (
        <div className="navis-banner-warning">
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
          <span>Read-only verification mode. Only authorized Accounting Officers can issue or revise financial assessments.</span>
        </div>
      )}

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
        {/* LEFT COLUMN: Student Financial Queue */}
        <section className="navis-card">
          <div className="navis-card-header">
            <h2 className="navis-card-title">
              <ShieldCheck size={15} />
              <span>Student Accounts</span>
            </h2>
            <span className="navis-card-meta">{filteredRoster.length} student(s)</span>
          </div>

          <div className="navis-field">
            <label htmlFor="acct-student-search">Search Student ID, Name, or Section</label>
            <div style={{ position: 'relative' }}>
              <Search
                size={14}
                style={{ position: 'absolute', left: '10px', top: '11px', color: '#64748b' }}
              />
              <input
                id="acct-student-search"
                type="text"
                className="navis-input"
                style={{ paddingLeft: '32px' }}
                placeholder="Search e.g. SCMBT-2024-0891 or Juan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '480px', overflowY: 'auto' }}>
            {filteredRoster.map((st) => {
              const isSelected = selectedStudent?.studentNumber === st.studentNumber;
              return (
                <button
                  key={st.studentNumber}
                  type="button"
                  className={`navis-roster-item ${isSelected ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedStudentNo(st.studentNumber);
                    setNotice(null);
                    setErrorMsg(null);
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <strong style={{ fontSize: '13px', color: '#042a4e' }}>{st.fullName}</strong>
                    <StatusBadge
                      status={st.latestAssessment ? 'cleared' : 'pending'}
                      label={st.latestAssessment ? 'Assessed' : 'Ready'}
                    />
                  </div>
                  <div style={{ fontSize: '12px', color: '#475569' }}>
                    {st.studentNumber} • {st.programCode} • Sec {st.sectionName}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: '#64748b' }}>
                    <span>{st.totalUnits} confirmed units</span>
                    {st.targetedChargesTotal > 0 && (
                      <strong style={{ color: '#b45309' }}>+{formatPHP(st.targetedChargesTotal)} targeted</strong>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* RIGHT COLUMN: Financial Assessment Workbench */}
        {selectedStudent && liveBreakdown && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>
            {/* KPI Summary Strip */}
            <div className="navis-kpi-strip">
              <div className="navis-kpi-box">
                <span className="navis-kpi-label">Confirmed Load</span>
                <span className="navis-kpi-value">{selectedStudent.totalUnits} units</span>
              </div>
              <div className="navis-kpi-box">
                <span className="navis-kpi-label">Other Charges</span>
                <span className="navis-kpi-value">{formatPHP(liveBreakdown.otherChargesTotal)}</span>
              </div>
              <div className="navis-kpi-box">
                <span className="navis-kpi-label">Targeted Charges</span>
                <span className="navis-kpi-value">{formatPHP(liveBreakdown.targetedChargesTotal)}</span>
              </div>
              <div className="navis-kpi-box">
                <span className="navis-kpi-label">Computed Gross Total</span>
                <span className="navis-kpi-value">{formatPHP(liveBreakdown.grossTotal)}</span>
              </div>
            </div>

            {/* Read-Only Confirmed Subject Summary (No academic edit controls!) */}
            <section className="navis-card">
              <div className="navis-card-header">
                <h2 className="navis-card-title">
                  <FileCheck2 size={15} />
                  <span>Confirmed Subject Load Summary — {selectedStudent.fullName}</span>
                </h2>
                <StatusBadge status="info" label="Read-Only • Registrar-Controlled" />
              </div>

              <div className="navis-table-wrap">
                <table className="navis-table">
                  <thead>
                    <tr>
                      <th>Subject Code</th>
                      <th>Course Title</th>
                      <th>Section</th>
                      <th className="navis-num">Lec</th>
                      <th className="navis-num">Lab</th>
                      <th className="navis-num">Total Units</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedStudent.confirmedSubjects.map((subj) => (
                      <tr key={subj.code}>
                        <td><strong>{subj.code}</strong></td>
                        <td>{subj.title}</td>
                        <td>{subj.sectionCode}</td>
                        <td className="navis-num">{subj.lecUnits ?? subj.units ?? 3}</td>
                        <td className="navis-num">{subj.labUnits ?? 0}</td>
                        <td className="navis-num"><strong>{subj.units ?? ((subj.lecUnits || 0) + (subj.labUnits || 0))}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Financial Assessment Calculation & Issuance */}
            <section className="navis-card">
              <div className="navis-card-header">
                <h2 className="navis-card-title">
                  <Calculator size={15} />
                  <span>Tuition, Dynamic Other Charges &amp; Targeted Charges</span>
                </h2>
                <div className="navis-pill-tabs" role="group" aria-label="Payment Plan">
                  {['Installment', 'Full Cash'].map((plan) => (
                    <button
                      key={plan}
                      type="button"
                      className={`navis-pill-tab ${paymentPlan === plan ? 'active' : ''}`}
                      onClick={() => setPaymentPlan(plan)}
                    >
                      {plan}
                    </button>
                  ))}
                </div>
              </div>

              <div className="navis-table-wrap">
                <table className="navis-table">
                  <thead>
                    <tr>
                      <th>Charge Component</th>
                      <th>Category / Basis</th>
                      <th className="navis-num">Amount (PHP)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <strong>Tuition Fee</strong> ({liveBreakdown.totalUnits} units × {formatPHP(activeRate.tuitionPerUnit)})
                      </td>
                      <td>Per Unit</td>
                      <td className="navis-num">{formatPHP(liveBreakdown.tuitionTotal)}</td>
                    </tr>
                    <tr>
                      <td>
                        <strong>Laboratory Unit Fee</strong> ({selectedStudent.totalLabUnits} lab units × {formatPHP(activeRate.labFeePerUnit)})
                      </td>
                      <td>Per Lab Unit</td>
                      <td className="navis-num">{formatPHP(liveBreakdown.labUnitsTotal)}</td>
                    </tr>
                    {liveBreakdown.otherChargesSnapshot.map((item) => (
                      <tr key={item.chargeItemId}>
                        <td>{item.name} ({item.code})</td>
                        <td>{item.category} • {item.basis === 'per_unit' ? `${item.quantity} units` : 'Flat'}</td>
                        <td className="navis-num">{formatPHP(item.amount)}</td>
                      </tr>
                    ))}
                    {liveBreakdown.targetedChargesSnapshot.map((tc) => (
                      <tr key={tc.id} style={{ background: '#fffbeb' }}>
                        <td>
                          <strong>[Targeted] {tc.chargeName}</strong> — {tc.remarks}
                        </td>
                        <td>Batch {tc.batchId} • Due {tc.dueDate}</td>
                        <td className="navis-num"><strong>{formatPHP(tc.amount)}</strong></td>
                      </tr>
                    ))}
                    {paymentPlan === 'Installment' && (
                      <tr>
                        <td><strong>Course Installment Charge</strong></td>
                        <td>{selectedStudent.programCode} Installment Plan</td>
                        <td className="navis-num">{formatPHP(liveBreakdown.installmentFee)}</td>
                      </tr>
                    )}
                    <tr style={{ background: '#f8fafc' }}>
                      <td colSpan={2}><strong>Net Assessment Due</strong></td>
                      <td className="navis-num"><strong style={{ fontSize: '15px', color: '#042a4e' }}>{formatPHP(liveBreakdown.grossTotal)}</strong></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {paymentPlan === 'Installment' && (
                <div className="navis-grid-4">
                  <div className="navis-kpi-box">
                    <span className="navis-kpi-label">Downpayment ({activeRate.downpaymentMinimumPercent ?? 30}%)</span>
                    <span className="navis-kpi-value" style={{ fontSize: '15px' }}>{formatPHP(liveBreakdown.downpayment)}</span>
                  </div>
                  <div className="navis-kpi-box">
                    <span className="navis-kpi-label">Prelim ({activeRate.prelimPercent ?? 25}%)</span>
                    <span className="navis-kpi-value" style={{ fontSize: '15px' }}>{formatPHP(liveBreakdown.prelim)}</span>
                  </div>
                  <div className="navis-kpi-box">
                    <span className="navis-kpi-label">Midterm ({activeRate.midtermPercent ?? 25}%)</span>
                    <span className="navis-kpi-value" style={{ fontSize: '15px' }}>{formatPHP(liveBreakdown.midterm)}</span>
                  </div>
                  <div className="navis-kpi-box">
                    <span className="navis-kpi-label">Final ({activeRate.finalPercent ?? 20}%)</span>
                    <span className="navis-kpi-value" style={{ fontSize: '15px' }}>{formatPHP(liveBreakdown.final)}</span>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <span style={{ fontSize: '12px', color: '#475569' }}>
                  Issuing freezes the current charge breakdown as an immutable financial snapshot.
                </span>
                {canOperate && (
                  <button
                    type="button"
                    className="ui-btn ui-btn--primary"
                    onClick={handleIssueAssessment}
                  >
                    <CheckCircle2 size={15} />
                    <span>Issue Financial Assessment Snapshot</span>
                  </button>
                )}
              </div>
            </section>

            {/* Issued Assessment Snapshots History */}
            {studentSnapshots.length > 0 && (
              <section className="navis-card">
                <div className="navis-card-header">
                  <h2 className="navis-card-title">Issued Financial Snapshots ({studentSnapshots.length})</h2>
                  <span className="navis-card-meta">Preserved across future rate edits</span>
                </div>
                <div className="navis-table-wrap">
                  <table className="navis-table">
                    <thead>
                      <tr>
                        <th>Snapshot ID</th>
                        <th>Plan</th>
                        <th className="navis-num">Other Charges</th>
                        <th className="navis-num">Targeted</th>
                        <th className="navis-num">Frozen Gross Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {studentSnapshots.map((snap) => (
                        <tr key={snap.id}>
                          <td><strong>{snap.id}</strong></td>
                          <td>{snap.paymentPlan}</td>
                          <td className="navis-num">{formatPHP(snap.otherChargesTotal)}</td>
                          <td className="navis-num">{formatPHP(snap.targetedChargesTotal)}</td>
                          <td className="navis-num"><strong>{formatPHP(snap.grossTotal)}</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
