import React, { useState, useEffect, useMemo } from 'react';
import { 
  getSections, 
  addSection, 
  updateSection, 
  subscribeSections,
  getSubjects,
  subscribeSubjects,
  checkScheduleConflict 
} from '../data/examMockData';
import { Plus, Sliders, Trash2, X, Check, AlertTriangle } from 'lucide-react';
import RowActionMenu from './ui/RowActionMenu';
import './RegistrarSectionSetup.css';

const AVAILABLE_PRIORITY_TAGS = [
  'Honor Graduate',
  'Maritime Scholarship',
  'Company Sponsored',
  'Early Bird',
  'Officer Recommend',
  'Engine Cadet Grant',
];

export default function RegistrarSectionSetup({ onNavigateToRuns }) {
  const [sectionsList, setSectionsList] = useState(getSections());
  const [subjectsList, setSubjectsList] = useState(getSubjects());
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState('ALL');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSlotModalOpen, setIsSlotModalOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(null);
  const [conflictWarning, setConflictWarning] = useState(null);

  // Form State for + Add Section
  const [sectionForm, setSectionForm] = useState({
    sectionName: '1-Alpha',
    subjectCode: 'NAV 102',
    program: 'BS Marine Transportation (BSMT)',
    schedule: 'MWF 08:00 - 10:00',
    days: 'MWF',
    time: '08:00 - 10:00',
    room: 'Simulator Hall B',
    assignedInstructor: 'Capt. Eduardo Morales, MM',
    totalCapacity: 40,
    preferentialSlots: 5,
    preferentialTags: ['Honor Graduate', 'Maritime Scholarship'],
  });

  // Keep synced with shared store
  useEffect(() => {
    const unsubSections = subscribeSections((updated) => setSectionsList(updated));
    const unsubSubjects = subscribeSubjects((updated) => setSubjectsList(updated));
    return () => {
      unsubSections();
      unsubSubjects();
    };
  }, []);

  const openAddModal = () => {
    setConflictWarning(null);
    setSectionForm({
      sectionName: '1-Alpha',
      subjectCode: selectedSubjectFilter !== 'ALL' ? selectedSubjectFilter : (subjectsList[0]?.code || 'NAV 102'),
      program: 'BS Marine Transportation (BSMT)',
      schedule: 'MWF 08:00 - 10:00',
      days: 'MWF',
      time: '08:00 - 10:00',
      room: 'Simulator Hall B',
      assignedInstructor: 'Capt. Eduardo Morales, MM',
      totalCapacity: 40,
      preferentialSlots: 5,
      preferentialTags: ['Honor Graduate', 'Maritime Scholarship'],
    });
    setIsAddModalOpen(true);
  };

  const openSlotModal = (section) => {
    setActiveSection(section);
    setSectionForm({
      ...section,
      totalCapacity: section.totalCapacity || section.capacity || 40,
      preferentialSlots: section.preferentialSlots || 0,
      preferentialTags: section.preferentialTags || [],
    });
    setConflictWarning(null);
    setIsSlotModalOpen(true);
  };

  const closeModals = () => {
    setIsAddModalOpen(false);
    setIsSlotModalOpen(false);
    setActiveSection(null);
    setConflictWarning(null);
  };

  const handlePriorityTagToggle = (tag) => {
    setSectionForm((prev) => {
      const exists = prev.preferentialTags.includes(tag);
      return {
        ...prev,
        preferentialTags: exists
          ? prev.preferentialTags.filter((t) => t !== tag)
          : [...prev.preferentialTags, tag],
      };
    });
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    // Validate conflict against existing sections
    const tempSection = {
      ...sectionForm,
      id: `temp-${Date.now()}`,
    };

    for (const s of sectionsList) {
      if (s.room === sectionForm.room) {
        const conflict = checkScheduleConflict(tempSection, s);
        if (conflict.hasConflict) {
          setConflictWarning(conflict.reason);
          return;
        }
      }
    }

    addSection(sectionForm);
    closeModals();
  };

  const handleSaveSlotsSubmit = (e) => {
    e.preventDefault();
    if (!activeSection) return;

    updateSection(activeSection.id, {
      totalCapacity: Number(sectionForm.totalCapacity) || 40,
      capacity: Number(sectionForm.totalCapacity) || 40,
      preferentialSlots: Number(sectionForm.preferentialSlots) || 0,
      preferentialTags: sectionForm.preferentialTags,
    });

    closeModals();
  };

  // Filtered Sections
  const filteredSections = useMemo(() => {
    if (selectedSubjectFilter === 'ALL') return sectionsList;
    return sectionsList.filter((s) => s.subjectCode === selectedSubjectFilter);
  }, [sectionsList, selectedSubjectFilter]);

  // Aggregate stats
  const totalCapacitySum = filteredSections.reduce((sum, s) => sum + (s.totalCapacity || s.capacity || 0), 0);
  const totalPreferentialSum = filteredSections.reduce((sum, s) => sum + (s.preferentialSlots || 0), 0);

  return (
    <div className="section-setup-canvas">
      {/* 1 Title + 1 Subline Page Header */}
      <header className="section-header-card">
        <div className="section-header-left">
          <h1>Section Management &amp; Preferential Slots</h1>
          <p>Create sections for offered subjects and configure preferential slots.</p>
        </div>
        <div className="section-header-actions">
          {onNavigateToRuns && (
            <button 
              type="button" 
              className="btn-manage-slots"
              onClick={onNavigateToRuns}
              title="Open Enrollment Runs"
            >
              Enrollment Runs
            </button>
          )}
          <button 
            type="button" 
            className="btn-primary-action"
            onClick={openAddModal}
          >
            <Plus size={15} strokeWidth={2.2} />
            <span>Add Section</span>
          </button>
        </div>
      </header>

      {/* Toolbar */}
      <div className="section-toolbar">
        <div className="section-subject-select-wrapper">
          <label htmlFor="filter-subject" style={{ fontSize: '12px', fontWeight: 600, color: '#475569', whiteSpace: 'nowrap' }}>Subject:</label>
          <select
            id="filter-subject"
            className="section-subject-select"
            value={selectedSubjectFilter}
            onChange={(e) => setSelectedSubjectFilter(e.target.value)}
          >
            <option value="ALL">All Offered Subjects ({sectionsList.length})</option>
            {subjectsList.map((subj) => {
              const code = subj.code || subj.subjectCode;
              return (
                <option key={subj.id} value={code}>
                  {code} — {subj.title || subj.subjectTitle}
                </option>
              );
            })}
          </select>
        </div>

        <div className="section-stats-summary">
          <span>Capacity: <strong className="tabular-nums">{totalCapacitySum}</strong></span>
          <span>Priority Slots: <strong className="tabular-nums">{totalPreferentialSum}</strong></span>
        </div>
      </div>

      {/* Table Card */}
      <div className="section-table-card">
        <table className="section-table">
          <thead>
            <tr>
              <th>Section</th>
              <th>Subject</th>
              <th>Schedule</th>
              <th>Room</th>
              <th>Instructor</th>
              <th className="ui-cell-num">Cap</th>
              <th className="ui-cell-num">Enrolled</th>
              <th>Priority Slots</th>
              <th className="ui-cell-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredSections.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                  No sections found for the selected subject.
                </td>
              </tr>
            ) : (
              filteredSections.map((sec) => {
                const cap = sec.totalCapacity || sec.capacity || 40;
                const enrolled = sec.enrolledCount || 0;
                const pref = sec.preferentialSlots || 0;
                const tags = sec.preferentialTags || [];
                const secLabel = sec.sectionName || sec.sectionCode;

                return (
                  <tr key={sec.id}>
                    <td className="section-name-cell ui-cell-nowrap">{secLabel}</td>
                    <td className="ui-cell-nowrap" style={{ fontWeight: 600, color: '#042B4E' }}>{sec.subjectCode}</td>
                    <td className="ui-cell-nowrap" style={{ color: '#0f172a' }}>{sec.schedule || `${sec.days} ${sec.time}`}</td>
                    <td className="ui-cell-truncate" style={{ color: '#475569', maxWidth: '150px' }} title={sec.room}>{sec.room}</td>
                    <td className="ui-cell-truncate" style={{ color: '#475569', maxWidth: '170px' }} title={sec.assignedInstructor}>{sec.assignedInstructor}</td>
                    <td className="ui-cell-num" style={{ fontWeight: 600 }}>{cap}</td>
                    <td className="ui-cell-num" style={{ color: enrolled >= cap ? '#dc2626' : '#166534', fontWeight: 600 }}>
                      {enrolled}/{cap}
                    </td>
                    <td className="ui-cell-nowrap" title={tags.join(', ')}>
                      <span className="preferential-slot-badge">{pref} slots</span>
                      {tags.length > 0 && (
                        <span className="priority-tag-pill" style={{ marginLeft: '6px' }}>
                          {tags[0]}{tags.length > 1 ? ` +${tags.length - 1}` : ''}
                        </span>
                      )}
                    </td>
                    <td className="ui-cell-actions">
                      <div className="ui-row-actions">
                        <button
                          type="button"
                          className="btn-manage-slots"
                          onClick={() => openSlotModal(sec)}
                          title={`Manage slots for ${secLabel}`}
                        >
                          <Sliders size={13} />
                          <span>Slots</span>
                        </button>
                        <RowActionMenu
                          ariaLabel={`More actions for ${secLabel}`}
                          actions={[
                            {
                              id: 'manage-slots',
                              label: 'Manage Slots',
                              icon: Sliders,
                              onClick: () => openSlotModal(sec),
                            },
                            {
                              id: 'delete-section',
                              label: 'Remove Section',
                              icon: Trash2,
                              destructive: true,
                              disabled: enrolled > 0,
                              disabledReason: 'Cannot remove a section with enrolled cadets',
                              onClick: () => {},
                            },
                          ]}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {/* Footer Counter */}
        <div className="section-table-footer">
          <span>Showing {filteredSections.length} of {sectionsList.length} Sections</span>
          <span>Verified under SCMBT Academic Regulations</span>
        </div>
      </div>

      {/* Modal: + Add Section */}
      {isAddModalOpen && (
        <div className="section-modal-backdrop" onClick={closeModals}>
          <div className="section-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="section-modal-header">
              <h3>Create New Section</h3>
              <button type="button" className="btn-modal-close" onClick={closeModals} aria-label="Close dialog">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit}>
              <div className="section-modal-body">
                {conflictWarning && (
                  <div className="conflict-warning-box">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, marginBottom: '2px' }}>
                      <AlertTriangle size={14} />
                      <span>Schedule Conflict Detected</span>
                    </div>
                    <span>{conflictWarning}</span>
                  </div>
                )}

                <div className="section-form-grid">
                  <div className="form-group">
                    <label htmlFor="sec-name">Section Name *</label>
                    <input
                      id="sec-name"
                      type="text"
                      className="form-input"
                      placeholder="e.g. 1-Alpha"
                      value={sectionForm.sectionName}
                      onChange={(e) => setSectionForm({ ...sectionForm, sectionName: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="sec-subj">Offered Subject *</label>
                    <select
                      id="sec-subj"
                      className="form-input"
                      value={sectionForm.subjectCode}
                      onChange={(e) => setSectionForm({ ...sectionForm, subjectCode: e.target.value })}
                    >
                      {subjectsList.map((s) => {
                        const code = s.code || s.subjectCode;
                        return (
                          <option key={s.id} value={code}>
                            {code} — {s.title || s.subjectTitle}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>

                <div className="section-form-grid">
                  <div className="form-group">
                    <label htmlFor="sec-days">Days</label>
                    <select
                      id="sec-days"
                      className="form-input"
                      value={sectionForm.days}
                      onChange={(e) => setSectionForm({ 
                        ...sectionForm, 
                        days: e.target.value,
                        schedule: `${e.target.value} ${sectionForm.time}`
                      })}
                    >
                      <option value="MWF">MWF (Mon / Wed / Fri)</option>
                      <option value="TThS">TThS (Tue / Thu / Sat)</option>
                      <option value="TTh">TTh (Tue / Thu)</option>
                      <option value="Saturday">Saturday Only</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="sec-time">Time</label>
                    <input
                      id="sec-time"
                      type="text"
                      className="form-input"
                      placeholder="e.g. 08:00 - 10:00"
                      value={sectionForm.time}
                      onChange={(e) => setSectionForm({ 
                        ...sectionForm, 
                        time: e.target.value,
                        schedule: `${sectionForm.days} ${e.target.value}`
                      })}
                    />
                  </div>
                </div>

                <div className="section-form-grid">
                  <div className="form-group">
                    <label htmlFor="sec-room">Room</label>
                    <input
                      id="sec-room"
                      type="text"
                      className="form-input"
                      placeholder="e.g. Simulator Hall B"
                      value={sectionForm.room}
                      onChange={(e) => setSectionForm({ ...sectionForm, room: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="sec-inst">Instructor</label>
                    <input
                      id="sec-inst"
                      type="text"
                      className="form-input"
                      placeholder="e.g. Capt. Eduardo Morales, MM"
                      value={sectionForm.assignedInstructor}
                      onChange={(e) => setSectionForm({ ...sectionForm, assignedInstructor: e.target.value })}
                    />
                  </div>
                </div>

                <div className="section-form-grid">
                  <div className="form-group">
                    <label htmlFor="sec-cap">Total Capacity</label>
                    <input
                      id="sec-cap"
                      type="number"
                      min="1"
                      className="form-input"
                      value={sectionForm.totalCapacity}
                      onChange={(e) => setSectionForm({ ...sectionForm, totalCapacity: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="sec-pref">Preferential Slots</label>
                    <input
                      id="sec-pref"
                      type="number"
                      min="0"
                      max={sectionForm.totalCapacity}
                      className="form-input"
                      value={sectionForm.preferentialSlots}
                      onChange={(e) => setSectionForm({ ...sectionForm, preferentialSlots: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Preferential Priority Tags</label>
                  <div className="section-tags-box">
                    {AVAILABLE_PRIORITY_TAGS.map((tag) => (
                      <label key={tag} className="section-tag-checkbox">
                        <input
                          type="checkbox"
                          checked={sectionForm.preferentialTags.includes(tag)}
                          onChange={() => handlePriorityTagToggle(tag)}
                        />
                        <span>{tag}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="section-modal-footer">
                <button type="button" className="btn-modal-cancel" onClick={closeModals}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary-action">
                  <Check size={16} />
                  <span>Save Section</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Manage Slots */}
      {isSlotModalOpen && activeSection && (
        <div className="section-modal-backdrop" onClick={closeModals}>
          <div className="section-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="section-modal-header">
              <h3>Manage Slots — {activeSection.sectionName || activeSection.sectionCode} ({activeSection.subjectCode})</h3>
              <button type="button" className="btn-modal-close" onClick={closeModals} aria-label="Close dialog">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveSlotsSubmit}>
              <div className="section-modal-body">
                <p style={{ margin: 0, fontSize: '0.8125rem', color: '#64748b' }}>
                  Update total capacity and reserve preferential slots for priority groups.
                </p>

                <div className="section-form-grid">
                  <div className="form-group">
                    <label htmlFor="slot-cap">Total Capacity</label>
                    <input
                      id="slot-cap"
                      type="number"
                      min={activeSection.enrolledCount || 1}
                      className="form-input"
                      value={sectionForm.totalCapacity}
                      onChange={(e) => setSectionForm({ ...sectionForm, totalCapacity: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="slot-pref">Preferential Slots</label>
                    <input
                      id="slot-pref"
                      type="number"
                      min="0"
                      max={sectionForm.totalCapacity}
                      className="form-input"
                      value={sectionForm.preferentialSlots}
                      onChange={(e) => setSectionForm({ ...sectionForm, preferentialSlots: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Priority Group Tags</label>
                  <div className="section-tags-box">
                    {AVAILABLE_PRIORITY_TAGS.map((tag) => (
                      <label key={tag} className="section-tag-checkbox">
                        <input
                          type="checkbox"
                          checked={sectionForm.preferentialTags.includes(tag)}
                          onChange={() => handlePriorityTagToggle(tag)}
                        />
                        <span>{tag}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="section-modal-footer">
                <button type="button" className="btn-modal-cancel" onClick={closeModals}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary-action">
                  <Check size={16} />
                  <span>Save Section</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
