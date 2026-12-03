import React, { useState, useEffect, useMemo } from 'react';
import {
  UserCheck,
  FileCheck2,
  Stethoscope,
  ClipboardList,
  CheckCircle2,
  XCircle,
  Lock,
} from 'lucide-react';
import { PageHeader } from './ui/UIPrimitives';
import StatusBadge from './ui/StatusBadge';
import {
  getApplicantReviews,
  updateApplicantDocumentStatus,
  updateApplicantDisposition,
  updateApplicantPhysicalExam,
  getContinuingEnrollmentQueue,
  updateContinuingRequestStatus,
  subscribeClientWorkflowStore,
} from '../services/clientWorkflowStore';
import './CR001CR002Workspaces.css';

function computeBmi(heightCm, weightKg) {
  const h = Number(heightCm) / 100;
  const w = Number(weightKg);
  if (!h || !w) return { bmi: '—', category: 'Incomplete' };
  const val = w / (h * h);
  let category = 'Normal';
  if (val < 18.5) category = 'Underweight';
  else if (val >= 25 && val < 30) category = 'Overweight';
  else if (val >= 30) category = 'Obese';
  return { bmi: val.toFixed(1), category };
}

export default function RegistrarAdmissionsReview() {
  const [tick, setTick] = useState(0);
  const [activeTab, setActiveTab] = useState('applicants'); // 'applicants' | 'physical_exam' | 'continuing_queue'
  const [selectedApplicantId, setSelectedApplicantId] = useState('APP-2026-00412');
  const [rejectionNotes, setRejectionNotes] = useState({});
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    return subscribeClientWorkflowStore(() => setTick((t) => t + 1));
  }, []);

  const applicants = useMemo(() => {
    void tick;
    return getApplicantReviews();
  }, [tick]);

  const continuingQueue = useMemo(() => {
    void tick;
    return getContinuingEnrollmentQueue();
  }, [tick]);

  const selectedApplicant =
    applicants.find((a) => a.id === selectedApplicantId) || applicants[0];

  const [examForm, setExamForm] = useState(() => ({
    heightCm: selectedApplicant.physicalExam.heightCm,
    weightKg: selectedApplicant.physicalExam.weightKg,
    bloodPressure: selectedApplicant.physicalExam.bloodPressure,
    ishiharaResult: selectedApplicant.physicalExam.ishiharaResult,
    medicalClearance: selectedApplicant.physicalExam.medicalClearance,
    clinicalNotesRestricted: selectedApplicant.physicalExam.clinicalNotesRestricted,
  }));

  const handleSelectApplicant = (app) => {
    setSelectedApplicantId(app.id);
    setExamForm({ ...app.physicalExam });
    setNotice(null);
  };

  const handleDocDecision = (docCode, status) => {
    const remark =
      status === 'Rejected'
        ? rejectionNotes[docCode] || 'Incomplete / unclear document scan — re-upload required'
        : 'Verified against original submission';
    updateApplicantDocumentStatus(selectedApplicant.id, docCode, status, remark);
    setNotice(`Document ${docCode} marked ${status} for ${selectedApplicant.fullName}.`);
  };

  const handleSavePhysicalExam = (e) => {
    e.preventDefault();
    updateApplicantPhysicalExam(selectedApplicant.id, {
      ...examForm,
      heightCm: Number(examForm.heightCm),
      weightKg: Number(examForm.weightKg),
      examinedBy: 'Dr. L. Magbanua, MD (Clinic — CLN Preview)',
    });
    setNotice(`Saved Physical Examination & Medical Clearance status (${examForm.medicalClearance}) for ${selectedApplicant.fullName}.`);
  };

  const bmiData = computeBmi(examForm.heightCm, examForm.weightKg);

  return (
    <div className="navis-workspace-shell" data-testid="registrar-admissions-review">
      <PageHeader
        title="Admissions Review, Medical Clearance & Enrollment Requests"
        subtitle="Registrar applicant evaluation (F01–F03, F14), Clinic physical exam/BMI preview (F15), and continuing student enrollment requests (F79)."
      />

      <div className="navis-pill-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'applicants'}
          className={`navis-pill-tab ${activeTab === 'applicants' ? 'active' : ''}`}
          onClick={() => setActiveTab('applicants')}
        >
          <FileCheck2 size={14} />
          <span>Applicant Review &amp; Documents ({applicants.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'physical_exam'}
          className={`navis-pill-tab ${activeTab === 'physical_exam' ? 'active' : ''}`}
          onClick={() => setActiveTab('physical_exam')}
        >
          <Stethoscope size={14} />
          <span>Physical Exam &amp; BMI (CLN Preview)</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'continuing_queue'}
          className={`navis-pill-tab ${activeTab === 'continuing_queue' ? 'active' : ''}`}
          onClick={() => setActiveTab('continuing_queue')}
        >
          <ClipboardList size={14} />
          <span>Continuing Student Requests ({continuingQueue.length})</span>
        </button>
      </div>

      {notice && (
        <div className="navis-banner-success" role="status">
          <CheckCircle2 size={15} />
          <span>{notice}</span>
        </div>
      )}

      {/* TAB 1: REGISTRAR APPLICANT & DOCUMENT REVIEW (F01, F02, F03, F14) */}
      {activeTab === 'applicants' && (
        <div className="navis-split-layout">
          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <UserCheck size={15} />
                <span>Applicants Queue</span>
              </h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {applicants.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  className={`navis-roster-item ${app.id === selectedApplicant.id ? 'active' : ''}`}
                  onClick={() => handleSelectApplicant(app)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ color: '#042a4e', fontSize: '13px' }}>{app.fullName}</strong>
                    <StatusBadge
                      status={app.overallStatus === 'Accepted' ? 'cleared' : app.overallStatus === 'For Revision' ? 'hold' : 'pending'}
                      label={app.overallStatus}
                    />
                  </div>
                  <div style={{ fontSize: '12px', color: '#475569' }}>{app.id} • {app.program}</div>
                  <div style={{ fontSize: '11.5px', color: '#64748b' }}>Medical: {app.physicalExam.medicalClearance}</div>
                </button>
              ))}
            </div>
          </section>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>
            <section className="navis-card">
              <div className="navis-card-header">
                <h2 className="navis-card-title">Biodata &amp; Eligibility Snapshot — {selectedApplicant.fullName}</h2>
                <StatusBadge status="info" label={selectedApplicant.classification} />
              </div>
              <div className="navis-grid-4">
                <div className="navis-kpi-box">
                  <span className="navis-kpi-label">Entrance Exam (F08)</span>
                  <span className="navis-kpi-value" style={{ fontSize: '14px' }}>{selectedApplicant.examScore}</span>
                </div>
                <div className="navis-kpi-box">
                  <span className="navis-kpi-label">Aptitude (F11)</span>
                  <span className="navis-kpi-value" style={{ fontSize: '13px' }}>{selectedApplicant.aptitudeDisposition}</span>
                </div>
                <div className="navis-kpi-box">
                  <span className="navis-kpi-label">Medical Eligibility (F15)</span>
                  <span className="navis-kpi-value" style={{ fontSize: '13px' }}>{selectedApplicant.physicalExam.medicalClearance}</span>
                </div>
                <div className="navis-kpi-box">
                  <span className="navis-kpi-label">Biodata (F02)</span>
                  <span className="navis-kpi-value" style={{ fontSize: '14px' }}>{selectedApplicant.biodataComplete ? 'Complete' : 'Incomplete'}</span>
                </div>
              </div>
              <div style={{ fontSize: '12.5px', color: '#475569' }}>
                <strong>Previous School:</strong> {selectedApplicant.previousSchool} &bull; <strong>Contact:</strong> {selectedApplicant.mobile} &bull; {selectedApplicant.email}
              </div>
            </section>

            <section className="navis-card">
              <div className="navis-card-header">
                <h2 className="navis-card-title">Documentary Requirements Evaluation (F03 / F14)</h2>
                <div className="navis-inline-actions">
                  <button
                    type="button"
                    className="ui-btn ui-btn--primary ui-btn--sm"
                    onClick={() => {
                      updateApplicantDisposition(selectedApplicant.id, 'Accepted');
                      setNotice(`Applicant ${selectedApplicant.fullName} marked Accepted for subject loading.`);
                    }}
                  >
                    <CheckCircle2 size={14} />
                    <span>Approve Admission</span>
                  </button>
                  <button
                    type="button"
                    className="ui-btn ui-btn--outline ui-btn--sm"
                    onClick={() => {
                      updateApplicantDisposition(selectedApplicant.id, 'For Revision');
                      setNotice(`Applicant ${selectedApplicant.fullName} returned For Revision.`);
                    }}
                  >
                    Return For Revision
                  </button>
                </div>
              </div>

              <div className="navis-table-wrap">
                <table className="navis-table">
                  <thead>
                    <tr>
                      <th>Document</th>
                      <th>Status</th>
                      <th>Evaluation Remark</th>
                      <th>Decision</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedApplicant.documents.map((doc) => (
                      <tr key={doc.code}>
                        <td>
                          <strong>{doc.label}</strong>
                          <div style={{ fontSize: '11.5px', color: '#64748b' }}>Code: {doc.code} • Submitted</div>
                        </td>
                        <td>
                          <StatusBadge
                            status={doc.status === 'Verified' ? 'cleared' : doc.status === 'Rejected' ? 'hold' : 'pending'}
                            label={doc.status}
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            className="navis-input"
                            style={{ height: '32px' }}
                            placeholder={doc.remark || 'Add verification / rejection remark...'}
                            value={rejectionNotes[doc.code] ?? doc.remark}
                            onChange={(e) =>
                              setRejectionNotes((prev) => ({ ...prev, [doc.code]: e.target.value }))
                            }
                          />
                        </td>
                        <td>
                          <div className="navis-inline-actions" style={{ flexWrap: 'nowrap' }}>
                            <button
                              type="button"
                              className="ui-btn ui-btn--secondary ui-btn--sm"
                              onClick={() => handleDocDecision(doc.code, 'Verified')}
                            >
                              <CheckCircle2 size={13} />
                              <span>Accept</span>
                            </button>
                            <button
                              type="button"
                              className="ui-btn ui-btn--outline ui-btn--sm"
                              onClick={() => handleDocDecision(doc.code, 'Rejected')}
                            >
                              <XCircle size={13} color="#dc2626" />
                              <span>Reject</span>
                            </button>
                          </div>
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

      {/* TAB 2: PHYSICAL EXAMINATION & BMI (F15 — DESIGN-REVIEW PREVIEW FOR DEFERRED CLN ROLE) */}
      {activeTab === 'physical_exam' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="navis-banner-warning">
            <Lock size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
            <div>
              <strong>Design-Review Preview — Clinic / Medical Officer (Deferred Role `CLN`, Pending D-01 Activation):</strong> Clinical measurements & medical notes are strictly segregated in `student_medical_records` under `CLN` RLS. Registrar and Applicant portals see <strong>eligibility status only</strong> (never restricted clinical notes).
            </div>
          </div>

          <form onSubmit={handleSavePhysicalExam} className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <Stethoscope size={15} />
                <span>Physical Examination &amp; BMI Recording — {selectedApplicant.fullName} ({selectedApplicant.id})</span>
              </h2>
              <select
                aria-label="Select Applicant for Physical Exam"
                className="navis-select"
                style={{ width: 'auto', minWidth: '240px' }}
                value={selectedApplicant.id}
                onChange={(e) => {
                  const found = applicants.find((a) => a.id === e.target.value);
                  if (found) handleSelectApplicant(found);
                }}
              >
                {applicants.map((a) => (
                  <option key={a.id} value={a.id}>{a.id} — {a.fullName}</option>
                ))}
              </select>
            </div>

            <div className="navis-grid-4">
              <div className="navis-field">
                <label htmlFor="pe-height">Height (cm) *</label>
                <input
                  id="pe-height"
                  type="number"
                  step="0.5"
                  className="navis-input"
                  value={examForm.heightCm}
                  onChange={(e) => setExamForm({ ...examForm, heightCm: e.target.value })}
                  required
                />
              </div>
              <div className="navis-field">
                <label htmlFor="pe-weight">Weight (kg) *</label>
                <input
                  id="pe-weight"
                  type="number"
                  step="0.5"
                  className="navis-input"
                  value={examForm.weightKg}
                  onChange={(e) => setExamForm({ ...examForm, weightKg: e.target.value })}
                  required
                />
              </div>
              <div className="navis-kpi-box">
                <span className="navis-kpi-label">Auto-Calculated BMI</span>
                <span className="navis-kpi-value" style={{ fontSize: '16px' }}>{bmiData.bmi} ({bmiData.category})</span>
              </div>
              <div className="navis-field">
                <label htmlFor="pe-bp">Blood Pressure</label>
                <input
                  id="pe-bp"
                  type="text"
                  className="navis-input"
                  value={examForm.bloodPressure}
                  onChange={(e) => setExamForm({ ...examForm, bloodPressure: e.target.value })}
                />
              </div>
            </div>

            <div className="navis-grid-3">
              <div className="navis-field">
                <label htmlFor="pe-ishihara">Color Vision / Ishihara (Maritime STCW)</label>
                <select
                  id="pe-ishihara"
                  className="navis-select"
                  value={examForm.ishiharaResult}
                  onChange={(e) => setExamForm({ ...examForm, ishiharaResult: e.target.value })}
                >
                  <option value="Normal Color Vision">Normal Color Vision</option>
                  <option value="Deficiency Detected (Non-Maritime Only)">Deficiency Detected (Non-Maritime Only)</option>
                  <option value="Pending Clinic Verification">Pending Clinic Verification</option>
                  <option value="Not Required (Non-Maritime)">Not Required (Non-Maritime)</option>
                </select>
              </div>
              <div className="navis-field">
                <label htmlFor="pe-clearance">Medical Clearance Eligibility (Exposed to Registrar)</label>
                <select
                  id="pe-clearance"
                  className="navis-select"
                  value={examForm.medicalClearance}
                  onChange={(e) => setExamForm({ ...examForm, medicalClearance: e.target.value })}
                >
                  <option value="Fit for Maritime Enrollment">Fit for Maritime Enrollment</option>
                  <option value="Fit for Enrollment">Fit for Enrollment (Non-Maritime)</option>
                  <option value="Pending Clearance">Pending Clearance</option>
                  <option value="Deferred — Follow-Up Required">Deferred — Follow-Up Required</option>
                  <option value="Unfit for Maritime Deck/Engine">Unfit for Maritime Deck/Engine</option>
                </select>
              </div>
              <div className="navis-field">
                <label htmlFor="pe-notes">Restricted Clinical Remarks (`CLN` Only)</label>
                <input
                  id="pe-notes"
                  type="text"
                  className="navis-input"
                  value={examForm.clinicalNotesRestricted}
                  onChange={(e) => setExamForm({ ...examForm, clinicalNotesRestricted: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="ui-btn ui-btn--primary">
                <CheckCircle2 size={14} />
                <span>Record Physical Exam &amp; Update Eligibility</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: CONTINUING STUDENT ENROLLMENT REQUEST QUEUE (F79) */}
      {activeTab === 'continuing_queue' && (
        <section className="navis-card">
          <div className="navis-card-header">
            <h2 className="navis-card-title">
              <ClipboardList size={15} />
              <span>Continuing Student Enrollment Requests (F79)</span>
            </h2>
            <span className="navis-card-meta">Synced with Student Portal &ldquo;Request Enrollment&rdquo;</span>
          </div>

          <div className="navis-table-wrap">
            <table className="navis-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Student</th>
                  <th>Term</th>
                  <th>Clearance</th>
                  <th>Medical</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {continuingQueue.map((req) => (
                  <tr key={req.id}>
                    <td><strong>{req.id}</strong></td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{req.studentName}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748b' }}>{req.studentNumber} • {req.program}</div>
                    </td>
                    <td>{req.termLabel}</td>
                    <td>{req.clearanceStatus}</td>
                    <td>{req.medicalStatus}</td>
                    <td>
                      <StatusBadge
                        status={req.status === 'Accepted' ? 'cleared' : req.status === 'Returned' ? 'hold' : 'pending'}
                        label={req.status}
                      />
                    </td>
                    <td>
                      <div className="navis-inline-actions" style={{ flexWrap: 'nowrap' }}>
                        <button
                          type="button"
                          className="ui-btn ui-btn--primary ui-btn--sm"
                          onClick={() => {
                            updateContinuingRequestStatus(req.id, 'Accepted');
                            setNotice(`Accepted continuing enrollment request ${req.id} for Evaluator subject loading.`);
                          }}
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          className="ui-btn ui-btn--outline ui-btn--sm"
                          onClick={() => {
                            updateContinuingRequestStatus(req.id, 'Returned');
                            setNotice(`Returned enrollment request ${req.id} to student.`);
                          }}
                        >
                          Return
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
