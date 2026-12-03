import React, { useState, useEffect, useMemo } from 'react';
import {
  Printer,
  Send,
  Anchor,
  CheckCircle2,
  FileText,
  CreditCard,
} from 'lucide-react';
import crestEmblem from '../../assets/SCMBT_Crest.png';
import {
  getEnrollmentRequests,
  subscribeEnrollmentRequests,
  submitEnrollmentRequest,
  getTranscriptRequests,
  subscribeTranscriptRequests,
  submitTranscriptRequest,
  getPromissoryNoteRequests,
  subscribePromissoryNoteRequests,
  submitPromissoryNoteRequest,
  getBiodataCorrectionRequests,
  subscribeBiodataCorrectionRequests,
  submitBiodataCorrectionRequest,
} from '../../data/examMockData';
import { getStudentPortalProjection } from '../../services/portalDomainService';
import { PageHeader, CompactCard, MetricCard, EmptyState } from '../ui/UIPrimitives';
import ConnectedStepper from '../ui/ConnectedStepper';
import StatusBadge from '../ui/StatusBadge';
import {
  PortalSimulationBanner,
  PortalScheduleTable,
  PortalAssessmentView,
  PortalPayAssessmentShell,
  PortalPaymentHistoryView,
  PortalAcademicRecordPreview,
  PortalCurriculumPreview,
  PortalReadOnlyNotice,
} from './PortalSharedComponents';
import './portal.css';

