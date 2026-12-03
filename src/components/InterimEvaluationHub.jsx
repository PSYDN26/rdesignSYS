import React, { useState, useEffect, useMemo } from 'react';
import { 
  CADET_JUAN_DELA_CRUZ,
  getSubjects,
  getSections,
  subscribeSections,
  getTuitionRateByProgram,
  getCourseInstallmentCharge,
  addAssessment,
  checkScheduleConflict,
  getSubjectRecommendations,
  subscribeSubjectRecommendations,
} from '../data/examMockData';
import {
  getSubjectLoadAuthority,
  guardedRecommendSubjectLoad,
} from '../services/portalDomainService';
import crestEmblem from '../assets/SCMBT_Crest.png';
import { 
  BookOpen, 
  AlertTriangle, 
  Printer, 
  Plus, 
  Check, 
  Layers,
  ArrowRight
} from 'lucide-react';
import ConnectedStepper from './ui/ConnectedStepper';
import StatusBadge from './ui/StatusBadge';
import './InterimEvaluationHub.css';

export default function InterimEvaluationHub({
  currentRole = 'evaluator',
  onNavigateToCashier,
  onNavigateToConfirm,
}) {
  const cadet = CADET_JUAN_DELA_CRUZ;
  const loadAuthority = getSubjectLoadAuthority(currentRole); // 'recommend' | 'confirm' | 'none'
  const canEditLoad = loadAuthority === 'recommend' || loadAuthority === 'confirm';
  const [activeTab, setActiveTab] = useState('select-subjects'); // 'select-subjects' | 'assign-sections' | 'print-assessment'
  const [recommendations, setRecommendations] = useState(getSubjectRecommendations());
  
  // Tab 1 State: Selected Subjects
  const availableSubjects = useMemo(() => getSubjects(), []);
  const [selectedSubjectCodes, setSelectedSubjectCodes] = useState(['NAV 102', 'SEAM 102']);
  
  // Tab 2 State: Section Assignments
  const [sectionsList, setSectionsList] = useState(getSections());
  const [assignedSectionsMap, setAssignedSectionsMap] = useState({
    'NAV 102': '1-Alpha',
    'SEAM 102': '1-Alpha',
  });

  // Tab 3 State: Payment Plan & Assessment
  const [paymentPlan, setPaymentPlan] = useState('Installment'); // 'Cash' | 'Installment'
  const [generatedAssessment, setGeneratedAssessment] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  // Sync sections and recommendations stores
  useEffect(() => {
    const unsubSec = subscribeSections((updated) => setSectionsList(updated));
    const unsubRec = subscribeSubjectRecommendations((updated) => setRecommendations(updated));
    return () => {
      unsubSec();
      unsubRec();
    };
  }, []);

  const latestRecommendation = useMemo(
    () => recommendations.find((r) => r.studentNumber === cadet.studentNumber) || null,
    [recommendations, cadet.studentNumber]
  );

  // Fetch tuition configuration for student's program from Gate 11
  const tuitionConfig = useMemo(() => {
    return getTuitionRateByProgram(cadet.program);
  }, [cadet.program]);

  const courseInstallmentCharge = useMemo(() => {
    return getCourseInstallmentCharge(cadet.program);
  }, [cadet.program]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // --------------------------------------------------------------------------
  // TAB 1 LOGIC: Filter Eligible Offered Subjects
  // --------------------------------------------------------------------------
  const allPastGrades = useMemo(() => {
    const list = [];
    (cadet.academicHistory || []).forEach((sem) => {
      (sem.subjects || []).forEach((subj) => {
        if (subj.published === false) return;
        list.push({
          ...subj,
          academicYear: sem.academicYear,
          semester: sem.semester,
        });
      });
    });
    return list;
  }, [cadet]);

  // Find which subjects can be added (eligible based on prerequisites)
  const eligibleOfferedSubjects = useMemo(() => {
    const passedCodes = new Set(
      allPastGrades
        .filter((g) => g.gradeStatus === 'Passed')
        .map((g) => g.code.toUpperCase())
    );

    return availableSubjects.filter((subj) => {
      const code = (subj.code || subj.subjectCode || '').toUpperCase();
      if (passedCodes.has(code)) return false;
      const prereqs = subj.prerequisites || [];
      return prereqs.every((p) => passedCodes.has(p.toUpperCase()));
    });
  }, [availableSubjects, allPastGrades]);

  const handleAddSubject = (code) => {
    if (!canEditLoad) {
      showToast('Read-only view: only Evaluator may recommend subjects and Registrar may confirm them.');
      return;
    }
    if (!selectedSubjectCodes.includes(code)) {
      setSelectedSubjectCodes((prev) => [...prev, code]);
      const defaultSec = sectionsList.find((s) => s.subjectCode === code);
      if (defaultSec) {
        setAssignedSectionsMap((prev) => ({
          ...prev,
          [code]: defaultSec.sectionName || defaultSec.sectionCode,
        }));
      }
      showToast(`Added ${code} to recommended subject load.`);
    }
  };

  const handleRemoveSubject = (code) => {
    if (!canEditLoad) {
      showToast('Read-only view: only Evaluator may recommend subjects and Registrar may confirm them.');
      return;
    }
    setSelectedSubjectCodes((prev) => prev.filter((c) => c !== code));
    setAssignedSectionsMap((prev) => {
      const copy = { ...prev };
      delete copy[code];
      return copy;
    });
  };

  // Selected subjects objects
  const selectedSubjectsList = useMemo(() => {
    return selectedSubjectCodes.map((code) => {
      const found = availableSubjects.find(
        (s) => (s.code || s.subjectCode || '').toUpperCase() === code.toUpperCase()
      );
      return (
        found || {
          code,
          subjectCode: code,
          title: code,
          subjectTitle: code,
          totalUnits: 3.0,
          lecUnits: 3.0,
          labUnits: 0,
        }
      );
    });
  }, [selectedSubjectCodes, availableSubjects]);

  const totalSelectedUnits = useMemo(() => {
    return selectedSubjectsList.reduce(
      (sum, s) => sum + Number(s.totalUnits || 3.0),
      0
    );
  }, [selectedSubjectsList]);

  // --------------------------------------------------------------------------
  // TAB 2 LOGIC: Assign Sections and Detect Schedule Conflicts
  // --------------------------------------------------------------------------
  const handleAssignSection = (subjectCode, sectionName) => {
    if (!canEditLoad) {
      showToast('Read-only view: section recommendation requires Evaluator or Registrar authority.');
      return;
    }
    setAssignedSectionsMap((prev) => ({
      ...prev,
      [subjectCode]: sectionName,
    }));
  };

  // Derive Conflict Detection across currently assigned sections
  const scheduleConflicts = useMemo(() => {
    const conflicts = [];
    const chosenSections = selectedSubjectCodes
      .map((code) => {
        const secName = assignedSectionsMap[code];
        return sectionsList.find(
          (s) => s.subjectCode === code && (s.sectionName === secName || s.sectionCode === secName)
        );
      })
      .filter(Boolean);

    for (let i = 0; i < chosenSections.length; i++) {
      for (let j = i + 1; j < chosenSections.length; j++) {
        const check = checkScheduleConflict(chosenSections[i], chosenSections[j]);
        if (check.hasConflict) {
          conflicts.push(check.reason);
        }
      }
    }
    return conflicts;
  }, [selectedSubjectCodes, assignedSectionsMap, sectionsList]);

  const handleSaveSchedule = () => {
    if (scheduleConflicts.length > 0) {
      alert('Resolve schedule conflicts before submitting subject recommendations.');
      return;
    }
    const recommendedSubjects = selectedSubjectsList.map((s) => {
      const secName = assignedSectionsMap[s.code] || '1-Alpha';
      const secObj = sectionsList.find(
        (sec) => sec.subjectCode === s.code && (sec.sectionName === secName || sec.sectionCode === secName)
      );
      return {
        code: s.code,
        title: s.title,
        sectionCode: secName,
        schedule: secObj?.schedule || 'MWF 08:00–09:30',
        units: Number(s.totalUnits || 3.0),
      };
    });

    if (currentRole === 'evaluator') {
      guardedRecommendSubjectLoad(currentRole, {
        studentNumber: cadet.studentNumber,
        studentName: cadet.fullName,
        studentTrackClassification: cadet.studentTrackClassification,
        program: cadet.program,
        totalUnits: totalSelectedUnits,
        subjects: recommendedSubjects,
      });
      showToast('Subject & section recommendation submitted to Registrar for validation and confirmation.');
    } else {
      showToast('Section schedule checked. Proceed to Assessment or Registrar Confirmation.');
    }
    setActiveTab('print-assessment');
  };

  // --------------------------------------------------------------------------
  // TAB 3 LOGIC: Calculate Assessment & Print
  // --------------------------------------------------------------------------
  const assessmentCalculations = useMemo(() => {
    const tuitionRate = tuitionConfig?.tuitionPerUnit ?? 650.0;
    const labFeeRate = tuitionConfig?.labFeePerUnit ?? 1200.0;
    const simFee = tuitionConfig?.simulatorHallFee ?? 3500.0;

    const totalUnits = totalSelectedUnits > 0 ? totalSelectedUnits : 26.0;
    const tuitionTotal = totalUnits * tuitionRate;
    const labUnitsTotal = selectedSubjectsList.reduce((acc, s) => acc + Number(s.labUnits || 0), 0);
    const labTotal = labUnitsTotal * labFeeRate + simFee;

    const miscTotal =
      (tuitionConfig?.registrationFee ?? 1500) +
      (tuitionConfig?.medicalDentalFee ?? 850) +
      (tuitionConfig?.libraryFee ?? 600) +
      (tuitionConfig?.athleticFee ?? 500) +
      (tuitionConfig?.multimediaFee ?? 450) +
      (tuitionConfig?.developmentFee ?? 750);

    const installmentFee = paymentPlan === 'Installment' ? courseInstallmentCharge : 0;
    const grandTotal = tuitionTotal + labTotal + miscTotal + installmentFee;

    const dpPercent = tuitionConfig?.downpaymentMinimumPercent ?? 30;
    const prelimPercent = tuitionConfig?.prelimPercent ?? 25;
    const midtermPercent = tuitionConfig?.midtermPercent ?? 25;
    const finalPercent = tuitionConfig?.finalPercent ?? 20;

    return {
      tuitionRate,
      totalUnits,
      tuitionTotal,
      labTotal,
      miscTotal,
      installmentFee,
      grandTotal,
      schedule: paymentPlan === 'Installment'
        ? [
            { term: 'Downpayment', dueDate: '2024-11-26', amount: grandTotal * (dpPercent / 100), status: 'Unpaid' },
            { term: 'Prelim Exam', dueDate: '2025-01-15', amount: grandTotal * (prelimPercent / 100), status: 'Unpaid' },
            { term: 'Midterm Exam', dueDate: '2025-02-28', amount: grandTotal * (midtermPercent / 100), status: 'Unpaid' },
            { term: 'Final Exam', dueDate: '2025-04-10', amount: grandTotal * (finalPercent / 100), status: 'Unpaid' },
          ]
        : [
            { term: 'Full Cash Settlement', dueDate: '2024-11-26', amount: grandTotal, status: 'Unpaid' },
          ],
    };
  }, [tuitionConfig, courseInstallmentCharge, totalSelectedUnits, selectedSubjectsList, paymentPlan]);

  const handlePrintAssessment = () => {
    const newAsm = addAssessment({
      cadetNumber: cadet.cadetNumber,
      cadetName: cadet.fullName,
      program: cadet.program,
      academicYear: 'AY 2024–2025',
      semester: '2nd Semester',
      sectionCode: assignedSectionsMap[selectedSubjectCodes[0]] || 'BSMT 1-Alpha',
      totalUnits: assessmentCalculations.totalUnits,
      tuitionFee: assessmentCalculations.tuitionTotal,
      laboratoryFee: assessmentCalculations.labTotal,
      miscellaneousFees: assessmentCalculations.miscTotal,
      installmentCharge: assessmentCalculations.installmentFee,
      totalAssessment: assessmentCalculations.grandTotal,
      paymentPlan,
      paidAmount: 0,
      balance: assessmentCalculations.grandTotal,
      status: 'Pending Payment',
      scheduleOfPayments: assessmentCalculations.schedule,
      selectedSubjects: selectedSubjectsList,
      assignedSections: assignedSectionsMap,
    });

    setGeneratedAssessment(newAsm);
    showToast(`Generated Assessment ID: ${newAsm.assessmentNumber}. Ready for Cashier.`);
    setTimeout(() => {
      window.print();
    }, 300);
  };

  return (
    <div className="interim-eval-workspace">
      {/* Compact Header Bar */}
      <div className="eval-header-card">
        <div className="eval-header-left">
          <h1>Interim Evaluation &amp; Subject Recommendation</h1>
          <p>
            <strong>{cadet.fullName}</strong> ({cadet.studentNumber}) • {cadet.program} ({cadet.studentTrackClassification}) • {cadet.curriculumCode}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <StatusBadge
            status={latestRecommendation?.status === 'confirmed' ? 'cleared' : 'pending'}
            label={
              latestRecommendation?.status === 'confirmed'
                ? 'Load Confirmed by Registrar'
                : 'Evaluator Recommendation Stage'
            }
          />
          {currentRole === 'registrar' && onNavigateToConfirm && (
            <button
              type="button"
              className="ui-btn ui-btn--primary"
              onClick={onNavigateToConfirm}
            >
              <span>Review in Registrar Confirmation</span>
              <ArrowRight size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Connected-Circle Workflow Stepper (Sections 18-20) */}
      <ConnectedStepper
        ariaLabel="Interim evaluation progress"
        steps={[
          {
            id: 'select-subjects',
            number: 1,
            label: 'Select Subjects',
            status:
              activeTab === 'select-subjects'
                ? 'current'
                : selectedSubjectCodes.length > 0
                ? 'completed'
                : 'pending',
          },
          {
            id: 'assign-sections',
            number: 2,
            label: `Assign Sections (${selectedSubjectCodes.length})`,
            status:
              activeTab === 'assign-sections'
                ? 'current'
                : selectedSubjectCodes.length === 0
                ? 'blocked'
                : Object.keys(assignedSectionsMap).length >= selectedSubjectCodes.length &&
                  activeTab === 'print-assessment'
                ? 'completed'
                : 'pending',
            note: selectedSubjectCodes.length === 0 ? 'Select at least 1 subject first' : undefined,
          },
          {
            id: 'print-assessment',
            number: 3,
            label: 'Print Assessment',
            status:
              activeTab === 'print-assessment'
                ? 'current'
                : generatedAssessment
                ? 'completed'
                : selectedSubjectCodes.length === 0
                ? 'blocked'
                : 'pending',
          },
        ]}
        onStepClick={(step) => setActiveTab(step.id)}
      />

      {toastMessage && (
        <div className="eval-toast-banner">
          <span>✓ {toastMessage}</span>
        </div>
      )}

      {/* ====================================================================
          TAB 1: SELECT SUBJECTS (2-Column View)
          ==================================================================== */}
      {activeTab === 'select-subjects' && (
        <div className="tab1-two-col-layout">
          {/* Left Panel: Past Cadet Grades in Curriculum Order */}
          <div className="grades-audit-panel">
            <div className="panel-box-header">
              <BookOpen size={18} color="#042B4E" />
              <div>
                <h3>Past Academic Grades & Curriculum Audit</h3>
                <p>Every attempt shown. Confirms prerequisite compliance.</p>
              </div>
            </div>

            <div className="grades-table-wrap">
              <table className="grades-audit-table">
                <thead>
                  <tr>
                    <th>Term / AY</th>
                    <th>Subject</th>
                    <th>Units</th>
                    <th>Attempt</th>
                    <th>Grade</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {allPastGrades.map((g, idx) => {
                    const isPassed = g.gradeStatus === 'Passed';
                    const isRetake = g.attempt > 1;

                    return (
                      <tr key={`${g.code}-${g.attempt}-${idx}`} className={isRetake ? 'row-retake' : ''}>
                        <td className="term-cell ui-cell-nowrap">{g.semester}</td>
                        <td className="code-cell">
                          <strong>{g.code}</strong>
                          <span className="title-subtext">{g.title}</span>
                          {g.evaluatorRemarks && (
                            <span className="deficiency-note">{g.evaluatorRemarks}</span>
                          )}
                        </td>
                        <td className="ui-cell-num units-cell">{Number(g.units).toFixed(1)}</td>
                        <td className="ui-cell-nowrap text-center tabular-nums">
                          <span className={`attempt-badge ui-cell-nowrap ${isRetake ? 'badge-retake-passed' : ''}`}>
                            Attempt {g.attempt}
                          </span>
                        </td>
                        <td className="ui-cell-num grade-cell">
                          <strong>{g.grade}</strong>
                        </td>
                        <td className="ui-cell-nowrap">
                          <span className={`grade-status-pill ui-cell-nowrap ${isPassed ? 'pill-passed' : 'pill-failed'}`}>
                            {g.gradeStatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Panel: Offered Subjects in Active Enrollment Run */}
          <div className="offered-subjects-panel">
            <div className="panel-box-header">
              <Layers size={18} color="#042B4E" />
              <div>
                <h3>Eligible Offered Subjects</h3>
                <p>AY 2024–2025 • 2nd Semester</p>
              </div>
            </div>

            <div className="offered-table-wrap">
              <table className="offered-selection-table eval-table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Prerequisites</th>
                    <th className="ui-cell-num">Units</th>
                    <th className="ui-cell-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {eligibleOfferedSubjects.map((s) => {
                    const code = s.code || s.subjectCode;
                    const isAdded = selectedSubjectCodes.includes(code);

                    return (
                      <tr key={s.id} className={isAdded ? 'row-subject-added' : ''}>
                        <td className="subject-desc-cell">
                          <strong>{code}</strong>
                          <span className="title-subtext">{s.title || s.subjectTitle}</span>
                        </td>
                        <td className="prereq-cell ui-cell-nowrap">
                          {(s.prerequisites || []).length > 0 ? (
                            <span className="prereq-pill ui-cell-nowrap">
                              ✓ {s.prerequisites.join(', ')} Passed
                            </span>
                          ) : (
                            <span className="no-prereq">None</span>
                          )}
                        </td>
                        <td className="ui-cell-num units-cell">
                          {Number(s.totalUnits || 3.0).toFixed(1)}
                        </td>
                        <td className="ui-cell-actions">
                          {isAdded ? (
                            <button
                              type="button"
                              className="btn-added-state ui-cell-nowrap"
                              onClick={() => handleRemoveSubject(code)}
                              title="Click to remove from selection"
                            >
                              <Check size={12} />
                              <span>Added</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn-add-subject ui-cell-nowrap"
                              onClick={() => handleAddSubject(code)}
                            >
                              <Plus size={12} />
                              <span>Add</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Selected Subjects Summary Footer */}
            <div className="tab1-selection-summary-card">
              <div className="summary-units-text ui-cell-nowrap">
                <span>Selected: <strong className="tabular-nums">{selectedSubjectCodes.length}</strong></span>
                <span>•</span>
                <span>Units: <strong className="tabular-nums">{totalSelectedUnits.toFixed(1)}</strong></span>
              </div>
              <button
                type="button"
                className="btn-proceed-step ui-cell-nowrap"
                onClick={() => setActiveTab('assign-sections')}
                disabled={selectedSubjectCodes.length === 0}
              >
                <span>Assign Sections</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 2: ASSIGN SECTIONS (Schedule Conflict Detector)
          ==================================================================== */}
      {activeTab === 'assign-sections' && (
        <div className="tab2-sections-layout">
          <div className="sections-header-strip">
            <div>
              <h3>Assign Non-Conflicting Sections</h3>
              <p>Select section schedules for all {selectedSubjectsList.length} added subjects.</p>
            </div>
            {scheduleConflicts.length > 0 && (
              <div className="conflict-alert-box">
                <AlertTriangle size={16} />
                <span>Schedule Conflict Detected! Adjust section selections below.</span>
              </div>
            )}
          </div>

          {/* Schedule Conflicts List */}
          {scheduleConflicts.length > 0 && (
            <div className="conflicts-details-card">
              {scheduleConflicts.map((c, i) => (
                <p key={i} className="conflict-line">⚠️ {c}</p>
              ))}
            </div>
          )}

          {/* Assignment Table */}
          <div className="sections-assignment-card">
            <table className="sections-assignment-table">
              <thead>
                <tr>
                  <th>Subject Code</th>
                  <th>Subject Title</th>
                  <th>Units</th>
                  <th>Assigned Section & Schedule</th>
                  <th>Room</th>
                  <th>Instructor</th>
                  <th>Slots</th>
                </tr>
              </thead>
              <tbody>
                {selectedSubjectsList.map((subj) => {
                  const code = subj.code || subj.subjectCode;
                  const availableForSubject = sectionsList.filter(
                    (s) => (s.subjectCode || '').toUpperCase() === code.toUpperCase()
                  );
                  const currentSecName = assignedSectionsMap[code] || '';
                  const activeSecObj = availableForSubject.find(
                    (s) => s.sectionName === currentSecName || s.sectionCode === currentSecName
                  );

                  return (
                    <tr key={code}>
                      <td className="code-cell">
                        <strong>{code}</strong>
                      </td>
                      <td className="title-cell">{subj.title || subj.subjectTitle}</td>
                      <td className="tabular-nums units-cell">
                        {Number(subj.totalUnits || 3.0).toFixed(1)}
                      </td>
                      <td>
                        <select
                          className="section-picker-dropdown"
                          value={currentSecName}
                          onChange={(e) => handleAssignSection(code, e.target.value)}
                        >
                          {availableForSubject.length === 0 && (
                            <option value="1-Alpha">1-Alpha • MWF 08:00 - 10:00</option>
                          )}
                          {availableForSubject.map((sec) => (
                            <option
                              key={sec.id}
                              value={sec.sectionName || sec.sectionCode}
                            >
                              {sec.sectionName || sec.sectionCode} • {sec.schedule || `${sec.days} ${sec.time}`}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="room-cell">{activeSecObj?.room || 'Simulator Hall B'}</td>
                      <td className="instructor-cell">
                        {activeSecObj?.assignedInstructor || 'Capt. Eduardo Morales, MM'}
                      </td>
                      <td className="tabular-nums slots-cell">
                        {activeSecObj?.availableSlots ?? 18} Open
                        {(activeSecObj?.preferentialSlots ?? 0) > 0 && (
                          <span className="pref-tag">
                            ★ {activeSecObj.preferentialSlots} Reserved
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Footer Controls */}
          <div className="tab2-footer-controls">
            <button
              type="button"
              className="btn-back-step"
              onClick={() => setActiveTab('select-subjects')}
            >
              ← Back to Select Subjects
            </button>
            <button
              type="button"
              className="btn-save-schedule-primary"
              onClick={handleSaveSchedule}
              disabled={!canEditLoad}
            >
              <Check size={16} />
              <span>
                {currentRole === 'evaluator'
                  ? 'Submit Recommendation to Registrar'
                  : 'Validate Section Schedule'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 3: PRINT ASSESSMENT (Cash vs Installment + Live Config from Gate 11)
          ==================================================================== */}
      {activeTab === 'print-assessment' && (
        <div className="tab3-assessment-layout">
          {/* Plan Selector & Financial Overview */}
          <div className="plan-selection-banner">
            <div className="plan-selector-title">
              <h3>Tuition & Fee Assessment Calculation</h3>
              <p>Tuition rate and course installment charge loaded from Gate 11 Accounting Settings.</p>
            </div>

            {/* Cash vs Installment Radio Selector */}
            <div className="payment-plan-toggle-group">
              <label className={`plan-radio-label ${paymentPlan === 'Cash' ? 'active-plan' : ''}`}>
                <input
                  type="radio"
                  name="paymentPlan"
                  value="Cash"
                  checked={paymentPlan === 'Cash'}
                  onChange={() => setPaymentPlan('Cash')}
                />
                <div className="plan-text-wrap">
                  <strong>Cash (Full Payment)</strong>
                  <span>No installment charge added</span>
                </div>
              </label>

              <label className={`plan-radio-label ${paymentPlan === 'Installment' ? 'active-plan' : ''}`}>
                <input
                  type="radio"
                  name="paymentPlan"
                  value="Installment"
                  checked={paymentPlan === 'Installment'}
                  onChange={() => setPaymentPlan('Installment')}
                />
                <div className="plan-text-wrap">
                  <strong>Installment Plan</strong>
                  <span>Auto-adds course fee: +₱{courseInstallmentCharge.toFixed(2)}</span>
                </div>
              </label>
            </div>
          </div>

          {/* Physical Printable Assessment Sheet */}
          <div className="bond-paper-assessment-sheet" id="printable-assessment-document">
            {/* SCMBT Letterhead */}
            <div className="assessment-letterhead">
              <img src={crestEmblem} alt="SCMBT Crest" className="assessment-crest" />
              <div className="assessment-heading-text">
                <h2>Southwestern College of Maritime, Business and Technology</h2>
                <p>Office of Accounting & Finance • Assessment Master</p>
                <h3>CERTIFICATE OF ASSESSMENT & CHARGES</h3>
              </div>
              <div className="assessment-control-box">
                <span className="control-small-label">ASSESSMENT NO.</span>
                <strong className="control-asm-number">
                  {generatedAssessment?.assessmentNumber || 'ASM-2024-00891'}
                </strong>
                <span className="control-term-tag">AY 2024–2025 • 2ND SEM</span>
              </div>
            </div>

            {/* Cadet Demographics Grid */}
            <div className="assessment-cadet-details">
              <div className="asm-detail-col">
                <span className="label">CADET NUMBER:</span>
                <strong>{cadet.cadetNumber}</strong>
              </div>
              <div className="asm-detail-col">
                <span className="label">CADET NAME:</span>
                <strong>{cadet.fullName}</strong>
              </div>
              <div className="asm-detail-col">
                <span className="label">DEGREE PROGRAM:</span>
                <strong>{cadet.program}</strong>
              </div>
              <div className="asm-detail-col">
                <span className="label">PAYMENT PLAN:</span>
                <strong style={{ color: paymentPlan === 'Installment' ? '#B45309' : '#166534' }}>
                  {paymentPlan.toUpperCase()}
                </strong>
              </div>
            </div>

            {/* Assessment Itemized Breakdown */}
            <div className="assessment-breakdown-card">
              <table className="breakdown-table">
                <thead>
                  <tr>
                    <th>Description of Charge</th>
                    <th style={{ textAlign: 'right' }}>Basis / Rate</th>
                    <th style={{ textAlign: 'right' }}>Total (₱)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Tuition Fee (Enrolled Units)</td>
                    <td className="tabular-nums text-right">
                      {assessmentCalculations.totalUnits.toFixed(1)} Units @ ₱{assessmentCalculations.tuitionRate.toFixed(2)}
                    </td>
                    <td className="tabular-nums text-right">
                      ₱{assessmentCalculations.tuitionTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                  <tr>
                    <td>Laboratory & Simulator Fees</td>
                    <td className="tabular-nums text-right">Simulator Hall & Maritime Lab</td>
                    <td className="tabular-nums text-right">
                      ₱{assessmentCalculations.labTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                  <tr>
                    <td>Standard Miscellaneous Fees</td>
                    <td className="tabular-nums text-right">Registration, Library, Medical, IT</td>
                    <td className="tabular-nums text-right">
                      ₱{assessmentCalculations.miscTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                  {paymentPlan === 'Installment' && (
                    <tr className="highlight-installment-row">
                      <td>
                        <strong>Course Installment Charge</strong>
                        <span className="row-subtext">Applied from Gate 11 Accounting Settings</span>
                      </td>
                      <td className="tabular-nums text-right">Course-specific</td>
                      <td className="tabular-nums text-right installment-price">
                        + ₱{assessmentCalculations.installmentFee.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  )}
                  <tr className="total-assessment-row">
                    <td>
                      <strong>TOTAL ASSESSED AMOUNT</strong>
                    </td>
                    <td className="text-right">
                      <strong>{paymentPlan} Plan</strong>
                    </td>
                    <td className="tabular-nums text-right grand-total-amount">
                      ₱{assessmentCalculations.grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Schedule of Installment Payments */}
            <div className="payment-schedule-box">
              <h4>SCHEDULE OF PAYMENTS</h4>
              <div className="schedule-cards-grid">
                {assessmentCalculations.schedule.map((sch) => (
                  <div key={sch.term} className="schedule-card">
                    <span className="sch-term">{sch.term}</span>
                    <strong className="sch-amount tabular-nums">
                      ₱{sch.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </strong>
                    <span className="sch-date">Due: {sch.dueDate}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Assessment Certification Footer */}
            <div className="assessment-sign-row">
              <div className="cashier-pos-reference">
                <span>BARCODE / POS SEARCH CODE</span>
                <strong>{generatedAssessment?.assessmentNumber || 'ASM-2024-00891'}</strong>
              </div>
              <div className="accounting-officer-signature">
                <div className="sign-line"></div>
                <strong>EMMA CRUZ, CPA</strong>
                <span>Accounting Officer • SCMBT</span>
              </div>
            </div>
          </div>

          {/* Footer Non-Printable Controls */}
          <div className="tab3-bottom-actions no-print">
            <button
              type="button"
              className="btn-back-step"
              onClick={() => setActiveTab('assign-sections')}
            >
              ← Back to Assign Sections
            </button>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              {onNavigateToCashier && (
                <button
                  type="button"
                  className="btn-back-step"
                  onClick={onNavigateToCashier}
                >
                  Proceed to Cashier POS →
                </button>
              )}
              <button
                type="button"
                className="btn-print-assessment-primary"
                onClick={handlePrintAssessment}
              >
                <Printer size={16} />
                <span>Print Assessment</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
