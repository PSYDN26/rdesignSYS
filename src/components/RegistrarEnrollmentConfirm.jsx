import React, { useState, useEffect, useMemo } from 'react';
import {
  getEnrolledCadets,
  subscribeEnrolledCadets,
  confirmEnrollment
} from '../data/examMockData';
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
import './RegistrarEnrollmentConfirm.css';

const PRINT_DATE_FIXED = 'November 26, 2024';

export default function RegistrarEnrollmentConfirm() {
  const [cadetsList, setCadetsList] = useState(getEnrolledCadets());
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
    return () => unsubscribe();
  }, [activeCadet]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Filter cadets list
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
    showToast(`Enrollment confirmed for ${cadet.fullName}. COE #${updated.coeNumber} generated.`);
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
          <div className="confirm-tag-strip">
            <span className="gate-tag">Gate 15</span>
            <span className="office-tag">Office of the College Registrar</span>
            <span className="term-tag">AY 2024–2025 2nd Semester</span>
          </div>
          <h1>Enrollment Confirmation & Certificate of Enrollment (COE)</h1>
          <p>Confirm verified paid Cadets, assign official COE numbers, and print Certificates of Enrollment.</p>
        </div>

        <div className="confirm-header-metrics">
          <div className="metric-pill">
            <span className="pill-label">Total Cadets:</span>
            <strong>{cadetsList.length}</strong>
          </div>
          <div className="metric-pill pill-enrolled">
            <span className="pill-label">Officially Enrolled:</span>
            <strong>{cadetsList.filter((c) => c.enrollmentStatus === 'Officially Enrolled').length}</strong>
          </div>
          <div className="metric-pill pill-pending">
            <span className="pill-label">Pending Confirmation:</span>
            <strong>{cadetsList.filter((c) => c.enrollmentStatus === 'Pending Confirmation').length}</strong>
          </div>
        </div>
      </div>

      {toastMessage && (
        <div className="confirm-toast-banner">
          <span>✓ {toastMessage}</span>
        </div>
      )}

      {/* Control Filter Bar */}
      <div className="confirm-toolbar-card">
        <div className="search-filter-wrapper">
          <Search size={16} color="#64748b" />
          <input
            type="text"
            placeholder="Search Cadet Name, Student Number, or COE..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-filter-input"
          />
        </div>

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
            Pending Confirmation ({cadetsList.filter((c) => c.enrollmentStatus === 'Pending Confirmation').length})
          </button>
          <button
            type="button"
            className={`filter-btn ${statusFilter === 'ENROLLED' ? 'active-filter' : ''}`}
            onClick={() => setStatusFilter('ENROLLED')}
          >
            Officially Enrolled ({cadetsList.filter((c) => c.enrollmentStatus === 'Officially Enrolled').length})
          </button>
          <button
            type="button"
            className={`filter-btn ${statusFilter === 'HOLD' ? 'active-filter' : ''}`}
            onClick={() => setStatusFilter('HOLD')}
          >
            On Hold ({cadetsList.filter((c) => c.enrollmentStatus.includes('Hold')).length})
          </button>
        </div>
      </div>

      {/* Cadets Roster Table */}
      <div className="cadets-roster-table-card">
        <table className="confirm-roster-table">
          <thead>
            <tr>
              <th>Cadet Details</th>
              <th>Program & Section</th>
              <th>Official Receipt</th>
              <th>Amount Paid</th>
              <th>Total Units</th>
              <th>Enrollment Status</th>
              <th style={{ textAlign: 'right' }}>Registrar Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredCadets.length === 0 ? (
              <tr>
                <td colSpan="7" className="empty-roster-cell">
                  No Cadets match the selected filter criteria.
                </td>
              </tr>
            ) : (
              filteredCadets.map((cadet) => {
                const isEnrolled = cadet.enrollmentStatus === 'Officially Enrolled';
                const isHold = cadet.enrollmentStatus.includes('Hold');

                return (
                  <tr key={cadet.id} className={isEnrolled ? 'row-enrolled' : ''}>
                    {/* Cadet Details */}
                    <td>
                      <div className="cadet-name-block">
                        <strong>{cadet.fullName}</strong>
                        <span className="cadet-sub-id">{cadet.cadetNumber}</span>
                      </div>
                    </td>

                    {/* Program & Section */}
                    <td>
                      <div className="cadet-program-block">
                        <span>{cadet.program}</span>
                        <strong className="section-pill">{cadet.sectionCode}</strong>
                      </div>
                    </td>

                    {/* Official Receipt */}
                    <td>
                      {cadet.latestReceiptNo ? (
                        <span className="receipt-tag-valid">
                          {cadet.latestReceiptNo}
                        </span>
                      ) : (
                        <span className="receipt-tag-missing">No Receipt</span>
                      )}
                    </td>

                    {/* Amount Paid */}
                    <td className="tabular-nums">
                      ₱{Number(cadet.amountPaid || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>

                    {/* Total Units */}
                    <td className="tabular-nums units-cell">
                      {Number(cadet.totalUnits || 0).toFixed(1)} Units
                    </td>

                    {/* Status Badge */}
                    <td>
                      {isEnrolled ? (
                        <span className="badge-enrolled">
                          <CheckCircle2 size={12} />
                          <span>Officially Enrolled</span>
                        </span>
                      ) : isHold ? (
                        <span className="badge-hold">
                          <AlertCircle size={12} />
                          <span>Hold</span>
                        </span>
                      ) : (
                        <span className="badge-pending">
                          <Calendar size={12} />
                          <span>Pending Confirmation</span>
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