export default function StudentPortalViews({ activeTab, onNavigate }) {
  const projection = useMemo(() => getStudentPortalProjection(), []);
  const {
    student,
    enrollmentRecord,
    ownClearance,
    ownAssessments,
    ownReceipts,
    activeRun,
    latestRecommendation,
    publishedTerms,
    publishedGradesFlat,
    assignedCurriculum,
  } = projection;

  const activeAssessment = ownAssessments[0] || null;
  const confirmedSubjects = enrollmentRecord?.subjects || [];

  // Reactive synthetic self-service stores
  const [enrRequests, setEnrRequests] = useState(getEnrollmentRequests());
  const [trRequests, setTrRequests] = useState(getTranscriptRequests());
  const [pnRequests, setPnRequests] = useState(getPromissoryNoteRequests());
  const [correctionRequests, setCorrectionRequests] = useState(getBiodataCorrectionRequests());

  // Local form states
  const [enrTerm, setEnrTerm] = useState('AY 2025–2026 • 1st Semester');
  const [enrRemarks, setEnrRemarks] = useState('');
  const [trPurpose, setTrPurpose] = useState('');
  const [trRemarks, setTrRemarks] = useState('');
  const [pnPeriod, setPnPeriod] = useState('Midterm Examination');
  const [pnAmount, setPnAmount] = useState('4500');
  const [pnReason, setPnReason] = useState('');
  const [corrField, setCorrField] = useState('Mobile Number');
  const [corrValue, setCorrValue] = useState('');
  const [corrReason, setCorrReason] = useState('');
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const u1 = subscribeEnrollmentRequests(setEnrRequests);
    const u2 = subscribeTranscriptRequests(setTrRequests);
    const u3 = subscribePromissoryNoteRequests(setPnRequests);
    const u4 = subscribeBiodataCorrectionRequests(setCorrectionRequests);
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, []);

  const flashToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const classificationBadge = (
    <span className="portal-classification-pill" title="Institutional Program Classification (not an RBAC role)">
      <Anchor size={12} />
      <span>{student.studentTrackClassification}</span>
    </span>
  );

  // --------------------------------------------------------------------------
  // 1. STUDENT DASHBOARD
  // --------------------------------------------------------------------------
  if (activeTab === 'student-dashboard') {
    const fmt = (v) => `₱${Number(v || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
    return (
      <div className="portal-workspace">
        <PageHeader
          title={`Welcome, ${student.fullName}`}
          subtitle={`${student.studentNumber} • ${student.program} • ${student.curriculumCode}`}
          actions={classificationBadge}
        />
        <PortalSimulationBanner />

        <div className="portal-metrics-grid">
          <MetricCard
            label="Enrollment Status"
            value={enrollmentRecord?.enrollmentStatus === 'Officially Enrolled' ? 'Enrolled' : 'In Progress'}
            tone={enrollmentRecord?.enrollmentStatus === 'Officially Enrolled' ? 'success' : 'warning'}
            meta={enrollmentRecord?.sectionCode || 'Awaiting section'}
          />
          <MetricCard
            label="Confirmed Units"
            value={Number(enrollmentRecord?.totalUnits || 0).toFixed(1)}
            meta={`${confirmedSubjects.length} confirmed subjects`}
          />
          <MetricCard
            label="Remaining Balance"
            value={activeAssessment ? fmt(activeAssessment.balance) : '₱0.00'}
            tone={activeAssessment?.balance > 0 ? 'warning' : 'success'}
            meta={activeAssessment ? activeAssessment.assessmentNumber : 'No balance'}
          />
          <MetricCard
            label="Published Subjects"
            value={String(publishedGradesFlat.length)}
            meta="Unpublished drafts hidden"
          />
        </div>

        <div className="portal-two-col">
          <CompactCard
            title="Published Enrollment Dates"
            meta={activeRun ? `${activeRun.academicYear} • ${activeRun.semester}` : 'Current Term'}
          >
            <div className="portal-kv-grid">
              <div className="portal-kv-item">
                <span className="portal-kv-label">Enrollment Window</span>
                <span className="portal-kv-value">
                  {activeRun ? `${activeRun.startDate} to ${activeRun.endDate}` : 'TBA by Registrar'}
                </span>
              </div>
              <div className="portal-kv-item">
                <span className="portal-kv-label">Clearance Status</span>
                <span className="portal-kv-value">{ownClearance?.overallStatus || student.clearanceStatus}</span>
              </div>
              <div className="portal-kv-item">
                <span className="portal-kv-label">Physical Examination</span>
                <span className="portal-kv-value">{student.physicalExamStatus}</span>
              </div>
              <div className="portal-kv-item">
                <span className="portal-kv-label">LMS Provisioning</span>
                <span className="portal-kv-value">{student.lmsProvisioningStatus}</span>
              </div>
            </div>
          </CompactCard>

          <CompactCard title="Quick Student Actions" meta="Own-record self-service">
            <div className="portal-inline-actions">
              <button type="button" className="ui-btn ui-btn--primary" onClick={() => onNavigate('student-enrollment-request')}>
                <Send size={14} />
                <span>Request Enrollment</span>
              </button>
              <button type="button" className="ui-btn ui-btn--secondary" onClick={() => onNavigate('student-pay-assessment')}>
                <CreditCard size={14} />
                <span>Pay Assessment</span>
              </button>
              <button type="button" className="ui-btn ui-btn--secondary" onClick={() => onNavigate('student-academic-record')}>
                <FileText size={14} />
                <span>Academic Record</span>
              </button>
              <button type="button" className="ui-btn ui-btn--secondary" onClick={() => onNavigate('student-cor')}>
                <Printer size={14} />
                <span>View COR</span>
              </button>
            </div>
          </CompactCard>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 2. ENROLLMENT -> REQUEST ENROLLMENT (F79)
  // --------------------------------------------------------------------------
  if (activeTab === 'student-enrollment-request') {
    const handleRequestSubmit = (e) => {
      e.preventDefault();
      submitEnrollmentRequest({
        studentNumber: student.studentNumber,
        termLabel: enrTerm,
        remarks: enrRemarks,
      });
      setEnrRemarks('');
      flashToast('Enrollment request submitted (synthetic preview — awaiting Prompt 03 persistence).');
    };

    return (
      <div className="portal-workspace">
        <PageHeader
          title="Request Enrollment"
          subtitle="Submit a continuing student enrollment request to initiate clearance and evaluation (WF-001B / F79)."
          actions={classificationBadge}
        />
        <PortalSimulationBanner />
        {toast && <div className="portal-toast">{toast}</div>}

        <CompactCard title="New Term Enrollment Request">
          <form className="portal-form-stack" onSubmit={handleRequestSubmit}>
            <div className="portal-kv-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="enr-term-select">Target Academic Term</label>
                <select
                  id="enr-term-select"
                  className="form-select"
                  value={enrTerm}
                  onChange={(e) => setEnrTerm(e.target.value)}
                >
                  <option value="AY 2025–2026 • 1st Semester">AY 2025–2026 • 1st Semester</option>
                  <option value="AY 2024–2025 • 2nd Semester">AY 2024–2025 • 2nd Semester</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="enr-remarks">Optional Remarks</label>
                <input
                  id="enr-remarks"
                  type="text"
                  className="form-input"
                  value={enrRemarks}
                  onChange={(e) => setEnrRemarks(e.target.value)}
                  placeholder="Regular load or schedule note for Registrar/Evaluator"
                />
              </div>
            </div>
            <div className="portal-inline-actions">
              <button type="submit" className="ui-btn ui-btn--primary">
                <Send size={14} />
                <span>Submit Enrollment Request</span>
              </button>
            </div>
          </form>
        </CompactCard>

        <CompactCard title="My Submitted Requests" meta={`${enrRequests.length} record(s)`}>
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Academic Term</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {enrRequests.map((req) => (
                  <tr key={req.id}>
                    <td className="ui-cell-nowrap"><strong>{req.id}</strong></td>
                    <td>{req.termLabel}</td>
                    <td className="ui-cell-nowrap">{req.submittedAt}</td>
                    <td><StatusBadge status="pending" label={req.status} /></td>
                    <td>{req.remarks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CompactCard>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 3. ENROLLMENT -> PROGRESS (F15, F17, F18, F19, F25)
  // --------------------------------------------------------------------------
  if (activeTab === 'student-enrollment-progress') {
    const signatories = ownClearance?.signatories || [];
    const isConfirmed = enrollmentRecord?.enrollmentStatus === 'Officially Enrolled';
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Enrollment Progress"
          subtitle="Track your clearance, physical exam, evaluation, payment, and Registrar confirmation status."
          actions={classificationBadge}
        />
        <PortalReadOnlyNotice text="Read-only own-record progress view. Office clearances, subject confirmation, and enrollment validation are performed exclusively by authorized staff." />

        <ConnectedStepper
          ariaLabel="Continuing student enrollment progress"
          steps={[
            { id: 'req', label: 'Request', status: 'completed' },
            { id: 'clr', label: 'Clearance', status: ownClearance?.overallStatus === 'Cleared' ? 'completed' : 'active' },
            { id: 'eval', label: 'Evaluation', status: latestRecommendation?.status === 'confirmed' ? 'completed' : 'active' },
            { id: 'pay', label: 'Payment', status: activeAssessment?.paidAmount > 0 ? 'completed' : 'upcoming' },
            { id: 'cor', label: 'Confirmed', status: isConfirmed ? 'completed' : 'upcoming' },
          ]}
        />

        <div className="portal-two-col">
          <CompactCard title="Parallel Clearance Status" meta={ownClearance?.overallStatus || 'Cleared'}>
            {signatories.length === 0 ? (
              <EmptyState title="No clearance holds" description="All required offices cleared." />
            ) : (
              <div className="portal-table-wrap">
                <table className="portal-table">
                  <thead>
                    <tr>
                      <th>Office</th>
                      <th>Status</th>
                      <th>Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {signatories.map((sig) => (
                      <tr key={sig.office}>
                        <td><strong>{sig.office}</strong></td>
                        <td>
                          <StatusBadge
                            status={sig.status === 'Cleared' ? 'cleared' : 'hold'}
                            label={sig.status}
                          />
                        </td>
                        <td>{sig.remarks || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CompactCard>

          <CompactCard title="Medical, Evaluation & Confirmation Status">
            <div className="portal-kv-grid">
              <div className="portal-kv-item">
                <span className="portal-kv-label">Physical Examination (F15)</span>
                <span className="portal-kv-value">{student.physicalExamStatus}</span>
              </div>
              <div className="portal-kv-item">
                <span className="portal-kv-label">Subject Load Authority</span>
                <span className="portal-kv-value">
                  {latestRecommendation?.status === 'confirmed'
                    ? `Confirmed by ${latestRecommendation.confirmedBy}`
                    : 'Recommended by Evaluator (Awaiting Registrar Confirmation)'}
                </span>
              </div>
              <div className="portal-kv-item">
                <span className="portal-kv-label">Enrollment Status (F25)</span>
                <span className="portal-kv-value">{enrollmentRecord?.enrollmentStatus || 'Pending Confirmation'}</span>
              </div>
              <div className="portal-kv-item">
                <span className="portal-kv-label">Official COR</span>
                <span className="portal-kv-value">{enrollmentRecord?.coeNumber || 'Pending Confirmation'}</span>
              </div>
            </div>
          </CompactCard>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 4. ENROLLMENT -> ASSESSMENT (F24)
  // --------------------------------------------------------------------------
  if (activeTab === 'student-assessment') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Tuition Assessment"
          subtitle="Own issued tuition and fee assessment breakdown."
          actions={classificationBadge}
        />
        <PortalSimulationBanner />
        <PortalAssessmentView
          assessment={activeAssessment}
          onPayClick={() => onNavigate('student-pay-assessment')}
        />
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 5. ENROLLMENT -> COR (F26)
  // --------------------------------------------------------------------------
  if (activeTab === 'student-cor') {
    const isConfirmed = enrollmentRecord?.enrollmentStatus === 'Officially Enrolled';
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Certificate of Registration (COR)"
          subtitle="Authorized own-record COR printout once officially confirmed by the Registrar."
          actions={
            <div className="portal-inline-actions">
              {classificationBadge}
              {isConfirmed && (
                <button type="button" className="ui-btn ui-btn--primary" onClick={() => window.print()}>
                  <Printer size={14} />
                  <span>Print COR</span>
                </button>
              )}
            </div>
          }
        />
        <PortalSimulationBanner />

        {!isConfirmed ? (
          <EmptyState
            title="COR Not Yet Issued"
            description="Your Certificate of Registration becomes printable after Registrar confirms your enrollment."
          />
        ) : (
          <article className="portal-doc-paper" aria-label="Certificate of Registration">
            <header className="portal-doc-header">
              <img src={crestEmblem} alt="SCMBT Official Crest" className="portal-doc-crest" />
              <div className="portal-doc-school">
                SOUTHWESTERN COLLEGE OF MARITIME,<br />BUSINESS AND TECHNOLOGY
                <small>Office of the Registrar</small>
              </div>
              <div className="portal-doc-type">Certificate of<br />Registration</div>
            </header>

            <div className="portal-kv-grid" style={{ marginBottom: 12 }}>
              <div className="portal-kv-item">
                <span className="portal-kv-label">Student Name</span>
                <span className="portal-kv-value">{student.fullName}</span>
              </div>
              <div className="portal-kv-item">
                <span className="portal-kv-label">Student No. / Control No.</span>
                <span className="portal-kv-value">{student.studentNumber} • {enrollmentRecord.coeNumber}</span>
              </div>
              <div className="portal-kv-item">
                <span className="portal-kv-label">Program &amp; Classification</span>
                <span className="portal-kv-value">{student.program} ({student.studentTrackClassification})</span>
              </div>
              <div className="portal-kv-item">
                <span className="portal-kv-label">Term &amp; Section</span>
                <span className="portal-kv-value">{enrollmentRecord.academicYear} • {enrollmentRecord.semester} • {enrollmentRecord.sectionCode}</span>
              </div>
            </div>

            <PortalScheduleTable subjects={confirmedSubjects} />
            <div className="portal-doc-summary">
              <span>Confirmed Subjects: <strong>{confirmedSubjects.length}</strong></span>
              <span>Total Confirmed Units: <strong>{Number(enrollmentRecord.totalUnits || 0).toFixed(1)}</strong></span>
            </div>
            <footer className="portal-doc-foot">
              Validated by Office of the Registrar • Control Ref: {enrollmentRecord.coeNumber}
            </footer>
          </article>
        )}
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 6. ACADEMICS -> MY SUBJECTS (F21, F27, F28)
  // --------------------------------------------------------------------------
  if (activeTab === 'student-subjects') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="My Confirmed Subjects"
          subtitle="Registrar-confirmed subjects and LMS provisioning status (read-only)."
          actions={classificationBadge}
        />
        <PortalReadOnlyNotice text="Students cannot add, drop, or reassign subjects directly. Evaluator recommends subject loads and Registrar validates and confirms official registration." />

        <CompactCard
          title="LMS & Subject Enrollment Summary"
          meta={student.lmsProvisioningStatus}
          actions={<StatusBadge status="cleared" label="LMS Active (Synthetic)" />}
        >
          <PortalScheduleTable subjects={confirmedSubjects} />
        </CompactCard>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 7. ACADEMICS -> SCHEDULE (F23)
  // --------------------------------------------------------------------------
  if (activeTab === 'student-schedule') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Class Schedule"
          subtitle="Confirmed weekly class schedule validated for zero time conflicts."
          actions={classificationBadge}
        />
        <PortalSimulationBanner />
        <CompactCard title="Confirmed Timetable" meta={enrollmentRecord?.sectionCode || 'Current Term'}>
          <PortalScheduleTable subjects={confirmedSubjects} />
        </CompactCard>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 8. ACADEMICS -> PUBLISHED GRADES (F66, F67, F68)
  // --------------------------------------------------------------------------
  if (activeTab === 'student-grades') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Published Grades"
          subtitle="Own officially published final grades only. Draft and unposted faculty grades are strictly hidden."
          actions={classificationBadge}
        />
        <PortalSimulationBanner
          title="Published-Only Projection"
          message="Unpublished draft grades (e.g., current-term in-progress NAV 102) are filtered out here and will be enforced at the database layer via RLS in Prompt 03."
        />

        <CompactCard title="Published Final Grades" meta={`${publishedGradesFlat.length} published entries`}>
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Term</th>
                  <th>Subject Code</th>
                  <th>Descriptive Title</th>
                  <th className="num">Attempt</th>
                  <th className="num">Final Grade</th>
                  <th className="num">Units</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {publishedGradesFlat.map((g, idx) => (
                  <tr key={`${g.code}-${g.attempt}-${idx}`}>
                    <td className="ui-cell-nowrap">{g.academicYear} • {g.semester}</td>
                    <td className="ui-cell-nowrap"><strong>{g.code}</strong></td>
                    <td>{g.title}</td>
                    <td className="num">#{g.attempt || 1}</td>
                    <td className="num"><strong>{g.grade}</strong></td>
                    <td className="num">{Number(g.units || 0).toFixed(1)}</td>
                    <td>
                      <StatusBadge
                        status={g.gradeStatus === 'Passed' ? 'cleared' : 'hold'}
                        label={g.gradeStatus}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CompactCard>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 9. ACADEMICS -> ACADEMIC RECORD (F80 — VIEW-ONLY, NO PRINT/EXPORT)
  // --------------------------------------------------------------------------
  if (activeTab === 'student-academic-record') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Academic Record"
          subtitle="Transcript-style published academic history (view-only; official transcripts are issued only by the Registrar)."
          actions={classificationBadge}
        />
        <PortalSimulationBanner
          title="Academic Record Preview (Full Viewer Completed in Prompt 05)"
          message="No print or export button is exposed on Student Academic Record. Use Request Official Transcript for certified copies."
        />
        <PortalAcademicRecordPreview
          student={student}
          publishedTerms={publishedTerms}
          onRequestTranscript={() => onNavigate('student-transcript-request')}
        />
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 10. ACADEMICS -> CURRICULUM PROGRESS (F83 / F84)
  // --------------------------------------------------------------------------
  if (activeTab === 'student-curriculum-progress') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Curriculum Progress"
          subtitle="Assigned curriculum checklist with published completion status (includes curriculum-only toggle)."
          actions={classificationBadge}
        />
        <PortalSimulationBanner />
        <PortalCurriculumPreview
          assignedCurriculum={assignedCurriculum}
          publishedGradesFlat={publishedGradesFlat}
          allowProgressMode={true}
          scopeLabel="Assigned Student Curriculum"
        />
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 11. FINANCE -> PAY ASSESSMENT (F86)
  // --------------------------------------------------------------------------
  if (activeTab === 'student-pay-assessment') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Pay Assessment"
          subtitle="Initiate an online checkout session for your issued assessment (no Cashier POS access)."
          actions={classificationBadge}
        />
        <PortalPayAssessmentShell
          assessment={activeAssessment}
          payerLabel={`${student.fullName} (${student.studentNumber})`}
        />
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 12. FINANCE -> STATEMENTS (F45, F46)
  // --------------------------------------------------------------------------
  if (activeTab === 'student-statements') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Statements of Account"
          subtitle="Own issued statements of dues and posted tuition/fee charges."
          actions={classificationBadge}
        />
        <PortalSimulationBanner />
        <PortalAssessmentView
          assessment={activeAssessment}
          onPayClick={() => onNavigate('student-pay-assessment')}
        />
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 13. FINANCE -> PAYMENT HISTORY (F57, F87)
  // --------------------------------------------------------------------------
  if (activeTab === 'student-payment-history') {
    const historyRows = ownReceipts.map((r) => ({
      receiptNumber: r.receiptNumber,
      date: r.issuedDate || '2024-11-26',
      channel: r.paymentMethod || 'Cashier POS',
      referenceNo: r.assessmentNumber,
      amount: r.amountPaid,
      status: 'Verified',
    }));
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Payment History"
          subtitle="Own verified cashier and online gateway settlements."
          actions={classificationBadge}
        />
        <PortalSimulationBanner />
        <CompactCard title="Verified Payments" meta={`${historyRows.length} transaction(s)`}>
          <PortalPaymentHistoryView payments={historyRows} allowReceiptPrint={false} />
        </CompactCard>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 14. FINANCE -> RECEIPTS (F50, F51)
  // --------------------------------------------------------------------------
  if (activeTab === 'student-receipts') {
    const receiptRows = ownReceipts.map((r) => ({
      receiptNumber: r.receiptNumber,
      date: r.issuedDate || '2024-11-26',
      channel: r.paymentMethod || 'Cashier Window',
      referenceNo: r.assessmentNumber,
      amount: r.amountPaid,
      status: 'Issued & Released',
    }));
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Official Receipts"
          subtitle="View and print your own issued official receipts."
          actions={classificationBadge}
        />
        <PortalSimulationBanner />
        <CompactCard title="Issued Official Receipts" meta={`${receiptRows.length} receipt(s)`}>
          <PortalPaymentHistoryView payments={receiptRows} allowReceiptPrint={true} />
        </CompactCard>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 15. FINANCE -> PROMISSORY NOTES (F52, F53)
  // --------------------------------------------------------------------------
  if (activeTab === 'student-promissory-notes') {
    const handleSubmitPn = (e) => {
      e.preventDefault();
      if (!pnReason.trim()) return;
      submitPromissoryNoteRequest({
        studentNumber: student.studentNumber,
        examPeriod: pnPeriod,
        requestedAmount: pnAmount,
        reason: pnReason,
      });
      setPnReason('');
      flashToast('Promissory note request recorded (synthetic — policy criteria & approval authority pending D-04).');
    };

    return (
      <div className="portal-workspace">
        <PageHeader
          title="Promissory Notes"
          subtitle="Submit a promissory note request and monitor evaluation status (WF-003 / F52)."
          actions={classificationBadge}
        />
        <PortalSimulationBanner
          title="Policy-Driven Workflow (Pending Owner Decision D-04)"
          message="Promissory note eligibility thresholds and final approval authority are configured via PROMISSORY_NOTE_POLICY and remain pending owner confirmation (D-04)."
        />
        {toast && <div className="portal-toast">{toast}</div>}

        <CompactCard title="Submit Promissory Note Request">
          <form className="portal-form-stack" onSubmit={handleSubmitPn}>
            <div className="portal-kv-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="pn-period">Examination Period</label>
                <select id="pn-period" className="form-select" value={pnPeriod} onChange={(e) => setPnPeriod(e.target.value)}>
                  <option value="Prelim Examination">Prelim Examination</option>
                  <option value="Midterm Examination">Midterm Examination</option>
                  <option value="Final Examination">Final Examination</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="pn-amount">Requested Deferred Amount (PHP)</label>
                <input
                  id="pn-amount"
                  type="number"
                  min="1"
                  step="0.01"
                  className="form-input"
                  value={pnAmount}
                  onChange={(e) => setPnAmount(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="pn-reason">Reason / Justification</label>
              <input
                id="pn-reason"
                type="text"
                className="form-input"
                value={pnReason}
                onChange={(e) => setPnReason(e.target.value)}
                placeholder="Briefly state your settlement schedule reason"
                required
              />
            </div>
            <div className="portal-inline-actions">
              <button type="submit" className="ui-btn ui-btn--primary">
                <Send size={14} />
                <span>Submit Promissory Note Request</span>
              </button>
            </div>
          </form>
        </CompactCard>

        <CompactCard title="My Promissory Note Requests" meta={`${pnRequests.length} record(s)`}>
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Ref No.</th>
                  <th>Exam Period</th>
                  <th className="num">Amount</th>
                  <th>Submitted</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {pnRequests.map((pn) => (
                  <tr key={pn.id}>
                    <td className="ui-cell-nowrap"><strong>{pn.id}</strong></td>
                    <td>{pn.examPeriod}</td>
                    <td className="num">₱{Number(pn.requestedAmount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                    <td className="ui-cell-nowrap">{pn.submittedAt}</td>
                    <td><StatusBadge status="pending" label={pn.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CompactCard>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 16. FINANCE -> EXAM PERMITS (F55, F56)
  // --------------------------------------------------------------------------
  if (activeTab === 'student-exam-permits') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Examination Permits"
          subtitle="View and print your own issued examination permits and verification status."
          actions={
            <div className="portal-inline-actions">
              {classificationBadge}
              <button type="button" className="ui-btn ui-btn--primary" onClick={() => window.print()}>
                <Printer size={14} />
                <span>Print Exam Permit</span>
              </button>
            </div>
          }
        />
        <PortalSimulationBanner
          title="Policy-Driven Permit Criteria (Pending D-04)"
          message="Permit issuance eligibility rules are read from institutional configuration rather than hardcoded thresholds."
        />

        <CompactCard title="Issued Examination Permits" meta={student.examPermitStatus}>
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Permit Code</th>
                  <th>Term &amp; Period</th>
                  <th>Basis</th>
                  <th>Faculty Verification</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="ui-cell-nowrap"><strong>PRM-2024-0891-P1</strong></td>
                  <td>AY 2024–2025 • 2nd Sem • Prelim</td>
                  <td>Verified Payment (OR-2024-014128)</td>
                  <td>Ready for Professor Check</td>
                  <td><StatusBadge status="cleared" label="Issued" /></td>
                </tr>
              </tbody>
            </table>
          </div>
        </CompactCard>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 17. DOCUMENTS -> TRANSCRIPT REQUEST (F81)
  // --------------------------------------------------------------------------
  if (activeTab === 'student-transcript-request') {
    const handleTrSubmit = (e) => {
      e.preventDefault();
      if (!trPurpose.trim()) return;
      submitTranscriptRequest({
        studentNumber: student.studentNumber,
        purpose: trPurpose,
        remarks: trRemarks,
      });
      setTrPurpose('');
      setTrRemarks('');
      flashToast('Official transcript request submitted to the Registrar (synthetic preview).');
    };

    return (
      <div className="portal-workspace">
        <PageHeader
          title="Request Official Transcript"
          subtitle="Official Transcripts of Records are prepared and issued exclusively by the Office of the Registrar (F81 / F82)."
          actions={classificationBadge}
        />
        <PortalSimulationBanner
          title="Official Document Release Policy (Pending Owner Decision D-05)"
          message="Release channel, document fees, rejection rules, and service deadlines will be driven by approved institutional policy (D-05) and are not hardcoded."
        />
        {toast && <div className="portal-toast">{toast}</div>}

        <CompactCard title="New Official Transcript Request">
          <form className="portal-form-stack" onSubmit={handleTrSubmit}>
            <div className="portal-kv-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="tr-purpose">Purpose</label>
                <input
                  id="tr-purpose"
                  type="text"
                  className="form-input"
                  value={trPurpose}
                  onChange={(e) => setTrPurpose(e.target.value)}
                  placeholder="e.g., Maritime Scholarship, Employment, Transfer"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="tr-remarks">Additional Notes (Optional)</label>
                <input
                  id="tr-remarks"
                  type="text"
                  className="form-input"
                  value={trRemarks}
                  onChange={(e) => setTrRemarks(e.target.value)}
                  placeholder="Recipient or copy instructions"
                />
              </div>
            </div>
            <div className="portal-inline-actions">
              <button type="submit" className="ui-btn ui-btn--primary">
                <Send size={14} />
                <span>Submit Transcript Request</span>
              </button>
              <button type="button" className="ui-btn ui-btn--secondary" onClick={() => onNavigate('student-request-status')}>
                <span>View Request Status</span>
              </button>
            </div>
          </form>
        </CompactCard>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 18. DOCUMENTS -> REQUEST STATUS (F81, F82)
  // --------------------------------------------------------------------------
  if (activeTab === 'student-request-status') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Document Request Status"
          subtitle="Track Registrar processing and release status for official document requests."
          actions={
            <div className="portal-inline-actions">
              {classificationBadge}
              <button type="button" className="ui-btn ui-btn--primary" onClick={() => onNavigate('student-transcript-request')}>
                <span>New Transcript Request</span>
              </button>
            </div>
          }
        />
        <PortalSimulationBanner />

        <CompactCard title="Submitted Document Requests" meta={`${trRequests.length} record(s)`}>
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Document</th>
                  <th>Purpose</th>
                  <th>Requested</th>
                  <th>Release Channel</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {trRequests.map((tr) => (
                  <tr key={tr.id}>
                    <td className="ui-cell-nowrap"><strong>{tr.id}</strong></td>
                    <td>{tr.documentType}</td>
                    <td>{tr.purpose}</td>
                    <td className="ui-cell-nowrap">{tr.requestedAt}</td>
                    <td>{tr.releaseChannel}</td>
                    <td><StatusBadge status="pending" label={tr.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CompactCard>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 19. DOCUMENTS -> SCHOOL ID STATUS (F29)
  // --------------------------------------------------------------------------
  if (activeTab === 'student-school-id') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="School ID Status"
          subtitle="Student Identification Card issuance and term validation tracking (Student Affairs)."
          actions={classificationBadge}
        />
        <PortalSimulationBanner />

        <CompactCard title="Student ID Record" actions={<StatusBadge status="cleared" label="Active" />}>
          <div className="portal-kv-grid">
            <div className="portal-kv-item">
              <span className="portal-kv-label">Student Number</span>
              <span className="portal-kv-value">{student.studentNumber}</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">ID Status</span>
              <span className="portal-kv-value">{student.schoolIdStatus}</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Program &amp; Classification</span>
              <span className="portal-kv-value">{student.program} • {student.studentTrackClassification}</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Issuing Office</span>
              <span className="portal-kv-value">Office of Student Affairs (SA)</span>
            </div>
          </div>
        </CompactCard>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 20. STUDENT PROFILE & PREFERENCES (F02 correction request, F78 preferences)
  // --------------------------------------------------------------------------
  const handleCorrectionSubmit = (e) => {
    e.preventDefault();
    if (!corrValue.trim() || !corrReason.trim()) return;
    submitBiodataCorrectionRequest({
      studentNumber: student.studentNumber,
      fieldName: corrField,
      requestedValue: corrValue,
      reason: corrReason,
    });
    setCorrValue('');
    setCorrReason('');
    flashToast('Biodata correction request queued for Registrar review (synthetic preview).');
  };

  return (
    <div className="portal-workspace">
      <PageHeader
        title="Student Profile & Preferences"
        subtitle="View your official student record, submit biodata correction requests, and manage portal preferences (F02, F78)."
        actions={classificationBadge}
      />
      <PortalSimulationBanner />
      {toast && <div className="portal-toast">{toast}</div>}

      <div className="portal-two-col">
        <CompactCard title="Official Student Identity (Read-Only)" meta="Same account preserved from admission">
          <div className="portal-kv-grid">
            <div className="portal-kv-item">
              <span className="portal-kv-label">Full Name</span>
              <span className="portal-kv-value">{student.fullName}</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Student Number</span>
              <span className="portal-kv-value">{student.studentNumber}</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Account Role</span>
              <span className="portal-kv-value">Student (RBAC)</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Institutional Classification</span>
              <span className="portal-kv-value">{student.studentTrackClassification}</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Program</span>
              <span className="portal-kv-value">{student.program}</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Curriculum Version</span>
              <span className="portal-kv-value">{student.curriculumCode}</span>
            </div>
          </div>
        </CompactCard>

        <CompactCard title="Account Preferences (F78)">
          <div className="portal-form-stack">
            <label className="institutional-check-item">
              <input
                type="checkbox"
                checked={emailNotifications}
                onChange={(e) => {
                  setEmailNotifications(e.target.checked);
                  flashToast('Notification preference updated locally.');
                }}
              />
              <span>Receive email notifications for published grades and assessment statements</span>
            </label>
            <label className="institutional-check-item">
              <input
                type="checkbox"
                checked={smsAlerts}
                onChange={(e) => {
                  setSmsAlerts(e.target.checked);
                  flashToast('SMS preference updated locally.');
                }}
              />
              <span>Receive SMS reminders for enrollment dates and document release</span>
            </label>
          </div>
        </CompactCard>
      </div>

      <CompactCard title="Request Biodata Correction (F02)" meta="Reviewed by Office of the Registrar">
        <form className="portal-form-stack" onSubmit={handleCorrectionSubmit}>
          <div className="portal-kv-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="corr-field">Field to Correct</label>
              <select id="corr-field" className="form-select" value={corrField} onChange={(e) => setCorrField(e.target.value)}>
                <option value="Mobile Number">Mobile Number</option>
                <option value="Home Address">Home Address</option>
                <option value="Emergency Guardian Contact">Emergency Guardian Contact</option>
                <option value="Civil Status">Civil Status</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="corr-val">Requested Value</label>
              <input
                id="corr-val"
                type="text"
                className="form-input"
                value={corrValue}
                onChange={(e) => setCorrValue(e.target.value)}
                placeholder="Enter corrected detail"
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="corr-reason">Reason</label>
            <input
              id="corr-reason"
              type="text"
              className="form-input"
              value={corrReason}
              onChange={(e) => setCorrReason(e.target.value)}
              placeholder="Explain why this record requires update"
              required
            />
          </div>
          <div className="portal-inline-actions">
            <button type="submit" className="ui-btn ui-btn--primary">
              <CheckCircle2 size={14} />
              <span>Submit Correction Request</span>
            </button>
          </div>
        </form>

        {correctionRequests.length > 0 && (
          <div className="portal-table-wrap" style={{ marginTop: 12 }}>
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Ref</th>
                  <th>Field</th>
                  <th>Requested Value</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {correctionRequests.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.id}</strong></td>
                    <td>{c.fieldName}</td>
                    <td>{c.requestedValue}</td>
                    <td><StatusBadge status="pending" label={c.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CompactCard>
    </div>
  );
}
