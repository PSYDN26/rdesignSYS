import React, { useState, useEffect, useMemo } from 'react';
import { 
  getCurricula, 
  saveCurriculum, 
  getSubjects, 
  subscribeSubjects,
  subscribeCurricula 
} from '../data/examMockData';
import { Check, Plus, Trash2 } from 'lucide-react';
import './RegistrarCurriculumSetup.css';

function getInitialCurriculum(program, year, list) {
  const match = list.find(
    (c) => c.program === program && c.effectiveAcademicYear === year
  );
  if (match) return JSON.parse(JSON.stringify(match));

  return {
    id: `cur-${program.toLowerCase()}-template`,
    code: `${program}-CHED-2024`,
    title: program === 'BSMT' 
      ? 'Bachelor of Science in Marine Transportation' 
      : 'Bachelor of Science in Marine Engineering',
    program,
    cmoReference: 'CMO No. 67, Series of 2017 / STCW 1978 as Amended',
    effectiveAcademicYear: year,
    totalUnits: 172.0,
    yearLevels: [
      {
        year: 1,
        semesters: [
          { semester: '1st Semester', units: 25.0, subjects: ['NAV 101', 'SEAM 101', 'MATH 101', 'ENG 101'] },
          { semester: '2nd Semester', units: 26.0, subjects: ['NAV 102', 'SEAM 102', 'MET 101', 'SAFETY 101'] },
        ],
      },
      {
        year: 2,
        semesters: [
          { semester: '1st Semester', units: 24.0, subjects: [] },
          { semester: '2nd Semester', units: 25.0, subjects: [] },
        ],
      },
      {
        year: 3,
        semesters: [
          { semester: 'Onboard Shipboard Training (OBT)', units: 40.0, subjects: [] },
        ],
      },
      {
        year: 4,
        semesters: [
          { semester: '1st Semester', units: 16.0, subjects: [] },
          { semester: '2nd Semester', units: 16.0, subjects: [] },
        ],
      },
    ],
  };
}

