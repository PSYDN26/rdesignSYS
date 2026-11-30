import React, { useState, useEffect, useMemo } from 'react';
import { 
  getSubjects, 
  subscribeSubjects, 
  addSubject, 
  updateSubject 
} from '../data/examMockData';
import { Plus, Search, Edit2, X, Check } from 'lucide-react';
import './RegistrarSubjectSetup.css';

export default function RegistrarSubjectSetup({ onNavigateToCurriculum }) {
  const [subjectsList, setSubjectsList] = useState(getSubjects());
  const [searchQuery, setSearchQuery] = useState('');
  const [programFilter, setProgramFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);

  // Form State
  const [formState, setFormState] = useState({
    subjectCode: '',
    subjectTitle: '',
    program: 'BS Marine Transportation (BSMT)',
    lecUnits: 3,
    labUnits: 1,
    prerequisites: [],
    yearLevel: 1,
    semester: '1st Semester',
    description: '',
  });

  // Keep synced with shared store
  useEffect(() => {
    const unsubscribe = subscribeSubjects((updated) => {
      setSubjectsList(updated);
    });
    return () => unsubscribe();
  }, []);

  const openCreateModal = () => {
    setEditingSubject(null);
    setFormState({
      subjectCode: '',
      subjectTitle: '',
      program: 'BS Marine Transportation (BSMT)',
      lecUnits: 3,
      labUnits: 1,
      prerequisites: [],
      yearLevel: 1,
      semester: '1st Semester',
      description: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (subject) => {
    setEditingSubject(subject);
    setFormState({
      subjectCode: subject.code || subject.subjectCode || '',
      subjectTitle: subject.title || subject.subjectTitle || '',
      program: subject.program || 'BS Marine Transportation (BSMT)',
      lecUnits: subject.lecUnits ?? subject.lectureUnits ?? 0,
      labUnits: subject.labUnits ?? 0,
      prerequisites: subject.prerequisites || [],
      yearLevel: subject.yearLevel || 1,
      semester: subject.semester || '1st Semester',
      description: subject.description || '',
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingSubject(null);
  };

  const handlePrerequisiteToggle = (code) => {
    setFormState((prev) => {
      const exists = prev.prerequisites.includes(code);
      return {
        ...prev,
        prerequisites: exists
          ? prev.prerequisites.filter((c) => c !== code)
          : [...prev.prerequisites, code],
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formState.subjectCode.trim() || !formState.subjectTitle.trim()) {
      alert('Enter valid subject code and title.');
      return;
    }

    const payload = {
      subjectCode: formState.subjectCode.trim().toUpperCase(),
      subjectTitle: formState.subjectTitle.trim(),
      program: formState.program,
      lecUnits: Number(formState.lecUnits) || 0,
      labUnits: Number(formState.labUnits) || 0,
      totalUnits: (Number(formState.lecUnits) || 0) + (Number(formState.labUnits) || 0),
      prerequisites: formState.prerequisites,
      yearLevel: Number(formState.yearLevel) || 1,
      semester: formState.semester,
      description: formState.description,
    };

    if (editingSubject) {
      updateSubject(editingSubject.id, payload);
    } else {
      addSubject(payload);
    }

    closeModal();
  };

  // Filtered List
  const filteredSubjects = useMemo(() => {
    return subjectsList.filter((s) => {
      const code = s.code || s.subjectCode || '';
      const title = s.title || s.subjectTitle || '';
      const matchesSearch = 
        code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        title.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesProgram = 
        programFilter === 'all' || 
        (s.program && s.program.includes(programFilter));

      return matchesSearch && matchesProgram;
    });
  }, [subjectsList, searchQuery, programFilter]);

  // Total unit calculation for form
  const calculatedTotal = (Number(formState.lecUnits) || 0) + (Number(formState.labUnits) || 0);

  return (
    <div className="subject-setup-canvas">
      {/* 1 Title + 1 Subline Page Header */}
      <header className="subject-header-card">
        <div className="subject-header-left">
          <h1>Subject Master List</h1>
          <p>Create and update subjects for institutional curricula.</p>
        </div>
        <div className="subject-header-actions">
          {onNavigateToCurriculum && (
            <button 
              type="button" 
              className="btn-modal-cancel" 
              onClick={onNavigateToCurriculum}
              title="Open Curriculum Builder"
            >
              Open Curriculum Builder
            </button>
          )}
          <button 
            type="button" 
            className="btn-primary-action" 
            onClick={openCreateModal}
          >
            <Plus size={16} strokeWidth={2.2} />
            <span>+ Create Subject</span>
          </button>
        </div>
      </header>

      {/* Toolbar: Search and Filter */}
      <div className="subject-toolbar">
        <div className="subject-search-box">
          <Search size={16} color="#64748b" />
          <input
            type="text"
            className="subject-search-input"
            placeholder="Search by code or title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="subject-filter-group">
          <select 
            className="subject-select"
            value={programFilter}
            onChange={(e) => setProgramFilter(e.target.value)}
            aria-label="Filter by program"
          >
            <option value="all">All Degree Programs</option>
            <option value="BSMT">BS Marine Transportation (BSMT)</option>
            <option value="BSMarE">BS Marine Engineering (BSMarE)</option>
          </select>
        </div>
      </div>

      {/* Table Card */}
      <div className="subject-table-card">
        <table className="subject-table">
          <thead>
            <tr>
              <th style={{ width: '120px' }}>Subject Code</th>
              <th>Subject Title</th>
              <th>Program</th>
              <th style={{ width: '90px', textAlign: 'right' }}>Lec Units</th>
              <th style={{ width: '90px', textAlign: 'right' }}>Lab Units</th>
              <th style={{ width: '90px', textAlign: 'right' }}>Total Units</th>
              <th>Prerequisites</th>
              <th style={{ width: '90px', textAlign: 'center' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredSubjects.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                  No subjects match the search query.
                </td>
              </tr>
            ) : (
              filteredSubjects.map((subject) => {
                const code = subject.code || subject.subjectCode;
                const title = subject.title || subject.subjectTitle;
                const lec = subject.lecUnits ?? subject.lectureUnits ?? 0;
                const lab = subject.labUnits ?? 0;
                const total = subject.totalUnits ?? (lec + lab);
                const prereqs = subject.prerequisites || [];

                return (
                  <tr key={subject.id}>
                    <td className="subject-code-cell">{code}</td>
                    <td className="subject-title-cell">{title}</td>
                    <td style={{ color: '#475569' }}>{subject.program}</td>
                    <td className="unit-num-cell">{Number(lec).toFixed(1)}</td>
                    <td className="unit-num-cell">{Number(lab).toFixed(1)}</td>
                    <td className="total-unit-cell">{Number(total).toFixed(1)}</td>
                    <td>
                      {prereqs.length > 0 ? (
                        prereqs.map((p) => (
                          <span key={p} className="prereq-badge">{p}</span>
                        ))
                      ) : (
                        <span className="empty-prereq">None</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button 
                        type="button" 
                        className="btn-edit-action" 
                        onClick={() => openEditModal(subject)}
                        title={`Edit ${code}`}
                      >
                        <Edit2 size={13} />
                        <span>Edit</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {/* Footer Counter */}
        <div className="subject-table-footer">
          <span>Showing {filteredSubjects.length} of {subjectsList.length} Subjects</span>
          <span>Verified under CHED CMO No. 67, Series of 2017</span>
        </div>
      </div>

      {/* Create / Edit Subject Modal */}
      {isModalOpen && (
        <div className="subject-modal-backdrop" onClick={closeModal}>
          <div className="subject-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="subject-modal-header">
              <h3>{editingSubject ? 'Edit Subject' : 'Create Subject'}</h3>
              <button 
                type="button" 
                className="btn-modal-close" 
                onClick={closeModal}
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="subject-modal-body">
                <div className="form-group">
                  <label htmlFor="modal-code">Subject Code *</label>
                  <input
                    id="modal-code"
                    type="text"
                    className="form-input"
                    placeholder="e.g. NAV 103"
                    value={formState.subjectCode}
                    onChange={(e) => setFormState({ ...formState, subjectCode: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="modal-title">Subject Title *</label>
                  <input
                    id="modal-title"
                    type="text"
                    className="form-input"
                    placeholder="e.g. Terrestrial Navigation 3"
                    value={formState.subjectTitle}
                    onChange={(e) => setFormState({ ...formState, subjectTitle: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="modal-prog">Degree Program</label>
                  <select
                    id="modal-prog"
                    className="form-input"
                    value={formState.program}
                    onChange={(e) => setFormState({ ...formState, program: e.target.value })}
                  >
                    <option value="BS Marine Transportation (BSMT)">BS Marine Transportation (BSMT)</option>
                    <option value="BS Marine Engineering (BSMarE)">BS Marine Engineering (BSMarE)</option>
                  </select>
                </div>

                <div className="unit-inputs-grid">
                  <div className="form-group">
                    <label htmlFor="modal-lec">Lec Units</label>
                    <input
                      id="modal-lec"
                      type="number"
                      step="0.5"
                      min="0"
                      className="form-input"
                      value={formState.lecUnits}
                      onChange={(e) => setFormState({ ...formState, lecUnits: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="modal-lab">Lab Units</label>
                    <input
                      id="modal-lab"
                      type="number"
                      step="0.5"
                      min="0"
                      className="form-input"
                      value={formState.labUnits}
                      onChange={(e) => setFormState({ ...formState, labUnits: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Total Units</label>
                    <input
                      type="text"
                      className="form-input"
                      value={calculatedTotal.toFixed(1)}
                      readOnly
                      style={{ background: '#f8fafc', fontWeight: 700, color: '#042B4E' }}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Prerequisites (Select Applicable)</label>
                  <div className="prereq-checkbox-list">
                    {subjectsList
                      .filter((s) => (s.code || s.subjectCode) !== formState.subjectCode.trim().toUpperCase())
                      .map((s) => {
                        const code = s.code || s.subjectCode;
                        const isChecked = formState.prerequisites.includes(code);
                        return (
                          <label key={s.id} className="prereq-checkbox-item">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handlePrerequisiteToggle(code)}
                            />
                            <span>{code}</span>
                          </label>
                        );
                      })}
                  </div>
                </div>
              </div>

              <div className="subject-modal-footer">
                <button type="button" className="btn-modal-cancel" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary-action">
                  <Check size={16} />
                  <span>Save Subject</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
