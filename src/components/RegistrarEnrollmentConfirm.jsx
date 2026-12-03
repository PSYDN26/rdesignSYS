import React, { useState, useEffect, useMemo } from 'react';
import {
  getEnrolledCadets,
  subscribeEnrolledCadets,
  confirmEnrollment,
  getSubjectRecommendations,
  subscribeSubjectRecommendations,
} from '../data/examMockData';
import {
  guardedConfirmSubjectLoad,
  guardedReturnSubjectLoad,
} from '../services/portalDomainService';
import crestEmblem from '../assets/SCMBT_Crest.png';
import {
  Search,
  Printer,
  FileCheck2,
  CheckCircle2,
  AlertCircle,
  QrCode,
  Calendar,
  X
} from 'lucide-react';
import StatusBadge from './ui/StatusBadge';
import './RegistrarEnrollmentConfirm.css';

const PRINT_DATE_FIXED = 'November 26, 2024';

export default function RegistrarEnrollmentConfirm({ currentRole = 'registrar' }) {
  const [cadetsList, setCadetsList] = useState(getEnrolledCadets());
  const [recommendations, setRecommendations] = useState(getSubjectRecommendations());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'PENDING' | 'ENROLLED' | 'HOLD'
  const [activeCadet, setActiveCadet] = useState(null);
  const [showCoeModal, setShowCoeModal] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Sync with data store
  useEffect(() => {
    const unsubscribe = subscribeEnrolledCadets((updated) => {
      setCadetsList(updated);
      if (activeCadet) {
        const refreshed = updated.find((c) => c.id === activeCadet.id);
        if (refreshed) setActiveCadet(refreshed);
      }
    });
    const unsubRecs = subscribeSubjectRecommendations((updated) => setRecommendations(updated));
    return () => {
      unsubscribe();
      unsubRecs();
    };
  }, [activeCadet]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Registrar validates & confirms Evaluator subject/section recommendation (F21/F22)
  const handleConfirmRecommendation = (rec) => {
    try {
      guardedConfirmSubjectLoad(currentRole, rec.id, 'Atty. F. Morales (Registrar)');
      showToast(`Confirmed recommended load (${rec.subjects.length} subjects, ${rec.totalUnits.toFixed(1)} units) for ${rec.studentName}.`);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleReturnRecommendation = (rec) => {
    try {
      guardedReturnSubjectLoad(currentRole, rec.id, 'Returned by Registrar for schedule/requisite review.');
      showToast(`Returned recommendation for ${rec.studentName} to Evaluator.`);
    } catch (err) {
      showToast(err.message);
    }
  };

  // Filter students list
  const filteredCadets = useMemo(() => {
    return cadetsList.filter((c) => {
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        c.fullName.toLowerCase().includes(q) ||
        c.cadetNumber.toLowerCase().includes(q) ||
        (c.coeNumber && c.coeNumber.toLowerCase().includes(q));

      if (!matchSearch) return false;

      if (statusFilter === 'PENDING') {
        return c.enrollmentStatus === 'Pending Confirmation';
      }
      if (statusFilter === 'ENROLLED') {
        return c.enrollmentStatus === 'Officially Enrolled';
      }
      if (statusFilter === 'HOLD') {
        return c.enrollmentStatus.includes('Hold');
      }
      return true;
    });
  }, [cadetsList, searchQuery, statusFilter]);

  // Handle Enrollment Confirmation
  const handleConfirmEnrollment = (cadet) => {
    const updated = confirmEnrollment(cadet.cadetNumber);
    setActiveCadet(updated);
    setShowCoeModal(true);
    showToast(`Enrollment confirmed for ${cadet.fullName}. COR/COE #${updated.coeNumber} generated.`);
  };

  const handleOpenCOE = (cadet) => {
    setActiveCadet(cadet);
    setShowCoeModal(true);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="registrar-confirm-workspace">
      {/* Workspace Header Banner */}
      <div className="confirm-header-card">
        <div className="confirm-header-left">
          <h1>Enrollment Confirmation &amp; COR</h1>
          <p>AY 2024–2025 • 2nd Semester — Validate Evaluator subject recommendations, confirm enrollment, and issue official COR/COE.</p>
        </div>

        <div className="confirm-header-metrics">
          <div className="metric-pill">
            <span className="pill-label">Total</span>
            <strong className="tabular-nums">{cadetsList.length}</strong>
          </div>
          <div className="metric-pill pill-enrolled">
            <span className="pill-label">Enrolled</span>
            <strong className="tabular-nums">{cadetsList.filter((c) => c.enrollmentStatus === 'Officially Enrolled').length}</strong>
          </div>
          <div className="metric-pill pill-pending">
            <span className="pill-label">Pending</span>
            <strong className="tabular-nums">{cadetsList.filter((c) => c.enrollmentStatus === 'Pending Confirmation').length}</strong>
          </div>
        </div>
      </div>

      {toastMessage && (
        <div className="confirm-toast-banner">
          <span>✓ {toastMessage}</span>
        </div>
      )}

      {/* Evaluator Subject Recommendations Queue (Registrar Validation & Confirmation — F21/F22) */}
      <div className="cadets-roster-table-card" style={{ marginBottom: 16 }}>
        <div className="ui-table-toolbar">
          <div className="ui-table-toolbar-left">
            <strong style={{ fontSize: 13, color: '#042a4e' }}>
              Evaluator Subject Recommendations Queue ({recommendations.filter((r) => r.status === 'recommended').length} Pending Registrar Confirmation)
            </strong>
          </div>
          <div className="ui-table-toolbar-right">
            <span style={{ fontSize: 11.5, color: '#64748b' }}>
              Evaluator recommends • Registrar validates &amp; confirms
            </span>
          </div>
        </div>

        <table className="confirm-roster-table confirm-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Recommended Subjects</th>
              <th className="ui-cell-num">Units</th>
              <th>Recommended By</th>
              <th>Status</th>
              <th className="ui-cell-actions">Registrar Action</th>
            </tr>
          </thead>
          <tbody>
            {recommendations.map((rec) => (
              <tr key={rec.id}>
                <td className="ui-cell-nowrap">
                  <div className="cadet-name-block">
                    <strong>{rec.studentName}</strong>
                    <span className="cadet-sub-id">
                      {rec.studentNumber} • {rec.studentTrackClassification || 'Student'}
                    </span>
                  </div>
                </td>
                <td>
                  {rec.subjects.map((s) => `${s.code} (${s.sectionCode})`).join(', ')}
                </td>
                <td className="ui-cell-num">{Number(rec.totalUnits || 0).toFixed(1)}</td>
                <td className="ui-cell-nowrap">{rec.recommendedBy}</td>
                <td className="ui-cell-nowrap">
                  <StatusBadge
                    status={
                      rec.status === 'confirmed'
                        ? 'cleared'
                        : rec.status === 'returned'
                        ? 'hold'
                        : 'pending'
                    }
                    label={
                      rec.status === 'confirmed'
                        ? 'Confirmed'
                        : rec.status === 'returned'
                        ? 'Returned'
                        : 'Pending Confirm'
                    }
                  />
                </td>
                <td style={{ textAlign: 'right' }}>
                  {rec.status === 'recommended' ? (
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn-confirm-coe-primary"
                        onClick={() => handleConfirmRecommendation(rec)}
                      >
                        <CheckCircle2 size={13} />
                        <span>Confirm Load</span>
                      </button>
                      <button
                        type="button"
                        className="btn-print-coe-action"
                        onClick={() => handleReturnRecommendation(rec)}
                      >
                        <span>Return</span>
                      </button>
                    </div>
                  ) : (
                    <span style={{ fontSize: 11.5, color: '#64748b' }}>
                      {rec.status === 'confirmed' ? `Confirmed by ${rec.confirmedBy}` : rec.returnReason}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Unified Students Roster Table Card with Compact Toolbar */}
      <div className="cadets-roster-table-card">
        <div className="ui-table-toolbar">
          <div className="ui-table-toolbar-left">
            <div className="search-filter-wrapper">
              <Search size={15} color="#64748b" />
              <input
                type="text"
                placeholder="Search cadet, student no., or COE..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-filter-input"
              />
            </div>
          </div>

          <div className="ui-table-toolbar-right">
            <div className="filter-button-group">
              <button
                type="button"
                className={`filter-btn ${statusFilter === 'ALL' ? 'active-filter' : ''}`}
                onClick={() => setStatusFilter('ALL')}
              >
                All ({cadetsList.length})
              </button>
              <button
                type="button"
                className={`filter-btn ${statusFilter === 'PENDING' ? 'active-filter' : ''}`}
                onClick={() => setStatusFilter('PENDING')}
              >
                Pending ({cadetsList.filter((c) => c.enrollmentStatus === 'Pending Confirmation').length})
              </button>
              <button
                type="button"
                className={`filter-btn ${statusFilter === 'ENROLLED' ? 'active-filter' : ''}`}
                onClick={() => setStatusFilter('ENROLLED')}
              >
                Enrolled ({cadetsList.filter((c) => c.enrollmentStatus === 'Officially Enrolled').length})
              </button>
              <button
                type="button"
                className={`filter-btn ${statusFilter === 'HOLD' ? 'active-filter' : ''}`}
                onClick={() => setStatusFilter('HOLD')}
              >
                Hold ({cadetsList.filter((c) => c.enrollmentStatus.includes('Hold')).length})
              </button>
            </div>
          </div>
        </div>

        <table className="confirm-roster-table confirm-table">
          <thead>
            <tr>
              <th>Cadet</th>
              <th>Program &amp; Section</th>
              <th>Receipt No.</th>
              <th className="ui-cell-num">Paid</th>
              <th className="ui-cell-num">Units</th>
              <th>Status</th>
              <th className="ui-cell-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCadets.length === 0 ? (
              <tr>
                <td colSpan="7" className="empty-roster-cell">
                  No cadets match the selected filter.
                </td>
              </tr>
            ) : (
              filteredCadets.map((cadet) => {
                const isEnrolled = cadet.enrollmentStatus === 'Officially Enrolled';
                const isHold = cadet.enrollmentStatus.includes('Hold');

                return (
                  <tr key={cadet.id} className={isEnrolled ? 'row-enrolled' : ''}>
                    {/* Cadet Details */}
                    <td className="ui-cell-nowrap">
                      <div className="cadet-name-block">
                        <strong>{cadet.fullName}</strong>
                        <span className="cadet-sub-id">{cadet.cadetNumber}</span>
                      </div>
                    </td>

                    {/* Program & Section */}
                    <td>
                      <div className="cadet-program-block">
                        <span className="ui-cell-truncate" style={{ maxWidth: '200px' }} title={cadet.program}>{cadet.program}</span>
                        <strong className="section-pill ui-cell-nowrap">{cadet.sectionCode}</strong>
                      </div>
                    </td>

                    {/* Official Receipt (Never wrap critical identifier) */}
                    <td className="ui-cell-nowrap">
                      {cadet.latestReceiptNo ? (
                        <span className="receipt-tag-valid ui-cell-nowrap tabular-nums">
                          {cadet.latestReceiptNo}
                        </span>
                      ) : (
                        <span className="receipt-tag-missing ui-cell-nowrap">Unpaid</span>
                      )}
                    </td>

                    {/* Amount Paid */}
                    <td className="ui-cell-num">
                      ₱{Number(cadet.amountPaid || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>

                    {/* Total Units */}
                    <td className="ui-cell-num units-cell">
                      {Number(cadet.totalUnits || 0).toFixed(1)}
                    </td>

                    {/* Single-Line Status Badge */}
                    <td className="ui-cell-nowrap">
                      {isEnrolled ? (
                        <span className="badge-enrolled ui-cell-nowrap">
                          <CheckCircle2 size={12} />
                          <span>Enrolled</span>
                        </span>
                      ) : isHold ? (
                        <span className="badge-hold ui-cell-nowrap">
                          <AlertCircle size={12} />
                          <span>Blocked</span>
                        </span>
                      ) : (
                        <span className="badge-pending ui-cell-nowrap">
                          <Calendar size={12} />
                          <span>Pending</span>
                        </span>
                      )}
                    </td>

                    {/* Action Button */}
                    <td style={{ textAlign: 'right' }}>
                      {isEnrolled ? (
                        <button
                          type="button"
                          className="btn-print-coe-action"
                          onClick={() => handleOpenCOE(cadet)}
                        >
                          <Printer size={13} />
                          <span>View & Print COE</span>
                        </button>
                      ) : isHold ? (
                        <span className="action-disabled-text">Resolve Clearance First</span>
                      ) : (
                        <button
                          type="button"
                          className="btn-confirm-coe-primary"
                          onClick={() => handleConfirmEnrollment(cadet)}
                        >
                          <CheckCircle2 size={14} />
                          <span>Confirm Enrollment & Print COE</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {/* Table Footer Summary */}
        <div className="table-footer-summary">
          <span>Showing {filteredCadets.length} of {cadetsList.length} Cadets</span>
          <span>SCMBT Academic Records & Registration System</span>
        </div>
      </div>

      {/* ====================================================================
          MODAL: OFFICIAL CERTIFICATE OF ENROLLMENT (COE)
          ==================================================================== */}
      {showCoeModal && activeCadet && (
        <div className="coe-modal-backdrop">
          <div className="coe-modal-container">
            {/* Modal Control Bar */}
            <div className="coe-modal-toolbar no-print">
              <div className="coe-modal-title">
                <FileCheck2 size={18} color="#042B4E" />
                <h3>Official Certificate of Enrollment (COE)</h3>
                <span className="coe-number-tag">{activeCadet.coeNumber || 'COE-2024-0891'}</span>
              </div>

              <div className="coe-modal-actions">
                <button
                  type="button"
                  className="btn-close-coe"
                  onClick={() => setShowCoeModal(false)}
                >
                  <X size={14} />
                  <span>Close</span>
                </button>
                <button
                  type="button"
                  className="btn-print-coe-direct"
                  onClick={handlePrint}
                >
                  <Printer size={15} />
                  <span>Print Certificate of Enrollment</span>
                </button>
              </div>
            </div>

            {/* Printable Bond Paper Document */}
            <div className="bond-paper-coe-sheet" id="printable-certificate-of-enrollment">
              {/* Institutional Letterhead */}
              <div className="coe-letterhead">
                <img src={crestEmblem} alt="SCMBT Emblem" className="coe-crest" />
                <div className="coe-letterhead-center">
                  <h2>Southwestern College of Maritime, Business and Technology</h2>
                  <p>Carmen Campus, Cagayan de Oro City, Philippines • Tel: (088) 858-1234</p>
                  <p className="coe-office-label">OFFICE OF THE COLLEGE REGISTRAR</p>
                  <h1 className="coe-doc-heading">CERTIFICATE OF ENROLLMENT</h1>
                  <span className="coe-term-subtitle">Academic Year 2024–2025 • Second Semester</span>
                </div>
                <div className="coe-control-stamp">
                  <span className="control-lbl">COE CONTROL NO.</span>
                  <strong className="control-number">{activeCadet.coeNumber || 'COE-2024-0891'}</strong>
                  <span className="stamp-official">OFFICIAL COPY</span>
                </div>
              </div>

              {/* Cadet Identification Dossier */}
              <div className="coe-cadet-details-panel">
                <div className="coe-details-grid">
                  <div className="detail-item">
                    <span className="detail-label">CADET NAME:</span>
                    <strong className="detail-val">{activeCadet.fullName}</strong>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">STUDENT NUMBER:</span>
                    <strong className="detail-val">{activeCadet.cadetNumber}</strong>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">DEGREE PROGRAM:</span>
                    <strong className="detail-val">{activeCadet.program}</strong>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">YEAR LEVEL & SECTION:</span>
                    <strong className="detail-val">{activeCadet.yearLevel} • {activeCadet.sectionCode}</strong>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">OFFICIAL RECEIPT REF:</span>
                    <strong className="detail-val">{activeCadet.latestReceiptNo || 'OR-2024-014128'}</strong>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">DATE ISSUED:</span>
                    <strong className="detail-val">{PRINT_DATE_FIXED}</strong>
                  </div>
                </div>
              </div>

              {/* Enrolled Subjects Table */}
              <div className="coe-subjects-block">
                <h4 className="subjects-table-title">OFFICIALLY REGISTERED SUBJECTS & SCHEDULE</h4>
                <table className="coe-registered-table">
                  <thead>
                    <tr>
                      <th style={{ width: '12%' }}>Subject</th>
                      <th style={{ width: '36%' }}>Description</th>
                      <th style={{ width: '8%', textAlign: 'center' }}>Units</th>
                      <th style={{ width: '22%' }}>Schedule</th>
                      <th style={{ width: '10%' }}>Room</th>
                      <th style={{ width: '12%' }}>Instructor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeCadet.subjects && activeCadet.subjects.length > 0 ? (
                      activeCadet.subjects.map((sub, idx) => (
                        <tr key={idx}>
                          <td><strong>{sub.code}</strong></td>
                          <td>{sub.title}</td>
                          <td style={{ textAlign: 'center' }} className="tabular-nums">
                            {Number(sub.units).toFixed(1)}
                          </td>
                          <td className="schedule-text">{sub.schedule}</td>
                          <td>{sub.room}</td>
                          <td className="instructor-text">{sub.instructor}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" style={{ textAlign: 'center', padding: '1rem' }}>
                          Standard BSMT 1st Year Second Semester Academic Load Applied (26.0 Units).
                        </td>
                      </tr>
                    )}
                    <tr className="coe-total-units-row">
                      <td colSpan="2" style={{ textAlign: 'right' }}>
                        <strong>TOTAL ACADEMIC LOAD:</strong>
                      </td>
                      <td style={{ textAlign: 'center' }} className="tabular-nums total-units-bold">
                        {Number(activeCadet.totalUnits || 26.0).toFixed(1)}
                      </td>
                      <td colSpan="3" style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        Maximum allowed regular study load.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Certification Statement */}
              <div className="coe-certification-box">
                <p>
                  This document certifies that the above-named Cadet is officially enrolled in the 
                  <strong> Southwestern College of Maritime, Business and Technology</strong> for the 
                  academic term indicated above, in compliance with standard CHED and MARINA STCW regulations.
                </p>
              </div>

              {/* Signatures & Seal Footer */}
              <div className="coe-footer-signatures">
                <div className="coe-qr-seal">
                  <QrCode size={52} color="#042B4E" />
                  <div className="seal-text-block">
                    <span className="seal-tag">INSTITUTIONAL REGISTRATION SEAL</span>
                    <span className="seal-hash">SEC-VERIFIED • {activeCadet.coeNumber || 'COE-2024-0891'}</span>
                  </div>
                </div>

                <div className="signatory-box">
                  <div className="sign-line"></div>
                  <strong>Capt. Eduardo Morales, MM</strong>
                  <span>Dean, College of Maritime Transportation</span>
                </div>

                <div className="signatory-box">
                  <div className="sign-line"></div>
                  <strong>Atty. Francisca Morales</strong>
                  <span>College Registrar • SCMBT Records</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