export default function RegistrarCurriculumSetup({ onNavigateToSubjects }) {
  const [curriculaList, setCurriculaList] = useState(getCurricula());
  const [allSubjects, setAllSubjects] = useState(getSubjects());
  const [selectedProgram, setSelectedProgram] = useState('BSMT');
  const [selectedAcademicYear, setSelectedAcademicYear] = useState('AY 2024–2025');
  const [activeYearTab, setActiveYearTab] = useState(1);
  const [toastMessage, setToastMessage] = useState(null);

  // Subject selector state per semester
  const [selectedSubjectToAdd, setSelectedSubjectToAdd] = useState('');

  // Working copy for live editing
  const [curriculumData, setCurriculumData] = useState(() => 
    getInitialCurriculum('BSMT', 'AY 2024–2025', getCurricula())
  );

  // Keep synced with shared store
  useEffect(() => {
    const unsubSubjects = subscribeSubjects((updated) => setAllSubjects(updated));
    const unsubCurricula = subscribeCurricula((updated) => {
      setCurriculaList(updated);
    });
    return () => {
      unsubSubjects();
      unsubCurricula();
    };
  }, []);

  const handleProgramChange = (prog) => {
    setSelectedProgram(prog);
    setCurriculumData(getInitialCurriculum(prog, selectedAcademicYear, curriculaList));
  };

  const handleYearChange = (year) => {
    setSelectedAcademicYear(year);
    setCurriculumData(getInitialCurriculum(selectedProgram, year, curriculaList));
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Map of subject code to subject object
  const subjectMap = useMemo(() => {
    const map = new Map();
    allSubjects.forEach((s) => {
      const code = s.code || s.subjectCode;
      if (code) map.set(code, s);
    });
    return map;
  }, [allSubjects]);

  // Handle assign subject to year and semester
  const handleAssignSubject = (yearNum, semesterName, subjectCode) => {
    if (!subjectCode) return;

    setCurriculumData((prev) => {
      const updatedYearLevels = (prev.yearLevels || []).map((yl) => {
        if (yl.year !== yearNum) return yl;
        const updatedSemesters = (yl.semesters || []).map((sem) => {
          if (sem.semester !== semesterName) return sem;
          if (sem.subjects.includes(subjectCode)) {
            alert('Subject is already assigned to this semester.');
            return sem;
          }
          const newSubjects = [...sem.subjects, subjectCode];
          // Recalculate units
          const newUnits = newSubjects.reduce((sum, sc) => {
            const subj = subjectMap.get(sc);
            return sum + (subj ? Number(subj.totalUnits || 0) : 3.0);
          }, 0);
          return { ...sem, subjects: newSubjects, units: newUnits };
        });
        return { ...yl, semesters: updatedSemesters };
      });

      return { ...prev, yearLevels: updatedYearLevels };
    });

    setSelectedSubjectToAdd('');
  };

  // Handle remove subject
  const handleRemoveSubject = (yearNum, semesterName, subjectCode) => {
    setCurriculumData((prev) => {
      const updatedYearLevels = (prev.yearLevels || []).map((yl) => {
        if (yl.year !== yearNum) return yl;
        const updatedSemesters = (yl.semesters || []).map((sem) => {
          if (sem.semester !== semesterName) return sem;
          const newSubjects = sem.subjects.filter((sc) => sc !== subjectCode);
          const newUnits = newSubjects.reduce((sum, sc) => {
            const subj = subjectMap.get(sc);
            return sum + (subj ? Number(subj.totalUnits || 0) : 3.0);
          }, 0);
          return { ...sem, subjects: newSubjects, units: newUnits };
        });
        return { ...yl, semesters: updatedSemesters };
      });

      return { ...prev, yearLevels: updatedYearLevels };
    });
  };

  // Calculate grand total units across all year levels
  const grandTotalUnits = useMemo(() => {
    if (!curriculumData.yearLevels) return 0;
    return curriculumData.yearLevels.reduce((total, yl) => {
      const yearSum = (yl.semesters || []).reduce((semTotal, sem) => {
        const calculatedSemUnits = (sem.subjects || []).reduce((sSum, sc) => {
          const s = subjectMap.get(sc);
          return sSum + (s ? Number(s.totalUnits || 0) : 3.0);
        }, 0);
        return semTotal + (calculatedSemUnits || Number(sem.units || 0));
      }, 0);
      return total + yearSum;
    }, 0);
  }, [curriculumData, subjectMap]);

  // Handle Save
  const handleSaveCurriculum = () => {
    const payload = {
      ...curriculumData,
      program: selectedProgram,
      effectiveAcademicYear: selectedAcademicYear,
      totalUnits: grandTotalUnits,
    };
    saveCurriculum(payload);
    showToast('Curriculum saved successfully.');
  };

  // Current Year Level Data
  const currentYearData = useMemo(() => {
    return (curriculumData.yearLevels || []).find((yl) => yl.year === activeYearTab) || {
      year: activeYearTab,
      semesters: [
        { semester: '1st Semester', units: 0, subjects: [] },
        { semester: '2nd Semester', units: 0, subjects: [] },
      ],
    };
  }, [curriculumData, activeYearTab]);

  return (
    <div className="curriculum-canvas-wrapper">
      {/* Physical Bond Paper Sheet (800px - 850px) */}
      <div className="curriculum-bond-sheet">
        {/* Header Block */}
        <header className="curriculum-sheet-header">
          <div className="curriculum-title-block">
            <h1>Curriculum Builder</h1>
            <p>Assign approved subjects to degree program year levels.</p>
          </div>
          {onNavigateToSubjects && (
            <button 
              type="button" 
              className="btn-assign-action"
              onClick={onNavigateToSubjects}
              title="Open Subject Master List"
            >
              Open Subject List
            </button>
          )}
        </header>

        {/* Program & Academic Year Selectors */}
        <div className="curriculum-selector-bar">
          <div className="selector-field">
            <label htmlFor="program-select">Degree Program</label>
            <select
              id="program-select"
              value={selectedProgram}
              onChange={(e) => handleProgramChange(e.target.value)}
            >
              <option value="BSMT">BS Marine Transportation (BSMT)</option>
              <option value="BSMarE">BS Marine Engineering (BSMarE)</option>
            </select>
          </div>

          <div className="selector-field">
            <label htmlFor="year-select">Curriculum Academic Year</label>
            <select
              id="year-select"
              value={selectedAcademicYear}
              onChange={(e) => handleYearChange(e.target.value)}
            >
              <option value="AY 2024–2025">AY 2024–2025 (CMO 67 S. 2017)</option>
              <option value="AY 2025–2026">AY 2025–2026 (Revised)</option>
            </select>
          </div>
        </div>

        {/* Stats Strip */}
        <div className="curriculum-stats-strip">
          <div className="curriculum-stat-item">
            <span>CMO Reference:</span>
            <strong>{curriculumData.cmoReference || 'CMO No. 67, Series of 2017'}</strong>
          </div>
          <div className="curriculum-stat-item">
            <span>Curriculum Total:</span>
            <strong>{grandTotalUnits.toFixed(1)} Units</strong>
          </div>
        </div>

        {/* Year Level Tabs */}
        <div className="year-tabs-container">
          {[1, 2, 3, 4].map((year) => (
            <button
              key={year}
              type="button"
              className={`year-tab-btn ${activeYearTab === year ? 'active' : ''}`}
              onClick={() => setActiveYearTab(year)}
            >
              Year Level {year}
            </button>
          ))}
        </div>

        {/* Semesters under selected Year Level */}
        {(currentYearData.semesters || []).map((sem) => {
          const semSubjectCodes = sem.subjects || [];
          const calculatedSemUnits = semSubjectCodes.reduce((sum, sc) => {
            const s = subjectMap.get(sc);
            return sum + (s ? Number(s.totalUnits || 0) : 3.0);
          }, 0);

          return (
            <div key={sem.semester} className="semester-block">
              <div className="semester-header">
                <span className="semester-title">{sem.semester}</span>
                <span className="semester-units-badge">
                  {calculatedSemUnits.toFixed(1)} Academic Units
                </span>
              </div>

              {/* Assigned Subjects Table */}
              <table className="curriculum-subject-table">
                <thead>
                  <tr>
                    <th style={{ width: '110px' }}>Code</th>
                    <th>Subject Title</th>
                    <th style={{ width: '70px', textAlign: 'right' }}>Lec</th>
                    <th style={{ width: '70px', textAlign: 'right' }}>Lab</th>
                    <th style={{ width: '80px', textAlign: 'right' }}>Units</th>
                    <th>Prerequisites</th>
                    <th style={{ width: '50px', textAlign: 'center' }}>Remove</th>
                  </tr>
                </thead>
                <tbody>
                  {semSubjectCodes.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '1rem', color: '#94a3b8' }}>
                        No subjects assigned to this semester. Use the selector below to add subjects.
                      </td>
                    </tr>
                  ) : (
                    semSubjectCodes.map((sc) => {
                      const s = subjectMap.get(sc);
                      const lec = s ? (s.lecUnits ?? s.lectureUnits ?? 0) : 3;
                      const lab = s ? (s.labUnits ?? 0) : 0;
                      const total = s ? (s.totalUnits ?? (lec + lab)) : 3;
                      const prereqs = s ? (s.prerequisites || []) : [];

                      return (
                        <tr key={sc}>
                          <td style={{ fontWeight: 700, color: '#042B4E' }}>{sc}</td>
                          <td style={{ fontWeight: 500 }}>{s ? (s.title || s.subjectTitle) : sc}</td>
                          <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{Number(lec).toFixed(1)}</td>
                          <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{Number(lab).toFixed(1)}</td>
                          <td style={{ textAlign: 'right', fontWeight: 700, color: '#042B4E', fontVariantNumeric: 'tabular-nums' }}>{Number(total).toFixed(1)}</td>
                          <td style={{ color: '#64748b', fontSize: '0.75rem' }}>
                            {prereqs.length > 0 ? prereqs.join(', ') : 'None'}
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <button
                              type="button"
                              className="btn-remove-subject"
                              onClick={() => handleRemoveSubject(activeYearTab, sem.semester, sc)}
                              title={`Remove ${sc}`}
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>

              {/* Inline Assign Bar */}
              <div className="assign-subject-bar">
                <select
                  className="assign-select"
                  value={selectedSubjectToAdd}
                  onChange={(e) => setSelectedSubjectToAdd(e.target.value)}
                >
                  <option value="">Select subject to assign...</option>
                  {allSubjects
                    .filter((s) => !semSubjectCodes.includes(s.code || s.subjectCode))
                    .map((s) => {
                      const code = s.code || s.subjectCode;
                      const title = s.title || s.subjectTitle;
                      return (
                        <option key={s.id} value={code}>
                          {code} — {title} ({s.totalUnits} Units)
                        </option>
                      );
                    })}
                </select>
                <button
                  type="button"
                  className="btn-assign-action"
                  onClick={() => {
                    handleAssignSubject(activeYearTab, sem.semester, selectedSubjectToAdd);
                  }}
                  disabled={!selectedSubjectToAdd}
                >
                  <Plus size={14} />
                  <span>+ Assign Subject</span>
                </button>
              </div>
            </div>
          );
        })}

        {/* Sheet Footer */}
        <footer className="curriculum-sheet-footer">
          <div>
            <p className="curriculum-footer-note">
              Verified by Office of the Registrar. Subject codes follow CHED standards.
            </p>
            {toastMessage && (
              <span style={{ display: 'inline-block', marginTop: '6px', color: '#166534', fontWeight: 600, fontSize: '0.75rem' }}>
                ✓ {toastMessage}
              </span>
            )}
          </div>
          <button
            type="button"
            className="btn-save-curriculum"
            onClick={handleSaveCurriculum}
          >
            <Check size={16} />
            <span>Save Curriculum</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
