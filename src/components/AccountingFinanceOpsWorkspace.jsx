import React, { useState, useEffect, useMemo } from 'react';
import {
  FileSpreadsheet,
  Wallet,
  FileBadge,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Printer,
  Send,
  Tag,
  Sliders,
  Plus,
} from 'lucide-react';
import crestEmblem from '../assets/SCMBT_Crest.png';
import { PageHeader } from './ui/UIPrimitives';
import StatusBadge from './ui/StatusBadge';
import { STUDENTS_DIRECTORY } from '../services/cr001DomainService';
import {
  getStudentStatementSummary,
  getAllPromissoryNotes,
  updatePromissoryNoteStatus,
  getExamPermitPolicy,
  updateExamPermitPolicy,
  getExamPermits,
  issueExamPermit,
  getReceiptsWithReleaseStatus,
  updateReceiptReleaseStatus,
  getFinancialCorrections,
  submitFinancialCorrection,
  decideFinancialCorrection,
  subscribeClientWorkflowStore,
} from '../services/clientWorkflowStore';
import './CR001CR002Workspaces.css';

function formatPHP(val) {
  return `₱${Number(val || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function AccountingFinanceOpsWorkspace({
  currentRole = 'accounting_officer',
  onNavigateToTargetedCharges,
  onNavigateToTuition,
}) {
  const [tick, setTick] = useState(0);
  const [activeTab, setActiveTab] = useState('statements'); // 'statements' | 'promissory' | 'permits' | 'corrections'
  const [selectedStudentNo, setSelectedStudentNo] = useState('SCMBT-2024-0891');
  const [notice, setNotice] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  // Permit issuance inline form
  const [permitStudentNo, setPermitStudentNo] = useState('SCMBT-2024-0930');
  const [permitPeriod, setPermitPeriod] = useState('MIDTERM');
  const [permitType, setPermitType] = useState('Normal Payment');

  // Financial correction full-container form
  const [corrForm, setCorrForm] = useState({
    targetType: 'Official Receipt',
    targetReference: 'OR-2024-014128',
    studentNumber: 'SCMBT-2024-0891',
    correctionKind: 'Reversal',
    amountDelta: -1000,
    reason: '',
  });

  useEffect(() => {
    return subscribeClientWorkflowStore(() => setTick((t) => t + 1));
  }, []);

  const soa = useMemo(() => {
    void tick;
    return getStudentStatementSummary(selectedStudentNo);
  }, [selectedStudentNo, tick]);

  const promissoryNotes = useMemo(() => {
    void tick;
    return getAllPromissoryNotes();
  }, [tick]);

  const permitPolicy = useMemo(() => {
    void tick;
    return getExamPermitPolicy();
  }, [tick]);

  const [permitPolicyDraft, setPermitPolicyDraft] = useState(() => structuredClone(getExamPermitPolicy()));

  const permits = useMemo(() => {
    void tick;
    return getExamPermits();
  }, [tick]);

  const receipts = useMemo(() => {
    void tick;
    return getReceiptsWithReleaseStatus();
  }, [tick]);

  const corrections = useMemo(() => {
    void tick;
    return getFinancialCorrections();
  }, [tick]);

  const handleSavePermitPolicy = (e) => {
    e.preventDefault();
    updateExamPermitPolicy(permitPolicyDraft);
    setNotice('Saved illustrative Exam Permit criteria (inactive pending Owner Decision D-04).');
  };

  const handleIssuePermit = (e) => {
    e.preventDefault();
    const st = STUDENTS_DIRECTORY.find((s) => s.studentNumber === permitStudentNo) || STUDENTS_DIRECTORY[0];
    const created = issueExamPermit({
      studentNumber: st.studentNumber,
      studentName: st.fullName,
      programCode: st.programCode,
      examPeriod: permitPeriod,
      permitType,
    });
    setNotice(`Issued Exam Permit ${created.id} (QR: ${created.qrToken}) for ${st.fullName}. Available immediately in Faculty QR Scanner.`);
  };

  const handleSubmitCorrection = (e) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!corrForm.reason.trim()) {
      setErrorMsg('A written audit reason is required for any financial correction request.');
      return;
    }
    const created = submitFinancialCorrection({
      ...corrForm,
      requesterRole: currentRole,
      requesterName: currentRole === 'cashier' ? 'Ms. Clarissa Dizon (Cashier)' : 'E. Cruz, CPA (Accounting)',
    });
    setCorrForm((prev) => ({ ...prev, reason: '' }));
    setNotice(`Submitted financial correction ${created.id}. Requires independent approval from a different role (Dual-Control D-06).`);
  };

  const handleDecideCorrection = (corrId, decision) => {
    setErrorMsg(null);
    setNotice(null);
    try {
      decideFinancialCorrection(corrId, {
        decision,
        approverRole: currentRole,
        approverName:
          currentRole === 'executive_vp'
            ? 'Dr. R. Soriano (EVP)'
            : currentRole === 'accounting_officer'
            ? 'E. Cruz, CPA (Accounting)'
            : 'Authorized Approver',
      });
      setNotice(`Financial correction ${corrId} marked ${decision} (dual-control verified).`);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="navis-workspace-shell" data-testid="accounting-finance-ops">
      <PageHeader
        title="Financial Operations: Statements, Promissory Notes, Permits & Corrections"
        subtitle="Statement of Dues (F45–F46), Promissory Notes (F52–F53), Exam Permits (F54–F55), Receipt Release (F51) & Dual-Control Corrections (F58)."
        actions={
          <div className="navis-inline-actions">
            {onNavigateToTuition && (
              <button type="button" className="ui-btn ui-btn--outline ui-btn--sm" onClick={onNavigateToTuition}>
                <Sliders size={13} />
                <span>Charge Catalog</span>
              </button>
            )}
            {onNavigateToTargetedCharges && (
              <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm" onClick={onNavigateToTargetedCharges}>
                <Tag size={13} />
                <span>Targeted Charges</span>
              </button>
            )}
          </div>
        }
      />

      <div className="navis-pill-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={activeTab === 'statements'} className={`navis-pill-tab ${activeTab === 'statements' ? 'active' : ''}`} onClick={() => setActiveTab('statements')}>
          <FileSpreadsheet size={14} />
          <span>Statement of Dues (SOA)</span>
        </button>
        <button type="button" role="tab" aria-selected={activeTab === 'promissory'} className={`navis-pill-tab ${activeTab === 'promissory' ? 'active' : ''}`} onClick={() => setActiveTab('promissory')}>
          <Wallet size={14} />
          <span>Promissory Notes ({promissoryNotes.length})</span>
        </button>
        <button type="button" role="tab" aria-selected={activeTab === 'permits'} className={`navis-pill-tab ${activeTab === 'permits' ? 'active' : ''}`} onClick={() => setActiveTab('permits')}>
          <FileBadge size={14} />
          <span>Exam Permit Criteria &amp; Issuance</span>
        </button>
        <button type="button" role="tab" aria-selected={activeTab === 'corrections'} className={`navis-pill-tab ${activeTab === 'corrections' ? 'active' : ''}`} onClick={() => setActiveTab('corrections')}>
          <ShieldCheck size={14} />
          <span>Receipt Release &amp; Corrections</span>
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

      {/* TAB 1: CHARGE UPDATES & BOND-PAPER STATEMENT OF DUES (F45, F46) */}
      {activeTab === 'statements' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">Select Student for Statement of Dues (SOA)</h2>
              <div className="navis-inline-actions">
                <select
                  aria-label="Select Student for SOA"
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
                <button
                  type="button"
                  className="ui-btn ui-btn--secondary ui-btn--sm"
                  onClick={() => setNotice(`Issued Statement of Dues notice to ${soa.student.fullName} (${soa.student.studentNumber}).`)}
                >
                  <Send size={13} />
                  <span>Send Due Notice</span>
                </button>
                <button type="button" className="ui-btn ui-btn--primary ui-btn--sm" onClick={() => window.print()}>
                  <Printer size={13} />
                  <span>Print SOA</span>
                </button>
              </div>
            </div>

            {/* Bond-paper SOA Preview */}
            <div
              style={{
                maxWidth: '816px',
                width: '100%',
                margin: '0 auto',
                background: '#ffffff',
                border: '1px solid #cbd5e1',
                borderRadius: '10px',
                padding: '24px',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2px solid #042a4e', paddingBottom: '12px', marginBottom: '14px', gap: '12px' }}>
                <img src={crestEmblem} alt="SCMBT Crest" style={{ width: '52px', height: '52px', objectFit: 'contain' }} />
                <div style={{ textAlign: 'center', flex: 1 }}>
                  <div style={{ fontFamily: 'Georgia, serif', fontWeight: 700, fontSize: '14px', color: '#042a4e' }}>
                    SOUTHWESTERN COLLEGE OF MARITIME, BUSINESS AND TECHNOLOGY
                  </div>
                  <div style={{ fontSize: '12px', color: '#475569' }}>Office of the Accounting Officer • Statement of Account / Dues</div>
                </div>
                <div style={{ textAlign: 'right', fontSize: '12px', fontWeight: 700, color: '#042a4e' }}>
                  <div>{soa.assessmentNumber}</div>
                  <div style={{ fontWeight: 500, color: '#475569' }}>{soa.academicTerm}</div>
                </div>
              </div>

              <div className="navis-grid-2" style={{ fontSize: '12.5px', marginBottom: '12px' }}>
                <div><strong>Student:</strong> {soa.student.fullName} ({soa.student.studentNumber})</div>
                <div><strong>Program &amp; Section:</strong> {soa.student.programCode} • {soa.student.sectionName}</div>
              </div>

              <div className="navis-table-wrap">
                <table className="navis-table">
                  <thead>
                    <tr>
                      <th>Account Line Item</th>
                      <th className="navis-num">Amount (PHP)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr><td>Tuition Fee</td><td className="navis-num">{formatPHP(soa.tuitionFee)}</td></tr>
                    <tr><td>Laboratory &amp; Simulator Fees</td><td className="navis-num">{formatPHP(soa.labFee)}</td></tr>
                    <tr><td>Dynamic Other Charges (Catalog-Backed)</td><td className="navis-num">{formatPHP(soa.otherCharges)}</td></tr>
                    <tr><td>Installment Service Charge</td><td className="navis-num">{formatPHP(soa.installmentCharge)}</td></tr>
                    {soa.targetedCharges.map((tc) => (
                      <tr key={tc.id} style={{ background: '#fffbeb' }}>
                        <td><strong>[Targeted Charge] {tc.chargeName}</strong> — {tc.remarks}</td>
                        <td className="navis-num"><strong>{formatPHP(tc.amount)}</strong></td>
                      </tr>
                    ))}
                    <tr style={{ background: '#f8fafc' }}>
                      <td><strong>Total Assessed &amp; Posted Charges</strong></td>
                      <td className="navis-num"><strong>{formatPHP(soa.totalAssessment)}</strong></td>
                    </tr>
                    <tr>
                      <td>Less: Verified Payments Posted</td>
                      <td className="navis-num">({formatPHP(soa.paidAmount)})</td>
                    </tr>
                    <tr style={{ background: '#eff6ff' }}>
                      <td><strong>Current Balance Due</strong></td>
                      <td className="navis-num"><strong style={{ color: '#042a4e', fontSize: '15px' }}>{formatPHP(soa.balanceDue)}</strong></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: PROMISSORY NOTE EVALUATION & APPROVAL (F52, F53) */}
      {activeTab === 'promissory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="navis-banner-warning">
            <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>
              <strong>Policy Confirmation Pending (D-04 — Illustrative Only):</strong> Promissory Note eligibility cap (50% illustrative), partial payment floor, and final approver role (`Accounting` vs `Executive VP`) are configurable in Policy Hub and not yet activated for production.
            </span>
          </div>

          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">Promissory Note Evaluation &amp; Approval Queue (WF-003 / F52–F53)</h2>
            </div>
            <div className="navis-table-wrap">
              <table className="navis-table">
                <thead>
                  <tr>
                    <th>PN ID</th>
                    <th>Student</th>
                    <th>Exam Period</th>
                    <th className="navis-num">Requested Deferral</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {promissoryNotes.map((pn) => (
                    <tr key={pn.id}>
                      <td><strong>{pn.id}</strong></td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{pn.studentName}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748b' }}>{pn.studentNumber} • {pn.reason}</div>
                      </td>
                      <td>{pn.examPeriod}</td>
                      <td className="navis-num"><strong>{formatPHP(pn.requestedAmount)}</strong></td>
                      <td style={{ whiteSpace: 'nowrap' }}>{pn.dueDate}</td>
                      <td>
                        <StatusBadge
                          status={pn.status === 'Approved' ? 'cleared' : pn.status === 'Rejected' ? 'hold' : 'pending'}
                          label={pn.status}
                        />
                      </td>
                      <td>
                        <div className="navis-inline-actions" style={{ flexWrap: 'nowrap' }}>
                          {pn.status === 'Pending Evaluation' && (
                            <button
                              type="button"
                              className="ui-btn ui-btn--secondary ui-btn--sm"
                              onClick={() => {
                                updatePromissoryNoteStatus(pn.id, 'Evaluated (Recommended)', 'E. Cruz, CPA (Accounting)', 'Verified against illustrative PN rules.');
                                setNotice(`Evaluated & recommended ${pn.id} for final approval.`);
                              }}
                            >
                              Evaluate
                            </button>
                          )}
                          {pn.status !== 'Approved' && (
                            <button
                              type="button"
                              className="ui-btn ui-btn--primary ui-btn--sm"
                              onClick={() => {
                                updatePromissoryNoteStatus(pn.id, 'Approved', currentRole === 'executive_vp' ? 'Dr. R. Soriano (EVP)' : 'Authorized Approver');
                                setNotice(`Approved Promissory Note ${pn.id}. Student is now eligible for a Provisional Exam Permit.`);
                              }}
                            >
                              Approve
                            </button>
                          )}
                          {pn.status !== 'Rejected' && (
                            <button
                              type="button"
                              className="ui-btn ui-btn--outline ui-btn--sm"
                              onClick={() => {
                                updatePromissoryNoteStatus(pn.id, 'Rejected', 'Finance Desk', 'Requires partial settlement before exam.');
                                setNotice(`Marked Promissory Note ${pn.id} Rejected.`);
                              }}
                            >
                              Reject
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: EXAM PERMIT CRITERIA & ISSUANCE (F54, F55) */}
      {activeTab === 'permits' && (
        <div className="navis-grid-2">
          <form onSubmit={handleSavePermitPolicy} className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <Sliders size={15} />
                <span>Exam Permit Criteria Configuration (F54 — D-04 Draft)</span>
              </h2>
            </div>
            <div className="navis-banner-warning">
              <span>Illustrative cumulative payment thresholds pending client confirmation (`EXAM_PERMIT_POLICY`).</span>
            </div>
            {permitPolicyDraft.thresholds.map((th, idx) => (
              <div key={th.periodCode} className="navis-grid-2">
                <div className="navis-field">
                  <label>Exam Period</label>
                  <input type="text" className="navis-input" value={th.label} readOnly />
                </div>
                <div className="navis-field">
                  <label>Required Cumulative Paid (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="navis-input navis-num"
                    value={th.requiredPaidPercent}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setPermitPolicyDraft((prev) => ({
                        ...prev,
                        thresholds: prev.thresholds.map((item, i) =>
                          i === idx ? { ...item, requiredPaidPercent: val } : item
                        ),
                      }));
                    }}
                  />
                </div>
              </div>
            ))}
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
              <input
                type="checkbox"
                checked={permitPolicyDraft.allowPromissoryOverride}
                onChange={(e) =>
                  setPermitPolicyDraft((prev) => ({ ...prev, allowPromissoryOverride: e.target.checked }))
                }
              />
              <span>Allow Approved Promissory Note to unlock Provisional Exam Permit</span>
            </label>
            <button type="submit" className="ui-btn ui-btn--primary">
              Save Criteria Draft ({permitPolicy.thresholds.length} periods)
            </button>
          </form>

          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <FileBadge size={15} />
                <span>Issue Verifiable QR Exam Permit (F55)</span>
              </h2>
            </div>
            <form onSubmit={handleIssuePermit} style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' }}>
              <div className="navis-field">
                <label htmlFor="ep-student">Student</label>
                <select id="ep-student" className="navis-select" value={permitStudentNo} onChange={(e) => setPermitStudentNo(e.target.value)}>
                  {STUDENTS_DIRECTORY.map((s) => (
                    <option key={s.studentNumber} value={s.studentNumber}>{s.studentNumber} — {s.fullName}</option>
                  ))}
                </select>
              </div>
              <div className="navis-grid-2">
                <div className="navis-field">
                  <label htmlFor="ep-period">Period</label>
                  <select id="ep-period" className="navis-select" value={permitPeriod} onChange={(e) => setPermitPeriod(e.target.value)}>
                    <option value="PRELIM">PRELIM</option>
                    <option value="MIDTERM">MIDTERM</option>
                    <option value="FINAL">FINAL</option>
                  </select>
                </div>
                <div className="navis-field">
                  <label htmlFor="ep-type">Permit Basis</label>
                  <select id="ep-type" className="navis-select" value={permitType} onChange={(e) => setPermitType(e.target.value)}>
                    <option value="Normal Payment">Normal Payment</option>
                    <option value="Promissory Note (Provisional)">Promissory Note (Provisional)</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="ui-btn ui-btn--primary">
                <Plus size={14} />
                <span>Issue Exam Permit &amp; Generate QR Token</span>
              </button>
            </form>

            <div className="navis-table-wrap">
              <table className="navis-table">
                <thead>
                  <tr>
                    <th>Permit / QR</th>
                    <th>Student</th>
                    <th>Period</th>
                    <th>Basis</th>
                  </tr>
                </thead>
                <tbody>
                  {permits.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <strong>{p.id}</strong>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>{p.qrToken}</div>
                      </td>
                      <td>{p.studentName}</td>
                      <td>{p.examPeriod}</td>
                      <td><StatusBadge status={p.permitType.includes('Promissory') ? 'pending' : 'cleared'} label={p.permitType} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: RECEIPT RELEASE STATUS (F51) & DUAL-CONTROL FINANCIAL CORRECTIONS (F58) */}
      {activeTab === 'corrections' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">Official Receipt Release Status (F51)</h2>
            </div>
            <div className="navis-table-wrap">
              <table className="navis-table">
                <thead>
                  <tr>
                    <th>OR Number</th>
                    <th>Student</th>
                    <th className="navis-num">Amount Paid</th>
                    <th>Release Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {receipts.map((r) => (
                    <tr key={r.receiptNumber}>
                      <td><strong>{r.receiptNumber}</strong></td>
                      <td>{r.cadetName} ({r.cadetNumber})</td>
                      <td className="navis-num">{formatPHP(r.amountPaid)}</td>
                      <td>
                        <StatusBadge
                          status={r.releaseStatus === 'Released' ? 'cleared' : 'pending'}
                          label={r.releaseStatus}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="ui-btn ui-btn--secondary ui-btn--sm"
                          onClick={() => {
                            const next = r.releaseStatus === 'Released' ? 'Pending Release' : 'Released';
                            updateReceiptReleaseStatus(r.receiptNumber, next);
                            setNotice(`Official Receipt ${r.receiptNumber} marked ${next}.`);
                          }}
                        >
                          {r.releaseStatus === 'Released' ? 'Mark Pending' : 'Confirm Released'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="navis-grid-2">
            <form onSubmit={handleSubmitCorrection} className="navis-card">
              <div className="navis-card-header">
                <h2 className="navis-card-title">Request Financial Correction (F58 — Dual Control D-06)</h2>
              </div>
              <div className="navis-grid-2">
                <div className="navis-field">
                  <label htmlFor="fc-type">Target Record Type</label>
                  <select id="fc-type" className="navis-select" value={corrForm.targetType} onChange={(e) => setCorrForm({ ...corrForm, targetType: e.target.value })}>
                    <option value="Official Receipt">Official Receipt</option>
                    <option value="Financial Transaction">Financial Transaction</option>
                    <option value="Targeted Charge">Targeted Charge</option>
                  </select>
                </div>
                <div className="navis-field">
                  <label htmlFor="fc-ref">Reference Number *</label>
                  <input id="fc-ref" type="text" className="navis-input" value={corrForm.targetReference} onChange={(e) => setCorrForm({ ...corrForm, targetReference: e.target.value })} required />
                </div>
              </div>
              <div className="navis-grid-2">
                <div className="navis-field">
                  <label htmlFor="fc-kind">Correction Kind</label>
                  <select id="fc-kind" className="navis-select" value={corrForm.correctionKind} onChange={(e) => setCorrForm({ ...corrForm, correctionKind: e.target.value })}>
                    <option value="Void">Void</option>
                    <option value="Reversal">Reversal</option>
                    <option value="Adjustment">Adjustment</option>
                  </select>
                </div>
                <div className="navis-field">
                  <label htmlFor="fc-delta">Amount Delta (₱)</label>
                  <input id="fc-delta" type="number" step="0.01" className="navis-input navis-num" value={corrForm.amountDelta} onChange={(e) => setCorrForm({ ...corrForm, amountDelta: e.target.value })} required />
                </div>
              </div>
              <div className="navis-field">
                <label htmlFor="fc-reason">Mandatory Audit Justification *</label>
                <input id="fc-reason" type="text" className="navis-input" placeholder="Explain root cause and supporting document..." value={corrForm.reason} onChange={(e) => setCorrForm({ ...corrForm, reason: e.target.value })} required />
              </div>
              <button type="submit" className="ui-btn ui-btn--primary">Submit Correction Request</button>
            </form>

            <section className="navis-card">
              <div className="navis-card-header">
                <h2 className="navis-card-title">Independent Approval Queue ({corrections.length})</h2>
                <span className="navis-card-meta">Requester ≠ Approver enforced</span>
              </div>
              <div className="navis-table-wrap">
                <table className="navis-table">
                  <thead>
                    <tr>
                      <th>ID / Ref</th>
                      <th>Requested By</th>
                      <th className="navis-num">Delta</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {corrections.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <strong>{c.id}</strong>
                          <div style={{ fontSize: '11.5px', color: '#64748b' }}>{c.targetReference} • {c.correctionKind}</div>
                        </td>
                        <td style={{ fontSize: '12px' }}>{c.requesterName}</td>
                        <td className="navis-num"><strong>{formatPHP(c.amountDelta)}</strong></td>
                        <td>
                          <StatusBadge
                            status={c.status === 'Approved' ? 'cleared' : c.status === 'Rejected' ? 'hold' : 'pending'}
                            label={c.status}
                          />
                        </td>
                        <td>
                          {c.status === 'Pending Independent Approval' && (
                            <div className="navis-inline-actions" style={{ flexWrap: 'nowrap' }}>
                              <button type="button" className="ui-btn ui-btn--primary ui-btn--sm" onClick={() => handleDecideCorrection(c.id, 'Approved')}>
                                Approve
                              </button>
                              <button type="button" className="ui-btn ui-btn--outline ui-btn--sm" onClick={() => handleDecideCorrection(c.id, 'Rejected')}>
                                Reject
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
          </div>
        </div>
      )}
    </div>
  );
}
