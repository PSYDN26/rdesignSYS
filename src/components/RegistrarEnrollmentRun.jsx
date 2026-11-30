import React, { useState, useEffect } from 'react';
import { 
  getEnrollmentRuns, 
  saveEnrollmentRun, 
  getSubjects, 
  subscribeSubjects,
  subscribeEnrollmentRuns 
} from '../data/examMockData';
import { Check } from 'lucide-react';
import './RegistrarEnrollmentRun.css';

export default function RegistrarEnrollmentRun({ onNavigateToSections }) {
  const [runsList, setRunsList] = useState(getEnrollmentRuns());
  const [subjectsList, setSubjectsList] = useState(getSubjects());
  const [toastMessage, setToastMessage] = useState(null);

  // Form State
  const [formState, setFormState] = useState({
    runCode: 'ENRUN-2025-1S',
    title: 'AY 2025–2026 1st Semester Regular Run',
    academicYear: 'AY 2025–2026',
    semester: '1st Semester',
    term: '1st Semester',
    status: 'Open',
    startDate: '2025-07-01',
    endDate: '2025-08-25',
    maxCadets: 500,
    offeredSubjectCodes: [
      'NAV 101', 
      'SEAM 101', 
      'MATH 101', 
      'ENG 101', 
      'MAR-ENG 101'
    ],
  });

  // Keep synced with shared store
  useEffect(() => {
    const unsubSubjects = subscribeSubjects((updated) => setSubjectsList(updated));
    const unsubRuns = subscribeEnrollmentRuns((updated) => setRunsList(updated));
    return () => {
      unsubSubjects();
      unsubRuns();
    };
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSubjectToggle = (code) => {
    setFormState((prev) => {
      const exists = prev.offeredSubjectCodes.includes(code);
      return {
        ...prev,
        offeredSubjectCodes: exists
          ? prev.offeredSubjectCodes.filter((c) => c !== code)
          : [...prev.offeredSubjectCodes, code],
      };
    });
  };

  const handleSelectAll = () => {
    const allCodes = subjectsList.map((s) => s.code || s.subjectCode);
    setFormState((prev) => ({ ...prev, offeredSubjectCodes: allCodes }));
  };

  const handleDeselectAll = () => {
    setFormState((prev) => ({ ...prev, offeredSubjectCodes: [] }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formState.runCode.trim()) {
      alert('Enter valid run code.');
      return;
    }

    const payload = {
      ...formState,
      runCode: formState.runCode.trim().toUpperCase(),
      title: `${formState.academicYear} ${formState.term} Regular Run`,
      targetPrograms: ['BSMT', 'BSMarE'],
      enrolledCadets: 0,
      isPreferentialActive: true,
    };

    saveEnrollmentRun(payload);
    showToast('Enrollment Run saved successfully.');
  };

  return (
    <div className="enrollment-run-canvas-wrapper">
      {/* Physical Bond Paper Sheet Layout (800px - 850px) */}
      <div className="enrollment-run-bond-sheet">
        {/* Header Block */}
        <header className="enrollment-run-header">
          <div className="enrollment-run-title-block">
            <h1>Enrollment Run Setup</h1>
            <p>Open an Enrollment Run and select offered Subjects.</p>
          </div>
          {onNavigateToSections && (
            <button 
              type="button" 
              className="btn-link-action"
              onClick={onNavigateToSections}
              style={{ fontSize: '0.8125rem' }}
            >
              Open Section Setup →
            </button>
          )}
        </header>

        {/* Form Container */}
        <form onSubmit={handleSubmit}>
          <div className="run-form-grid">
            <div className="run-form-group">
              <label htmlFor="run-code-input">Run Code *</label>
              <input
                id="run-code-input"
                type="text"
                className="run-form-input"
                value={formState.runCode}
                onChange={(e) => setFormState({ ...formState, runCode: e.target.value })}
                required
              />
            </div>

            <div className="run-form-group">
              <label htmlFor="run-ay-select">Academic Year</label>
              <select
                id="run-ay-select"
                className="run-form-select"
                value={formState.academicYear}
                onChange={(e) => setFormState({ ...formState, academicYear: e.target.value })}
              >
                <option value="AY 2024–2025">AY 2024–2025</option>
                <option value="AY 2025–2026">AY 2025–2026</option>
                <option value="AY 2026–2027">AY 2026–2027</option>
              </select>
            </div>

            <div className="run-form-group">
              <label htmlFor="run-term-select">Term / Semester</label>
              <select
                id="run-term-select"
                className="run-form-select"
                value={formState.term}
                onChange={(e) => setFormState({ ...formState, term: e.target.value, semester: e.target.value })}
              >
                <option value="1st Semester">1st Semester</option>
                <option value="2nd Semester">2nd Semester</option>
                <option value="Summer Term">Summer Term</option>
              </select>
            </div>

            <div className="run-form-group">
              <label htmlFor="run-status-select">Active Status</label>
              <select
                id="run-status-select"
                className="run-form-select"
                value={formState.status}
                onChange={(e) => setFormState({ ...formState, status: e.target.value })}
              >
                <option value="Open">Open (Active for Registration)</option>
                <option value="Closed">Closed</option>
                <option value="Draft">Draft</option>
              </select>
            </div>

            <div className="run-form-group">
              <label htmlFor="run-start-date">Start Date</label>
              <input
                id="run-start-date"
                type="date"
                className="run-form-input"
                value={formState.startDate}
                onChange={(e) => setFormState({ ...formState, startDate: e.target.value })}
              />
            </div>

            <div className="run-form-group">
              <label htmlFor="run-end-date">End Date</label>
              <input
                id="run-end-date"
                type="date"
                className="run-form-input"
                value={formState.endDate}
                onChange={(e) => setFormState({ ...formState, endDate: e.target.value })}
              />
            </div>
          </div>

          {/* Offered Subjects Checklist */}
          <div className="offered-subjects-block">
            <div className="offered-subjects-header">
              <h3>Offered Subjects ({formState.offeredSubjectCodes.length} Selected)</h3>
              <div className="offered-actions-bar">
                <button type="button" className="btn-link-action" onClick={handleSelectAll}>
                  Select All
                </button>
                <span>•</span>
                <button type="button" className="btn-link-action" onClick={handleDeselectAll}>
                  Clear
                </button>
              </div>
            </div>

            <div className="offered-subjects-list">
              {subjectsList.map((subj) => {
                const code = subj.code || subj.subjectCode;
                const title = subj.title || subj.subjectTitle;
                const isChecked = formState.offeredSubjectCodes.includes(code);

                return (
                  <div key={subj.id} className="offered-subject-row">
                    <label className="offered-subject-label">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleSubjectToggle(code)}
                      />
                      <span className="subject-code-tag">{code}</span>
                      <span className="subject-name-text">{title}</span>
                    </label>
                    <span className="subject-units-tag">
                      {Number(subj.totalUnits || 3.0).toFixed(1)} Units
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Existing Enrollment Runs Summary */}
          <div className="active-runs-strip">
            <h4>Existing Enrollment Runs</h4>
            <table className="runs-mini-table">
              <thead>
                <tr>
                  <th>Run Code</th>
                  <th>Academic Term</th>
                  <th>Period</th>
                  <th>Offered</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {runsList.map((run) => (
                  <tr key={run.id}>
                    <td style={{ fontWeight: 700, color: '#042B4E' }}>{run.runCode}</td>
                    <td>{run.academicYear} • {run.semester || run.term}</td>
                    <td style={{ color: '#64748b' }}>{run.startDate} to {run.endDate}</td>
                    <td style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {(run.offeredSubjectCodes || []).length} Subjects
                    </td>
                    <td>
                      <span className={`run-status-badge ${run.status === 'Open' ? 'run-status-open' : 'run-status-closed'}`}>
                        {run.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer Controls */}
          <footer className="enrollment-run-footer">
            <div>
              {toastMessage && (
                <span style={{ color: '#166534', fontWeight: 600, fontSize: '0.8125rem' }}>
                  ✓ {toastMessage}
                </span>
              )}
            </div>
            <button type="submit" className="btn-create-run">
              <Check size={16} />
              <span>Create Enrollment Run</span>
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
