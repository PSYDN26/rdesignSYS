import React, { useState, useEffect, useMemo } from 'react';
import {
  getAssessments,
  subscribeAssessments,
  getOfficialReceipts,
  subscribeOfficialReceipts,
  postPaymentAndIssueReceipt
} from '../data/examMockData';
import {
  getTargetedChargesForStudent,
  subscribeTargetedCharges,
} from '../services/cr001DomainService';
import crestEmblem from '../assets/SCMBT_Crest.png';
import {
  Search,
  Printer,
  CheckCircle2,
  QrCode,
  Receipt,
  ShieldCheck,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import './CashierRegisterPOS.css';

const PRINT_DATE_FIXED = 'November 26, 2024';

export default function CashierRegisterPOS({ onNavigateToCOE }) {
  const [assessmentsList, setAssessmentsList] = useState(getAssessments());
  const [receiptsList, setReceiptsList] = useState(getOfficialReceipts());
  const [targetedTick, setTargetedTick] = useState(0);
  const [searchQuery, setSearchQuery] = useState('SCMBT-2024-0891');
  const [selectedAsmId, setSelectedAsmId] = useState(assessmentsList[0]?.id || '');

  // Payment Form State
  const [paymentAmount, setPaymentAmount] = useState(10000.0);
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [paymentPurpose, setPaymentPurpose] = useState('Downpayment (AY 2024–2025 2nd Semester)');

  // Generated Receipt Modal / View
  const [activeReceipt, setActiveReceipt] = useState(receiptsList[0] || null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptViewType, setReceiptViewType] = useState('physical'); // 'physical' | 'digital'
  const [toastMessage, setToastMessage] = useState(null);

  // Sync data stores
  useEffect(() => {
    const unsubAsm = subscribeAssessments((updated) => setAssessmentsList(updated));
    const unsubRcpt = subscribeOfficialReceipts((updated) => setReceiptsList(updated));
    const unsubTargeted = subscribeTargetedCharges(() => setTargetedTick((t) => t + 1));
    return () => {
      unsubAsm();
      unsubRcpt();
      unsubTargeted();
    };
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Filter assessments by search
  const filteredAssessments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return assessmentsList;
    return assessmentsList.filter(
      (a) =>
        (a.cadetNumber || '').toLowerCase().includes(q) ||
        (a.cadetName || '').toLowerCase().includes(q) ||
        (a.assessmentNumber || '').toLowerCase().includes(q) ||
        (a.id || '').toLowerCase().includes(q)
    );
  }, [assessmentsList, searchQuery]);

  // Selected Assessment
  const activeAssessment = useMemo(() => {
    return (
      assessmentsList.find((a) => a.id === selectedAsmId) ||
      filteredAssessments[0] ||
      assessmentsList[0] ||
      {}
    );
  }, [assessmentsList, selectedAsmId, filteredAssessments]);

  const activeTargetedCharges = useMemo(() => {
    void targetedTick;
    if (!activeAssessment?.cadetNumber) return [];
    return getTargetedChargesForStudent(activeAssessment.cadetNumber);
  }, [activeAssessment, targetedTick]);

  const activeTargetedTotal = activeTargetedCharges.reduce((s, t) => s + Number(t.amount || 0), 0);
  const effectiveTotalDue = Number(activeAssessment.totalAssessment || 0) + activeTargetedTotal;
  const effectiveBalance = Math.max(0, effectiveTotalDue - Number(activeAssessment.paidAmount || 0));

  // Handle Post Payment
  const handlePostPayment = (e) => {
    e.preventDefault();
    const amount = Number(paymentAmount);
    if (amount <= 0) {
      alert('Payment amount must be greater than zero.');
      return;
    }

    const result = postPaymentAndIssueReceipt({
      cadetNumber: activeAssessment.cadetNumber,
      cadetName: activeAssessment.cadetName,
      program: activeAssessment.program,
      assessmentId: activeAssessment.id,
      assessmentNumber: activeAssessment.assessmentNumber,
      amountPaid: amount,
      paymentMode,
      paymentPurpose,
      cashierId: 'usr-cashier-01',
    });

    setActiveReceipt(result.receipt);
    setShowReceiptModal(true);
    setReceiptViewType('physical');
    showToast(`Payment recorded. Issued Official Receipt: ${result.receipt.receiptNumber}.`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="cashier-pos-workspace">
      {/* Top Header Card */}
      <div className="pos-header-card">
        <div className="pos-header-left">
          <h1>Cashier Register POS</h1>
          <p>Station 01 • Active Series: <strong>OR-2024-</strong> — Post payments and issue official receipts.</p>
        </div>

        {onNavigateToCOE && (
          <button
            type="button"
            className="btn-header-coe-link"
            onClick={onNavigateToCOE}
          >
            <span>Confirmation &amp; COE</span>
            <ChevronRight size={15} />
          </button>
        )}
      </div>

      {toastMessage && (
        <div className="pos-toast-banner">
          <span>✓ {toastMessage}</span>
        </div>
      )}

      {/* Main 2-Column POS Layout */}
      <div className="pos-main-split">
        {/* Left Column: Search & Assessment Roster */}
        <div className="pos-left-panel">
          <div className="pos-search-box">
            <Search size={15} color="#64748b" />
            <input
              type="text"
              placeholder="Search student or assessment..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pos-search-input"
            />
          </div>

          {/* Pending Assessments List */}
          <div className="assessments-queue-box">
            <div className="queue-header-strip">
              <h4>Pending Assessments</h4>
              <span className="queue-counter">
                {filteredAssessments.length} {filteredAssessments.length === 1 ? 'record' : 'records'}
              </span>
            </div>

            <div className="assessments-list-scroll">
              {filteredAssessments.map((asm) => {
                const isSelected = asm.id === activeAssessment.id;
                const isPaid = asm.status === 'Fully Paid';

                return (
                  <div
                    key={asm.id}
                    className={`assessment-queue-item ${isSelected ? 'item-active' : ''}`}
                    onClick={() => {
                      setSelectedAsmId(asm.id);
                      setPaymentAmount(asm.balance > 0 ? (asm.balance >= 10000 ? 10000 : asm.balance) : 0);
                    }}
                  >
                    <div className="queue-item-top">
                      <strong className="queue-asm-no">{asm.assessmentNumber}</strong>
                      <span className={`queue-status-tag ${isPaid ? 'tag-paid' : 'tag-pending'}`}>
                        {asm.status}
                      </span>
                    </div>
                    <div className="queue-item-name">{asm.cadetName}</div>
                    <div className="queue-item-meta">
                      <span>{asm.cadetNumber}</span>
                      <span>•</span>
                      <span>{asm.program}</span>
                    </div>
                    <div className="queue-item-financials">
                      <span>Balance: <strong className="tabular-nums">₱{Number(asm.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong></span>
                      <span className="total-muted">Total: ₱{Number(asm.totalAssessment || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Active Payment Entry & Register Terminal */}
        <div className="pos-right-panel">
          <div className="terminal-card">
            <div className="terminal-header">
              <div className="terminal-title-group">
                <h3>Payment Collection Terminal</h3>
                <p>Consumes next pre-numbered Official Receipt from active series.</p>
              </div>
              <span className="terminal-badge">
                Next Receipt: <strong>OR-2024-014129</strong>
              </span>
            </div>

            {/* Cadet Selected Assessment Card */}
            <div className="cadet-assessment-dossier">
              <div className="dossier-grid">
                <div className="dossier-col">
                  <span className="dossier-label">CADET NAME:</span>
                  <strong className="dossier-val">{activeAssessment.cadetName}</strong>
                </div>
                <div className="dossier-col">
                  <span className="dossier-label">CADET NUMBER:</span>
                  <strong className="dossier-val">{activeAssessment.cadetNumber}</strong>
                </div>
                <div className="dossier-col">
                  <span className="dossier-label">ASSESSMENT ID:</span>
                  <strong className="dossier-val">{activeAssessment.assessmentNumber}</strong>
                </div>
                <div className="dossier-col">
                  <span className="dossier-label">PAYMENT PLAN:</span>
                  <strong className="dossier-val plan-highlight">{activeAssessment.paymentPlan || 'Installment'}</strong>
                </div>
              </div>

              <div className="financial-meter-strip">
                <div className="meter-col">
                  <span>Total Assessed{activeTargetedTotal > 0 ? ` (+${activeTargetedCharges.length} Targeted)` : ''}:</span>
                  <strong className="tabular-nums">₱{Number(effectiveTotalDue || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>
                </div>
                <div className="meter-col">
                  <span>Paid to Date:</span>
                  <strong className="tabular-nums text-green">₱{Number(activeAssessment.paidAmount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>
                </div>
                <div className="meter-col meter-balance">
                  <span>Outstanding Balance:</span>
                  <strong className="tabular-nums text-red">₱{Number(effectiveBalance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>
                </div>
              </div>
            </div>

            {/* Payment Input Form */}
            <form onSubmit={handlePostPayment} className="pos-entry-form">
              <div className="form-fields-grid">
                <div className="pos-field-group">
                  <label htmlFor="payment-amount">Payment Amount (₱) *</label>
                  <div className="currency-input-wrapper">
                    <span className="peso-sign">₱</span>
                    <input
                      id="payment-amount"
                      type="number"
                      step="0.01"
                      min="1"
                      className="pos-amount-input tabular-nums"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="pos-field-group">
                  <label htmlFor="payment-mode">Payment Mode *</label>
                  <select
                    id="payment-mode"
                    className="pos-select-input"
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                  >
                    <option value="Cash">Cash (Over-the-Counter)</option>
                    <option value="Bank Transfer">Bank Transfer / Remittance</option>
                    <option value="Manager's Check">Manager's Check</option>
                    <option value="Online Portal">Online Portal (GCash / Maya)</option>
                  </select>
                </div>
              </div>

              <div className="pos-field-group full-width">
                <label htmlFor="payment-purpose">Payment Purpose</label>
                <input
                  id="payment-purpose"
                  type="text"
                  className="pos-text-input"
                  value={paymentPurpose}
                  onChange={(e) => setPaymentPurpose(e.target.value)}
                  required
                />
              </div>

              {/* Automatic Exam Permit Notification Pill */}
              <div className="permit-unlock-notice-card">
                <Sparkles size={16} color="#B45309" />
                <div>
                  <strong>Exam Permit Unlock Rule</strong>
                  <p>Posting this downpayment marks the Cadet's Exam Permit as Eligible to Print immediately.</p>
                </div>
              </div>

              {/* Primary Action Button */}
              <div className="terminal-actions-bar">
                <button type="submit" className="btn-post-payment-primary">
                  <CheckCircle2 size={16} />
                  <span>Post Payment & Issue Receipt</span>
                </button>
              </div>
            </form>
          </div>

          {/* Recent Receipts List */}
          <div className="recent-receipts-block">
            <div className="recent-header">
              <h4>Recently Issued Official Receipts</h4>
              <span className="recent-count">{receiptsList.length} Issued</span>
            </div>
            <table className="recent-receipts-table">
              <thead>
                <tr>
                  <th>Receipt No.</th>
                  <th>Cadet</th>
                  <th>Mode</th>
                  <th>Amount Paid</th>
                  <th>Exam Permit</th>
                  <th style={{ textAlign: 'center' }}>Receipt Slip</th>
                </tr>
              </thead>
              <tbody>
                {receiptsList.map((rcpt) => (
                  <tr key={rcpt.id}>
                    <td className="rcpt-no-cell">
                      <strong>{rcpt.receiptNumber}</strong>
                    </td>
                    <td>{rcpt.cadetName}</td>
                    <td>{rcpt.paymentMode}</td>
                    <td className="tabular-nums amount-cell">
                      ₱{Number(rcpt.amountPaid || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td>
                      <span className="permit-unlocked-badge">
                        ✓ {rcpt.examPermitStatus || 'Eligible to Print'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        type="button"
                        className="btn-view-rcpt-slip"
                        onClick={() => {
                          setActiveReceipt(rcpt);
                          setShowReceiptModal(true);
                        }}
                      >
                        <Receipt size={12} />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ====================================================================
          MODAL: PRINTABLE RECEIPT & DIGITAL RECEIPT / SOA
          ==================================================================== */}
      {showReceiptModal && activeReceipt && (
        <div className="receipt-modal-backdrop">
          <div className="receipt-modal-container">
            {/* Modal Toolbar */}
            <div className="modal-toolbar no-print">
              <div className="modal-title-and-tabs">
                <h3>Official Receipt Issuance View</h3>
                <div className="view-mode-tabs">
                  <button
                    type="button"
                    className={`view-tab-btn ${receiptViewType === 'physical' ? 'active-view' : ''}`}
                    onClick={() => setReceiptViewType('physical')}
                  >
                    Printable Official Receipt
                  </button>
                  <button
                    type="button"
                    className={`view-tab-btn ${receiptViewType === 'digital' ? 'active-view' : ''}`}
                    onClick={() => setReceiptViewType('digital')}
                  >
                    Digital Receipt & SOA
                  </button>
                </div>
              </div>

              <div className="modal-btn-actions">
                <button
                  type="button"
                  className="btn-close-modal"
                  onClick={() => setShowReceiptModal(false)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn-print-receipt-slip"
                  onClick={handlePrint}
                >
                  <Printer size={15} />
                  <span>Print Receipt</span>
                </button>
              </div>
            </div>

            {/* TAB VIEW 1: PRINTABLE PHYSICAL OFFICIAL RECEIPT */}
            {receiptViewType === 'physical' && (
              <div className="bond-paper-receipt-slip" id="printable-official-receipt">
                <div className="receipt-letterhead">
                  <img src={crestEmblem} alt="SCMBT Crest" className="receipt-crest" />
                  <div className="receipt-college-text">
                    <h2>Southwestern College of Maritime, Business and Technology</h2>
                    <p>Carmen Campus, Cagayan de Oro City, Philippines</p>
                    <p className="receipt-office">CASHIERING & REVENUE OPERATIONS</p>
                    <h3 className="receipt-title">OFFICIAL RECEIPT</h3>
                  </div>
                  <div className="receipt-series-control">
                    <span className="control-tag">OFFICIAL RECEIPT NO.</span>
                    <strong className="control-no">{activeReceipt.receiptNumber}</strong>
                    <span className="control-status">ORIGINAL COPY</span>
                  </div>
                </div>

                {/* Cadet Info & Meta */}
                <div className="receipt-cadet-meta-grid">
                  <div className="meta-col">
                    <span className="lbl">RECEIVED FROM:</span>
                    <strong className="val">{activeReceipt.cadetName}</strong>
                  </div>
                  <div className="meta-col">
                    <span className="lbl">STUDENT / CADET NO.:</span>
                    <strong className="val">{activeReceipt.cadetNumber}</strong>
                  </div>
                  <div className="meta-col">
                    <span className="lbl">DEGREE PROGRAM:</span>
                    <strong className="val">{activeReceipt.program || 'BS Marine Transportation (BSMT)'}</strong>
                  </div>
                  <div className="meta-col">
                    <span className="lbl">DATE ISSUED:</span>
                    <strong className="val">{PRINT_DATE_FIXED}</strong>
                  </div>
                </div>

                {/* Payment Itemization Table */}
                <table className="receipt-itemized-table">
                  <thead>
                    <tr>
                      <th style={{ width: '65%' }}>Particulars / Description</th>
                      <th style={{ width: '35%', textAlign: 'right' }}>Amount Paid (₱)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <strong>{activeReceipt.paymentPurpose}</strong>
                        <span className="part-subtext">Referenced Assessment ID: {activeReceipt.assessmentNumber || 'ASM-2024-00891'}</span>
                      </td>
                      <td className="tabular-nums text-right">
                        ₱{Number(activeReceipt.amountPaid || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                    <tr className="total-highlight-row">
                      <td>
                        <strong>TOTAL AMOUNT PAID:</strong>
                        <span className="payment-mode-label">Mode: {activeReceipt.paymentMode}</span>
                      </td>
                      <td className="tabular-nums text-right amount-paid-bold">
                        ₱{Number(activeReceipt.amountPaid || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Exam Permit Validation Stamp */}
                <div className="exam-permit-unlock-box">
                  <div className="permit-stamp-indicator">
                    <span>EXAMINATION PERMIT VALIDATION:</span>
                    <strong>{activeReceipt.examPermitStatus || 'ELIGIBLE TO PRINT'}</strong>
                  </div>
                  <p>Present this Official Receipt or Digital Copy to sit for institutional examinations.</p>
                </div>

                {/* Signatures & Barcode */}
                <div className="receipt-signature-footer">
                  <div className="barcode-box">
                    <span className="barcode-line">||||||||||||||||||||||||||||||||||||||||||||||||||||||</span>
                    <span className="barcode-text">{activeReceipt.receiptNumber} • CASHIER STATION 1</span>
                  </div>
                  <div className="cashier-sign-box">
                    <div className="sign-line"></div>
                    <strong>{activeReceipt.cashierName || 'Lourdes Bautista'}</strong>
                    <span>Collecting Cashier • SCMBT Finance</span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB VIEW 2: DIGITAL RECEIPT / STATEMENT OF ACCOUNT (SOA) */}
            {receiptViewType === 'digital' && (
              <div className="digital-receipt-soa-card">
                <div className="digital-soa-header">
                  <div className="soa-title-box">
                    <ShieldCheck size={20} color="#042B4E" />
                    <div>
                      <h4>Digital Statement of Account & Transaction Ledger</h4>
                      <p>Viewable by Cadet, Cashier, and Accounting Officer.</p>
                    </div>
                  </div>
                  <span className="soa-hash-badge">
                    {activeReceipt.transactionHash || 'TX-891A4F90'}
                  </span>
                </div>

                <div className="digital-receipt-metrics">
                  <div className="metric-box">
                    <span className="metric-label">Receipt Number</span>
                    <strong className="metric-value">{activeReceipt.receiptNumber}</strong>
                  </div>
                  <div className="metric-box">
                    <span className="metric-label">Payment Amount</span>
                    <strong className="metric-value text-green tabular-nums">
                      ₱{Number(activeReceipt.amountPaid || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </strong>
                  </div>
                  <div className="metric-box">
                    <span className="metric-label">Payment Mode</span>
                    <strong className="metric-value">{activeReceipt.paymentMode}</strong>
                  </div>
                  <div className="metric-box">
                    <span className="metric-label">Exam Permit Status</span>
                    <strong className="metric-value text-amber">
                      {activeReceipt.examPermitStatus || 'Eligible to Print'}
                    </strong>
                  </div>
                </div>

                <div className="digital-soa-history-section">
                  <h5>Institutional Ledger Breakdown</h5>
                  <div className="history-ledger-row">
                    <span>Initial Assessment (AY 2024–2025 2nd Semester):</span>
                    <strong className="tabular-nums">₱31,050.00</strong>
                  </div>
                  <div className="history-ledger-row text-green">
                    <span>Payment Applied ({activeReceipt.receiptNumber}):</span>
                    <strong className="tabular-nums">- ₱{Number(activeReceipt.amountPaid || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>
                  </div>
                  <div className="history-ledger-row balance-line">
                    <strong>Remaining Outstanding Balance:</strong>
                    <strong className="tabular-nums">₱21,050.00</strong>
                  </div>
                </div>

                <div className="qr-verification-strip">
                  <QrCode size={38} color="#042B4E" />
                  <div className="qr-info">
                    <strong>Cryptographic Transaction Seal</strong>
                    <p>Scannable at Registrar and Campus Gate Terminals for automatic access verification.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
