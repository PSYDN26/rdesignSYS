import React, { useState, useEffect, useMemo } from 'react';
import { 
  getClearances, 
  subscribeClearances, 
  approveClearance, 
  updateClearanceSignatory 
} from '../data/examMockData';
import crestEmblem from '../assets/SCMBT_Crest.png';
import { 
  CheckCircle2, 
  Printer, 
  ShieldCheck, 
  Building2, 
  ChevronRight
} from 'lucide-react';
import RowActionMenu from './ui/RowActionMenu';
import StatusBadge from './ui/StatusBadge';
import './StudentClearanceGate.css';

const PRINT_DATE_STRING = 'November 26, 2024';

export default function StudentClearanceGate({ onNavigateToEvaluation }) {
  const [clearanceList, setClearanceList] = useState(getClearances());
  const [selectedCadetNumber, setSelectedCadetNumber] = useState('SCMBT-2024-0891');
  const [showSlipModal, setShowSlipModal] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Sync with live data store
  useEffect(() => {
    const unsub = subscribeClearances((updated) => {
      setClearanceList(updated);
    });
    return () => unsub();
  }, []);

  const activeRecord = useMemo(() => {
    return (
      clearanceList.find((c) => c.cadetNumber === selectedCadetNumber) ||
      clearanceList[0] ||
      {}
    );
  }, [clearanceList, selectedCadetNumber]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleApproveAll = (cadetNumber) => {
    approveClearance(cadetNumber);
    showToast(`Approved full departmental Clearance for ${activeRecord.cadetName}.`);
  };

  const handleToggleSignatory = (office, currentStatus) => {
    const nextStatus = currentStatus === 'Cleared' ? 'Hold' : 'Cleared';
    const officer = 'Institutional Officer';
    updateClearanceSignatory(
      activeRecord.cadetNumber,
      office,
      nextStatus,
      officer,
      nextStatus === 'Hold' ? `Hold placed by ${office}.` : 'Department requirements satisfied.'
    );
    showToast(`Updated ${office} status to ${nextStatus}.`);
  };

  const handlePrintSlip = () => {
    window.print();
  };

  const clearedCount = (activeRecord.signatories || []).filter(
    (s) => s.status === 'Cleared'
  ).length;
  const totalSignatories = (activeRecord.signatories || []).length || 5;

  return (
    <div className="clearance-gate-workspace">
      {/* Page Header */}
      <div className="clearance-page-header-card">
        <div className="header-title-group">
          <h1>Academic Clearance</h1>
          <p>AY 2024–2025 • 2nd Semester — Departmental clearance verification.</p>
        </div>
        <div className="header-actions-group">
          {activeRecord.status !== 'Cleared' && (
            <button
              type="button"
              className="btn-approve-clearance"
              onClick={() => handleApproveAll(activeRecord.cadetNumber)}
            >
              <CheckCircle2 size={15} />
              <span>Approve All</span>
            </button>
          )}
        </div>
      </div>

      {toastMessage && (
        <div className="clearance-toast-banner">
          <span>✓ {toastMessage}</span>
        </div>
      )}

      {/* Main Workspace Split: Roster Table + Quick Inspection Panel */}
      <div className="clearance-stage-layout">
        {/* Left Column: Clean Non-Clipping Clearance Roster Table */}
        <div className="clearance-table-card">
          <div className="table-header-strip">
            <h3>Cadet Clearance Roster</h3>
            <span className="roster-counter">
              {clearanceList.length} records
            </span>
          </div>

          <div className="table-responsive-wrapper">
            <table className="clearance-master-table clearance-table">
              <thead>
                <tr>
                  <th>Student No.</th>
                  <th>Cadet</th>
                  <th>Signatories</th>
                  <th>Status</th>
                  <th className="ui-cell-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {clearanceList.map((c) => {
                  const isSelected = c.cadetNumber === activeRecord.cadetNumber;
                  const passedSigs = (c.signatories || []).filter(
                    (s) => s.status === 'Cleared'
                  ).length;
                  const totalSigs = (c.signatories || []).length;
                  const statusTone =
                    c.status === 'Cleared'
                      ? 'cleared'
                      : c.status === 'Hold'
                      ? 'blocked'
                      : 'pending';

                  return (
                    <tr
                      key={c.id}
                      className={isSelected ? 'row-active-cadet' : ''}
                      onClick={() => setSelectedCadetNumber(c.cadetNumber)}
                    >
                      <td className="cadet-num-cell ui-cell-nowrap">{c.cadetNumber}</td>
                      <td className="cadet-name-cell ui-cell-truncate" title={`${c.cadetName} — ${c.program}`}>
                        <strong>{c.cadetName}</strong>
                      </td>
                      <td className="sig-count-cell ui-cell-nowrap tabular-nums">
                        {passedSigs}/{totalSigs} cleared
                      </td>
                      <td className="ui-cell-nowrap">
                        <StatusBadge status={statusTone} label={c.status} />
                      </td>
                      <td className="ui-cell-actions">
                        <div className="ui-row-actions">
                          <button
                            type="button"
                            className="btn-inspect-slip"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCadetNumber(c.cadetNumber);
                              setShowSlipModal(true);
                            }}
                          >
                            <Printer size={13} />
                            <span>Slip</span>
                          </button>
                          <RowActionMenu
                            ariaLabel={`More actions for ${c.cadetName}`}
                            actions={[
                              {
                                id: 'view-slip',
                                label: 'View Slip',
                                icon: Printer,
                                onClick: () => {
                                  setSelectedCadetNumber(c.cadetNumber);
                                  setShowSlipModal(true);
                                },
                              },
                              {
                                id: 'approve-all',
                                label: 'Approve All',
                                icon: CheckCircle2,
                                disabled: c.status === 'Cleared',
                                disabledReason: 'Already cleared',
                                onClick: () => handleApproveAll(c.cadetNumber),
                              },
                            ]}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Active Department Clearance Verification Panel */}
        <div className="clearance-signatory-panel">
          <div className="panel-header">
            <ShieldCheck size={18} color="#042B4E" />
            <div>
              <h4>{activeRecord.cadetName}</h4>
              <p className="cadet-subtext">{activeRecord.cadetNumber} • {activeRecord.program}</p>
            </div>
          </div>

          <div className="clearance-summary-gauge">
            <div className="gauge-text">
              <span>Overall Clearance Status:</span>
              <strong
                className={
                  activeRecord.status === 'Cleared'
                    ? 'text-cleared'
                    : 'text-hold'
                }
              >
                {activeRecord.status}
              </strong>
            </div>
            <div className="gauge-progress-bar">
              <div
                className="gauge-fill"
                style={{
                  width: `${(clearedCount / totalSignatories) * 100}%`,
                }}
              ></div>
            </div>
          </div>

          {/* Department Signatory Roster */}
          <div className="departments-list-group">
            <span className="departments-group-title">Institutional Departments</span>
            {(activeRecord.signatories || []).map((sig) => {
              const isCleared = sig.status === 'Cleared';
              return (
                <div key={sig.office} className="department-item-card">
                  <div className="dept-info-line">
                    <div className="dept-icon-box">
                      <Building2 size={16} color="#042B4E" />
                    </div>
                    <div>
                      <strong className="dept-title">{sig.office}</strong>
                      <span className="dept-officer">
                        {sig.officer || 'Institutional Staff'} • {sig.date || 'Pending'}
                      </span>
                    </div>
                  </div>

                  <div className="dept-status-controls">
                    <button
                      type="button"
                      className={`btn-status-toggle ${
                        isCleared ? 'btn-toggle-cleared' : 'btn-toggle-hold'
                      }`}
                      onClick={() => handleToggleSignatory(sig.office, sig.status)}
                    >
                      {isCleared ? 'Cleared' : 'Hold'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Actions */}
          <div className="panel-actions-block">
            {activeRecord.status !== 'Cleared' ? (
              <button
                type="button"
                className="btn-panel-approve"
                onClick={() => handleApproveAll(activeRecord.cadetNumber)}
              >
                <CheckCircle2 size={16} />
                <span>Approve Clearance</span>
              </button>
            ) : (
              <button
                type="button"
                className="btn-panel-print"
                onClick={() => setShowSlipModal(true)}
              >
                <Printer size={16} />
                <span>Print Clearance Form</span>
              </button>
            )}

            {onNavigateToEvaluation && (
              <button
                type="button"
                className="btn-panel-proceed"
                onClick={onNavigateToEvaluation}
              >
                <span>Proceed to Interim Evaluation</span>
                <ChevronRight size={16} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ====================================================================
          PRINTABLE PHYSICAL BOND PAPER CLEARANCE SLIP MODAL
          ==================================================================== */}
      {showSlipModal && (
        <div className="clearance-modal-overlay">
          <div className="clearance-modal-container">
            {/* Modal Non-Printable Header */}
            <div className="modal-header-toolbar no-print">
              <div className="modal-toolbar-title">
                <h3>Official Cadet Clearance Slip Preview</h3>
                <p>Standard physical document format. Ready for physical signature and filing.</p>
              </div>
              <div className="modal-toolbar-btns">
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={() => setShowSlipModal(false)}
                >
                  Close Preview
                </button>
                <button
                  type="button"
                  className="btn-modal-print"
                  onClick={handlePrintSlip}
                >
                  <Printer size={16} />
                  <span>Print Clearance Form</span>
                </button>
              </div>
            </div>

            {/* Printable Bond Paper Document Container */}
            <div className="bond-paper-document-sheet" id="printable-clearance-sheet">
              {/* Institutional Header */}
              <div className="slip-letterhead">
                <img
                  src={crestEmblem}
                  alt="SCMBT Crest"
                  className="slip-crest-emblem"
                />
                <div className="slip-letterhead-text">
                  <h2>Southwestern College of Maritime, Business and Technology</h2>
                  <p className="college-sub">Main Campus, Macanhan, Carmen, Cagayan de Oro City</p>
                  <p className="office-title">OFFICE OF THE REGISTRAR & STUDENT ADMISSIONS</p>
                  <h3 className="document-main-title">CADET ACADEMIC CLEARANCE SLIP</h3>
                </div>
                <div className="slip-control-box">
                  <span className="control-label">CONTROL NO.</span>
                  <strong className="control-number">CLR-2024-0891-2S</strong>
                  <span className="control-term">AY 2024–2025 • 2ND SEM</span>
                </div>
              </div>

              {/* Cadet Identification Information */}
              <div className="slip-cadet-details-card">
                <div className="slip-field-grid">
                  <div className="slip-field">
                    <span className="field-label">CADET NUMBER:</span>
                    <strong className="field-value">{activeRecord.cadetNumber}</strong>
                  </div>
                  <div className="slip-field">
                    <span className="field-label">FULL NAME:</span>
                    <strong className="field-value">{activeRecord.cadetName}</strong>
                  </div>
                  <div className="slip-field">
                    <span className="field-label">DEGREE PROGRAM:</span>
                    <strong className="field-value">{activeRecord.program}</strong>
                  </div>
                  <div className="slip-field">
                    <span className="field-label">ACADEMIC STATUS:</span>
                    <strong className="field-value">{activeRecord.status}</strong>
                  </div>
                </div>
              </div>

              {/* Official Department Clearance Grid */}
              <div className="slip-signatories-grid-section">
                <h4 className="section-heading">DEPARTMENTAL CLEARANCE VERIFICATION</h4>
                <table className="slip-signatories-table">
                  <thead>
                    <tr>
                      <th style={{ width: '28%' }}>Department / Office</th>
                      <th style={{ width: '18%' }}>Status</th>
                      <th style={{ width: '26%' }}>Officer / Signatory</th>
                      <th style={{ width: '14%' }}>Date Cleared</th>
                      <th style={{ width: '14%' }}>Stamp / Seal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(activeRecord.signatories || []).map((s) => (
                      <tr key={s.office}>
                        <td className="slip-office-name">
                          <strong>{s.office}</strong>
                        </td>
                        <td>
                          <span
                            className={`slip-status-stamp ${
                              s.status === 'Cleared'
                                ? 'stamp-cleared'
                                : 'stamp-hold'
                            }`}
                          >
                            {s.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="slip-officer-name">
                          {s.officer || '—'}
                        </td>
                        <td className="slip-date">{s.date || '—'}</td>
                        <td className="slip-signature-box">
                          <span className="signature-line"></span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Remarks & Compliance Certification */}
              <div className="slip-certification-box">
                <div className="compliance-statement">
                  <p>
                    <strong>REGISTRAR'S CERTIFICATION:</strong> This certifies that the cadet
                    named above has complied with all institutional requirements and is cleared
                    for enrollment in the succeeding academic term.
                  </p>
                </div>
                <div className="registrar-seal-row">
                  <div className="seal-placeholder">
                    <span>OFFICIAL SCMBT SEAL</span>
                  </div>
                  <div className="registrar-sign-block">
                    <div className="registrar-sign-line"></div>
                    <strong>ATTY. VICTORIANO ALBA</strong>
                    <span>Head, Office of the Registrar</span>
                  </div>
                </div>
              </div>

              {/* Document Footer Metadata */}
              <div className="slip-footer-meta">
                <span>FORM CODE: SCMBT-REG-CLR-024 • REVISION 03</span>
                <span>PRINTED: {PRINT_DATE_STRING} • CADET RECORDS DIVISION</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
