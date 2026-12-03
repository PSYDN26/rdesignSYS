import React, { useState, useEffect, useMemo } from 'react';
import {
  Anchor,
  UploadCloud,
  CheckCircle2,
  CreditCard,
  ClipboardCheck,
  FileText,
  Compass,
} from 'lucide-react';
import {
  getApplicantRequirements,
  subscribeApplicantRequirements,
  uploadApplicantRequirement,
} from '../../data/examMockData';
import { getApplicantPortalProjection } from '../../services/portalDomainService';
import { PageHeader, CompactCard, MetricCard } from '../ui/UIPrimitives';
import ConnectedStepper from '../ui/ConnectedStepper';
import StatusBadge from '../ui/StatusBadge';
import StudentProfileForm from '../StudentProfileForm';
import ApplicantExamRunner from '../ApplicantExamRunner';
import ApplicantReferralSlip from '../ApplicantReferralSlip';
import {
  PortalSimulationBanner,
  PortalScheduleTable,
  PortalAssessmentView,
  PortalPayAssessmentShell,
  PortalPaymentHistoryView,
  PortalCurriculumPreview,
  PortalReadOnlyNotice,
} from './PortalSharedComponents';
import './portal.css';

export default function ApplicantPortalViews({ activeTab, onNavigate }) {
  const projection = useMemo(() => getApplicantPortalProjection(), []);
  const { applicant, activeRun, publishedCurricula } = projection;

  const [biodataStep, setBiodataStep] = useState(1);
  const [requirements, setRequirements] = useState(getApplicantRequirements());
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const unsub = subscribeApplicantRequirements(setRequirements);
    return () => unsub();
  }, []);

  const flashToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const trackBadge = (
    <span className="portal-classification-pill" title="Intended Maritime Program Classification">
      <Anchor size={12} />
      <span>{applicant.intendedTrackClassification} Track</span>
    </span>
  );

  // --------------------------------------------------------------------------
  // 1. APPLICANT DASHBOARD
  // --------------------------------------------------------------------------
  if (activeTab === 'applicant-dashboard') {
    const submittedCount = requirements.filter((r) => r.submitted).length;
    return (
      <div className="portal-workspace">
        <PageHeader
          title={`Welcome, ${applicant.fullName}`}
          subtitle={`${applicant.applicantNumber} • ${applicant.intendedProgram} • ${applicant.admissionTerm}`}
          actions={trackBadge}
        />
        <PortalSimulationBanner />

        <div className="portal-metrics-grid">
          <MetricCard
            label="Application Status"
            value="Verified"
            tone="success"
            meta="Ready for confirmation"
          />
          <MetricCard
            label="Entrance Exam"
            value="Passed"
            tone="success"
            meta={`Attempt #${applicant.examOutcome.attemptNumber}`}
          />
          <MetricCard
            label="Requirements"
            value={`${submittedCount} / ${requirements.length}`}
            tone={submittedCount === requirements.length ? 'success' : 'warning'}
            meta="Uploaded documents"
          />
          <MetricCard
            label="Assessment Balance"
            value={`₱${Number(applicant.assessment.balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
            tone="warning"
            meta={applicant.assessment.assessmentNumber}
          />
        </div>

        <div className="portal-two-col">
          <CompactCard
            title="Published Enrollment Dates & Account Path"
            meta={activeRun ? `${activeRun.academicYear} • ${activeRun.semester}` : applicant.admissionTerm}
          >
            <div className="portal-kv-grid">
              <div className="portal-kv-item">
                <span className="portal-kv-label">Enrollment Dates (F40)</span>
                <span className="portal-kv-value">
                  {activeRun ? `${activeRun.startDate} to ${activeRun.endDate}` : 'TBA by Registrar'}
                </span>
              </div>
              <div className="portal-kv-item">
                <span className="portal-kv-label">Account Conversion (F85)</span>
                <span className="portal-kv-value">Converts to Student on Registrar confirmation</span>
              </div>
              <div className="portal-kv-item">
                <span className="portal-kv-label">Physical Examination</span>
                <span className="portal-kv-value">{applicant.physicalExamStatus}</span>
              </div>
              <div className="portal-kv-item">
                <span className="portal-kv-label">Aptitude Disposition</span>
                <span className="portal-kv-value">{applicant.aptitudeAppointment.status}</span>
              </div>
            </div>
          </CompactCard>

          <CompactCard title="Quick Applicant Actions" meta="Own application self-service">
            <div className="portal-inline-actions">
              <button type="button" className="ui-btn ui-btn--primary" onClick={() => onNavigate('applicant-biodata')}>
                <FileText size={14} />
                <span>Edit Biodata</span>
              </button>
              <button type="button" className="ui-btn ui-btn--secondary" onClick={() => onNavigate('applicant-take-exam')}>
                <ClipboardCheck size={14} />
                <span>Take Exam</span>
              </button>
              <button type="button" className="ui-btn ui-btn--secondary" onClick={() => onNavigate('applicant-pay-assessment')}>
                <CreditCard size={14} />
                <span>Pay Assessment</span>
              </button>
              <button type="button" className="ui-btn ui-btn--secondary" onClick={() => onNavigate('applicant-curricula')}>
                <Compass size={14} />
                <span>Published Curricula</span>
              </button>
            </div>
          </CompactCard>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 2. APPLICATION -> BIODATA (F02 — reuses shared StudentProfileForm)
  // --------------------------------------------------------------------------
  if (activeTab === 'applicant-biodata') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Applicant Biodata Form"
          subtitle="Complete and maintain your 5-step Philippine standard admission biodata (F02)."
          actions={trackBadge}
        />
        <StudentProfileForm
          currentStep={biodataStep}
          onStepChange={setBiodataStep}
          onSaveSuccess={() => onNavigate('applicant-status')}
        />
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 3. APPLICATION -> REQUIREMENTS (F03)
  // --------------------------------------------------------------------------
  if (activeTab === 'applicant-requirements') {
    const handleUpload = (doc) => {
      uploadApplicantRequirement(doc.code);
      flashToast(`Uploaded "${doc.label}" (simulated — private object storage connected in Prompt 03).`);
    };

    return (
      <div className="portal-workspace">
        <PageHeader
          title="Admission Requirements"
          subtitle="Upload required documents for Registrar verification (F03)."
          actions={trackBadge}
        />
        <PortalSimulationBanner />
        {toast && <div className="portal-toast">{toast}</div>}

        <CompactCard title="Required Admission Documents" meta={`${requirements.filter((r) => r.submitted).length} of ${requirements.length} submitted`}>
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Document</th>
                  <th>Requirement</th>
                  <th>Status</th>
                  <th className="num">Action</th>
                </tr>
              </thead>
              <tbody>
                {requirements.map((doc) => (
                  <tr key={doc.code}>
                    <td><strong>{doc.label}</strong></td>
                    <td>{doc.required ? 'Required' : 'Optional'}</td>
                    <td>
                      <StatusBadge
                        status={doc.submitted ? 'cleared' : 'pending'}
                        label={doc.submitted ? 'Submitted' : 'Pending Upload'}
                      />
                    </td>
                    <td className="num">
                      <button
                        type="button"
                        className="ui-btn ui-btn--secondary"
                        onClick={() => handleUpload(doc)}
                      >
                        <UploadCloud size={13} />
                        <span>{doc.submitted ? 'Replace' : 'Upload'}</span>
                      </button>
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
  // 4. APPLICATION -> STATUS (F01, F14, F15)
  // --------------------------------------------------------------------------
  if (activeTab === 'applicant-status') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Application Status"
          subtitle="Track your admission acceptance, requirements evaluation, and physical examination clearance."
          actions={trackBadge}
        />
        <PortalSimulationBanner />

        <ConnectedStepper
          ariaLabel="Applicant admission progress"
          steps={[
            { id: 'reg', label: 'Registered', status: 'completed' },
            { id: 'exam', label: 'Entrance Exam', status: 'completed' },
            { id: 'med', label: 'Physical Exam', status: 'completed' },
            { id: 'req', label: 'Requirements', status: 'completed' },
            { id: 'enr', label: 'Enrollment', status: 'active' },
          ]}
        />

        <CompactCard title="Admission Review Summary">
          <div className="portal-kv-grid">
            <div className="portal-kv-item">
              <span className="portal-kv-label">Applicant Number</span>
              <span className="portal-kv-value">{applicant.applicantNumber}</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Overall Status (F14)</span>
              <span className="portal-kv-value">{applicant.applicationStatus}</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Physical Examination (F15)</span>
              <span className="portal-kv-value">{applicant.physicalExamStatus}</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Account Identity Preservation (F85)</span>
              <span className="portal-kv-value">{applicant.accountConversionNote}</span>
            </div>
          </div>
        </CompactCard>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 5. ENTRANCE EXAM -> TAKE EXAM (F07)
  // --------------------------------------------------------------------------
  if (activeTab === 'applicant-take-exam') {
    return (
      <div className="portal-workspace">
        <PortalSimulationBanner
          title="Applicant Portal Exam Runner (Synthetic)"
          message="In Prompt 03, exam scoring executes strictly server-side against RLS-locked exam_answer_keys (zero answer keys shipped to browser)."
        />
        <ApplicantExamRunner
          onNavigateToReferral={() => onNavigate('applicant-referral-slip')}
          onNavigateToCourseSelection={() => onNavigate('applicant-exam-results')}
          onBackToExamBank={() => onNavigate('applicant-dashboard')}
        />
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 6. ENTRANCE EXAM -> RESULTS (F08)
  // --------------------------------------------------------------------------
  if (activeTab === 'applicant-exam-results') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Entrance Exam Results"
          subtitle="Own released entrance examination outcome (F08)."
          actions={trackBadge}
        />
        <PortalSimulationBanner />

        <CompactCard
          title={applicant.examOutcome.examTitle}
          meta={`Released ${applicant.examOutcome.releasedAt}`}
          actions={<StatusBadge status="cleared" label={applicant.examOutcome.status} />}
        >
          <div className="portal-kv-grid">
            <div className="portal-kv-item">
              <span className="portal-kv-label">Applicant</span>
              <span className="portal-kv-value">{applicant.fullName} ({applicant.applicantNumber})</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Attempt</span>
              <span className="portal-kv-value">Attempt #{applicant.examOutcome.attemptNumber}</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Released Standing</span>
              <span className="portal-kv-value">{applicant.examOutcome.overallStanding}</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Next Step</span>
              <span className="portal-kv-value">Proceed to Enrollment Progress &amp; Assessment</span>
            </div>
          </div>
        </CompactCard>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 7. ENTRANCE EXAM -> REFERRAL SLIP (F09)
  // --------------------------------------------------------------------------
  if (activeTab === 'applicant-referral-slip') {
    return (
      <div className="portal-workspace">
        <ApplicantReferralSlip onBackToExam={() => onNavigate('applicant-take-exam')} />
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 8. ENTRANCE EXAM -> APTITUDE SCHEDULE (F10, F11 released disposition only)
  // --------------------------------------------------------------------------
  if (activeTab === 'applicant-aptitude-schedule') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Aptitude Schedule & Disposition"
          subtitle="Own scheduled appointment and released disposition only (F10 / F11)."
          actions={trackBadge}
        />
        <PortalReadOnlyNotice text="Confidentiality boundary: Internal psychological evaluations and RPM clinical narratives are never exposed in the Applicant Portal." />

        <CompactCard
          title="Guidance Aptitude Appointment"
          actions={<StatusBadge status="cleared" label="Qualified" />}
        >
          <div className="portal-kv-grid">
            <div className="portal-kv-item">
              <span className="portal-kv-label">Appointment Schedule</span>
              <span className="portal-kv-value">{applicant.aptitudeAppointment.scheduledDate}</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Venue</span>
              <span className="portal-kv-value">{applicant.aptitudeAppointment.venue}</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Released Disposition</span>
              <span className="portal-kv-value">{applicant.aptitudeAppointment.status}</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Privacy Notice</span>
              <span className="portal-kv-value">{applicant.aptitudeAppointment.note}</span>
            </div>
          </div>
        </CompactCard>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 9. ENROLLMENT -> PROGRESS (F25, F85)
  // --------------------------------------------------------------------------
  if (activeTab === 'applicant-enrollment-progress') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Enrollment Progress"
          subtitle="Track your new-student enrollment steps toward Registrar confirmation and Student account conversion (WF-001A / F85)."
          actions={trackBadge}
        />
        <PortalReadOnlyNotice text="Evaluator recommends initial subjects and sections; Registrar validates and confirms official enrollment. Your same account automatically becomes a Student account upon Registrar confirmation." />

        <ConnectedStepper
          ariaLabel="New student enrollment progress"
          steps={[
            { id: 'eval', label: 'Subject Load', status: 'completed' },
            { id: 'asm', label: 'Assessment', status: 'completed' },
            { id: 'pay', label: 'Payment', status: 'active' },
            { id: 'conf', label: 'Registrar Confirm', status: 'upcoming' },
            { id: 'stu', label: 'Student Account', status: 'upcoming' },
          ]}
        />

        <CompactCard title="Enrollment Milestone Details">
          <div className="portal-kv-grid">
            <div className="portal-kv-item">
              <span className="portal-kv-label">Confirmed Subject Load</span>
              <span className="portal-kv-value">{applicant.confirmedSubjects.length} subjects (Registrar validated)</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Assessment Status</span>
              <span className="portal-kv-value">{applicant.assessment.status} ({applicant.assessment.assessmentNumber})</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Payment Condition (Pending D-03)</span>
              <span className="portal-kv-value">Configured via institutional TUITION_POLICY</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Account Conversion (F85)</span>
              <span className="portal-kv-value">Atomic Applicant → Student conversion on Registrar confirmation</span>
            </div>
          </div>
        </CompactCard>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 10. ENROLLMENT -> CONFIRMED SUBJECTS (F21, F22 — READ-ONLY)
  // --------------------------------------------------------------------------
  if (activeTab === 'applicant-confirmed-subjects') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Confirmed Subjects"
          subtitle="Registrar-confirmed initial subjects and assigned section (read-only)."
          actions={trackBadge}
        />
        <PortalReadOnlyNotice text="Applicants cannot add, remove, or assign subjects. Evaluator recommends and Registrar confirms all subject loads." />

        <CompactCard title="Confirmed Initial Load" meta={applicant.intendedProgram}>
          <PortalScheduleTable subjects={applicant.confirmedSubjects} />
        </CompactCard>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 11. ENROLLMENT -> SCHEDULE (F23)
  // --------------------------------------------------------------------------
  if (activeTab === 'applicant-schedule') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Confirmed Class Schedule"
          subtitle="Conflict-checked schedule for your Registrar-confirmed subjects."
          actions={trackBadge}
        />
        <PortalSimulationBanner />
        <CompactCard title="Confirmed Schedule" meta={applicant.admissionTerm}>
          <PortalScheduleTable subjects={applicant.confirmedSubjects} />
        </CompactCard>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 12. ENROLLMENT -> ASSESSMENT (F24)
  // --------------------------------------------------------------------------
  if (activeTab === 'applicant-assessment') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Enrollment Assessment"
          subtitle="Own issued tuition and fee assessment breakdown."
          actions={trackBadge}
        />
        <PortalSimulationBanner />
        <PortalAssessmentView
          assessment={applicant.assessment}
          onPayClick={() => onNavigate('applicant-pay-assessment')}
        />
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 13. ENROLLMENT -> PAY ASSESSMENT (F86)
  // --------------------------------------------------------------------------
  if (activeTab === 'applicant-pay-assessment') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Pay Assessment"
          subtitle="Provider-neutral online payment checkout for your issued assessment (no Cashier POS controls)."
          actions={trackBadge}
        />
        <PortalPayAssessmentShell
          assessment={applicant.assessment}
          payerLabel={`${applicant.fullName} (${applicant.applicantNumber})`}
        />
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 14. ENROLLMENT -> PAYMENT HISTORY & RECEIPTS (F50, F57, F87)
  // --------------------------------------------------------------------------
  if (activeTab === 'applicant-payment-history') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Payment History & Receipts"
          subtitle="Own verified payments and official receipt access (02-portal-navigation.md)."
          actions={trackBadge}
        />
        <PortalSimulationBanner />
        <CompactCard title="Verified Payments & Issued Receipts" meta={`${applicant.paymentHistory.length} transaction(s)`}>
          <PortalPaymentHistoryView payments={applicant.paymentHistory} allowReceiptPrint={true} />
        </CompactCard>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 15. PROGRAMS -> PUBLISHED CURRICULA (F83 — CURRICULUM-ONLY MODE)
  // --------------------------------------------------------------------------
  if (activeTab === 'applicant-curricula') {
    return (
      <div className="portal-workspace">
        <PageHeader
          title="Published Program Curricula"
          subtitle="Browse official published SCMBT degree program curricula (curriculum-only mode)."
          actions={trackBadge}
        />
        <PortalSimulationBanner />
        <PortalCurriculumPreview
          curricula={publishedCurricula}
          allowProgressMode={false}
          scopeLabel="Published Program Curriculum"
        />
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 16. APPLICANT PROFILE & PREFERENCES (F78)
  // --------------------------------------------------------------------------
  return (
    <div className="portal-workspace">
      <PageHeader
        title="Applicant Account & Preferences"
        subtitle="Manage your applicant account preferences (same account converts to Student upon confirmation)."
        actions={trackBadge}
      />
      <PortalSimulationBanner />
      {toast && <div className="portal-toast">{toast}</div>}

      <div className="portal-two-col">
        <CompactCard title="Account Identity">
          <div className="portal-kv-grid">
            <div className="portal-kv-item">
              <span className="portal-kv-label">Full Name</span>
              <span className="portal-kv-value">{applicant.fullName}</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Applicant No.</span>
              <span className="portal-kv-value">{applicant.applicantNumber}</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Account Role</span>
              <span className="portal-kv-value">Applicant (RBAC)</span>
            </div>
            <div className="portal-kv-item">
              <span className="portal-kv-label">Intended Classification</span>
              <span className="portal-kv-value">{applicant.intendedTrackClassification}</span>
            </div>
          </div>
        </CompactCard>

        <CompactCard title="Notification Preferences (F78)">
          <div className="portal-form-stack">
            <label className="institutional-check-item">
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => {
                  setEmailAlerts(e.target.checked);
                  flashToast('Notification preference updated locally.');
                }}
              />
              <span>Email me when entrance exam results, aptitude schedules, or enrollment confirmation are posted</span>
            </label>
            <div className="portal-inline-actions">
              <button type="button" className="ui-btn ui-btn--secondary" onClick={() => onNavigate('applicant-biodata')}>
                <CheckCircle2 size={14} />
                <span>Open 5-Step Biodata Form</span>
              </button>
            </div>
          </div>
        </CompactCard>
      </div>
    </div>
  );
}
