import React, { useState, useEffect, useMemo } from 'react';
import {
  subscribeSections,
  getSubjects,
  subscribeSubjects,
  updateSection,
  deleteSection,
} from '../data/examMockData';
import {
  CAMPUSES,
  CANONICAL_WEEKDAYS,
  getNormalizedSections,
  getFacilityRooms,
  getEligibleInstructors,
  subscribeFacilities,
  validateSectionDraft,
  saveManagedSection,
} from '../services/cr001DomainService';
import {
  Plus,
  Sliders,
  Trash2,
  X,
  Check,
  AlertTriangle,
  ArrowLeft,
  Edit2,
  Calendar,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import RowActionMenu from './ui/RowActionMenu';
import './RegistrarSectionSetup.css';
import './CR001CR002Workspaces.css';

const AVAILABLE_PRIORITY_TAGS = [
  'Honor Graduate',
  'Maritime Scholarship',
  'Company Sponsored',
  'Early Bird',
  'Officer Recommend',
  'Engine Cadet Grant',
];

function createEmptyScheduleRow(campusId = 'cmp-main') {
  const rooms = getFacilityRooms({ campusId, activeOnly: true });
  const instructors = getEligibleInstructors({ campusId });
  const fallbackInstructors = instructors.length ? instructors : getEligibleInstructors();
  return {
    id: `row-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    weekdays: ['Mon', 'Wed', 'Fri'],
    startTime: '08:00',
    endTime: '10:00',
    roomId: rooms[0]?.id || '',
    instructorUserId: fallbackInstructors[0]?.id || '',
    meetingType: 'Lecture',
  };
}

export default function RegistrarSectionSetup({ onNavigateToRuns, onNavigateToFacilities }) {
  const [sectionsList, setSectionsList] = useState(() => getNormalizedSections());
  const [subjectsList, setSubjectsList] = useState(() => getSubjects());
  const [facilityTick, setFacilityTick] = useState(0);

  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState('ALL');
  const [selectedCampusFilter, setSelectedCampusFilter] = useState('ALL');

  // Full-Page View Switcher: 'list' | 'form' (CR-001: Create/Edit Section is a full-page form, not a modal)
  const [viewMode, setViewMode] = useState('list');
  const [editingSectionId, setEditingSectionId] = useState(null);
  const [instructorSearch, setInstructorSearch] = useState('');
  const [validationErrors, setValidationErrors] = useState([]);
  const [notice, setNotice] = useState(null);

  // Preferential Slots modal (lightweight secondary action)
  const [isSlotModalOpen, setIsSlotModalOpen] = useState(false);
  const [activeSlotSection, setActiveSlotSection] = useState(null);
  const [slotForm, setSlotForm] = useState({
    totalCapacity: 40,
    preferentialSlots: 5,
    preferentialTags: [],
  });

  // Full-Page Section Form State
  const [sectionDraft, setSectionDraft] = useState(() => ({
    sectionName: '',
    subjectCode: getSubjects()[0]?.code || 'NAV 102',
    program: 'BS Marine Transportation (BSMT)',
    campusId: CAMPUSES[0].id,
    totalCapacity: 35,
    preferentialSlots: 5,
    preferentialTags: ['Honor Graduate', 'Maritime Scholarship'],
    schedules: [createEmptyScheduleRow(CAMPUSES[0].id)],
  }));

  useEffect(() => {
    const unsubSections = subscribeSections(() => setSectionsList(getNormalizedSections()));
    const unsubSubjects = subscribeSubjects((updated) => setSubjectsList(updated));
    const unsubFac = subscribeFacilities(() => setFacilityTick((t) => t + 1));
    return () => {
      unsubSections();
      unsubSubjects();
      unsubFac();
    };
  }, []);

  const campusActiveRooms = useMemo(() => {
    void facilityTick;
    return getFacilityRooms({ campusId: sectionDraft.campusId, activeOnly: true });
  }, [sectionDraft.campusId, facilityTick]);

  const eligibleInstructors = useMemo(
    () => getEligibleInstructors({ search: instructorSearch }),
    [instructorSearch]
  );

  const openCreatePage = () => {
    const defaultCampus = selectedCampusFilter !== 'ALL' ? selectedCampusFilter : CAMPUSES[0].id;
    setEditingSectionId(null);
    setValidationErrors([]);
    setNotice(null);
    setInstructorSearch('');
    setSectionDraft({
      sectionName: '',
      subjectCode:
        selectedSubjectFilter !== 'ALL'
          ? selectedSubjectFilter
          : subjectsList[0]?.code || 'NAV 102',
      program: 'BS Marine Transportation (BSMT)',
      campusId: defaultCampus,
      totalCapacity: 35,
      preferentialSlots: 5,
      preferentialTags: ['Honor Graduate', 'Maritime Scholarship'],
      schedules: [createEmptyScheduleRow(defaultCampus)],
    });
    setViewMode('form');
  };

  const openEditPage = (sec) => {
    setEditingSectionId(sec.id);
    setValidationErrors([]);
    setNotice(null);
    setInstructorSearch('');
    setSectionDraft({
      id: sec.id,
      sectionName: sec.sectionName || sec.sectionCode || '',
      subjectCode: sec.subjectCode,
      program: sec.program || 'BS Marine Transportation (BSMT)',
      campusId: sec.campusId || CAMPUSES[0].id,
      totalCapacity: sec.totalCapacity || sec.capacity || 40,
      preferentialSlots: sec.preferentialSlots || 0,
      preferentialTags: [...(sec.preferentialTags || [])],
      schedules: (sec.schedules || []).map((r) => ({ ...r, weekdays: [...(r.weekdays || [])] })),
    });
    setViewMode('form');
  };

  const handleCampusChangeInForm = (nextCampusId) => {
    const nextRooms = getFacilityRooms({ campusId: nextCampusId, activeOnly: true });
    const nextDefaultRoom = nextRooms[0]?.id || '';
    setSectionDraft((prev) => ({
      ...prev,
      campusId: nextCampusId,
      schedules: prev.schedules.map((row) => ({
        ...row,
        roomId: nextRooms.some((r) => r.id === row.roomId) ? row.roomId : nextDefaultRoom,
      })),
    }));
    setValidationErrors([]);
  };

  const handleToggleWeekday = (rowIndex, day) => {
    setSectionDraft((prev) => {
      const nextSchedules = prev.schedules.map((row, idx) => {
        if (idx !== rowIndex) return row;
        const exists = row.weekdays.includes(day);
        const nextDays = exists
          ? row.weekdays.filter((d) => d !== day)
          : CANONICAL_WEEKDAYS.filter((d) => d === day || row.weekdays.includes(d));
        return { ...row, weekdays: nextDays };
      });
      return { ...prev, schedules: nextSchedules };
    });
    setValidationErrors([]);
  };

  const handleScheduleRowChange = (rowIndex, field, value) => {
    setSectionDraft((prev) => ({
      ...prev,
      schedules: prev.schedules.map((row, idx) =>
        idx === rowIndex ? { ...row, [field]: value } : row
      ),
    }));
    setValidationErrors([]);
  };

  const handleAddScheduleRow = () => {
    setSectionDraft((prev) => ({
      ...prev,
      schedules: [...prev.schedules, createEmptyScheduleRow(prev.campusId)],
    }));
  };

  const handleRemoveScheduleRow = (rowIndex) => {
    setSectionDraft((prev) => {
      if (prev.schedules.length <= 1) return prev;
      return {
        ...prev,
        schedules: prev.schedules.filter((_, idx) => idx !== rowIndex),
      };
    });
    setValidationErrors([]);
  };

  const handlePriorityTagToggle = (tag) => {
    setSectionDraft((prev) => {
      const exists = prev.preferentialTags.includes(tag);
      return {
        ...prev,
        preferentialTags: exists
          ? prev.preferentialTags.filter((t) => t !== tag)
          : [...prev.preferentialTags, tag],
      };
    });
  };

  const handleSaveSectionSubmit = (e) => {
    e.preventDefault();
    const check = validateSectionDraft(
      { ...sectionDraft, id: editingSectionId || undefined },
      sectionsList
    );
    if (!check.valid) {
      setValidationErrors(check.errors);
      return;
    }

    try {
      saveManagedSection({ ...sectionDraft, id: editingSectionId || undefined });
      setSectionsList(getNormalizedSections());
      setNotice(
        editingSectionId
          ? `Updated section ${sectionDraft.sectionName} (${sectionDraft.subjectCode}).`
          : `Created section ${sectionDraft.sectionName} (${sectionDraft.subjectCode}) with ${sectionDraft.schedules.length} schedule row(s).`
      );
      setViewMode('list');
      setEditingSectionId(null);
      setValidationErrors([]);
    } catch (err) {
      setValidationErrors(err.validationErrors || [{ message: err.message }]);
    }
  };

  const openSlotModal = (sec) => {
    setActiveSlotSection(sec);
    setSlotForm({
      totalCapacity: sec.totalCapacity || sec.capacity || 40,
      preferentialSlots: sec.preferentialSlots || 0,
      preferentialTags: [...(sec.preferentialTags || [])],
    });
    setIsSlotModalOpen(true);
  };

  const handleSaveSlotsSubmit = (e) => {
    e.preventDefault();
    if (!activeSlotSection) return;
    updateSection(activeSlotSection.id, {
      totalCapacity: Number(slotForm.totalCapacity) || 40,
      capacity: Number(slotForm.totalCapacity) || 40,
      preferentialSlots: Number(slotForm.preferentialSlots) || 0,
      preferentialTags: slotForm.preferentialTags,
    });
    setSectionsList(getNormalizedSections());
    setIsSlotModalOpen(false);
    setActiveSlotSection(null);
  };

  const filteredSections = useMemo(() => {
    return sectionsList.filter((s) => {
      if (selectedSubjectFilter !== 'ALL' && s.subjectCode !== selectedSubjectFilter) return false;
      if (selectedCampusFilter !== 'ALL' && s.campusId !== selectedCampusFilter) return false;
      return true;
    });
  }, [sectionsList, selectedSubjectFilter, selectedCampusFilter]);

  const totalCapacitySum = filteredSections.reduce(
    (sum, s) => sum + (s.totalCapacity || s.capacity || 0),
    0
  );
  const totalPreferentialSum = filteredSections.reduce(
    (sum, s) => sum + (s.preferentialSlots || 0),
    0
  );

  // ==========================================================================
  // FULL-PAGE CREATE / EDIT SECTION FORM (CR-001)
  // ==========================================================================
  if (viewMode === 'form') {
    return (
      <div className="navis-workspace-shell" data-testid="section-fullpage-form">
        <header className="section-header-card" style={{ marginBottom: 0 }}>
          <div className="section-header-left">
            <h1>{editingSectionId ? 'Edit Section & Schedules' : 'Create New Section'}</h1>
            <p>
              Assign campus-scoped rooms from Facilities &amp; Rooms, registered faculty instructors, and repeatable weekday/time schedules.
            </p>
          </div>
          <div className="section-header-actions">
            {onNavigateToFacilities && (
              <button
                type="button"
                className="ui-btn ui-btn--outline ui-btn--sm"
                onClick={onNavigateToFacilities}
              >
                <Building2 size={14} />
                <span>Manage Facilities &amp; Rooms</span>
              </button>
            )}
            <button
              type="button"
              className="ui-btn ui-btn--secondary ui-btn--sm"
              onClick={() => setViewMode('list')}
            >
              <ArrowLeft size={14} />
              <span>Back to Sections</span>
            </button>
          </div>
        </header>

        {validationErrors.length > 0 && (
          <div className="navis-banner-error" role="alert">
            <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <strong>Schedule or Master Data Validation Blocked Save:</strong>
              {validationErrors.map((err, i) => (
                <span key={i}>• {err.message}</span>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSaveSectionSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Section Identity & Capacity */}
          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">1. Section Details &amp; Capacity</h2>
              <span className="navis-card-meta">Capacity is checked against every assigned room</span>
            </div>

            <div className="navis-grid-3">
              <div className="navis-field">
                <label htmlFor="sec-campus">Campus *</label>
                <select
                  id="sec-campus"
                  className="navis-select"
                  value={sectionDraft.campusId}
                  onChange={(e) => handleCampusChangeInForm(e.target.value)}
                >
                  {CAMPUSES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="navis-field">
                <label htmlFor="sec-name">Section Name *</label>
                <input
                  id="sec-name"
                  type="text"
                  className="navis-input"
                  placeholder="e.g. 2-Charlie"
                  value={sectionDraft.sectionName}
                  onChange={(e) => setSectionDraft({ ...sectionDraft, sectionName: e.target.value })}
                  required
                />
              </div>

              <div className="navis-field">
                <label htmlFor="sec-subj">Offered Subject *</label>
                <select
                  id="sec-subj"
                  className="navis-select"
                  value={sectionDraft.subjectCode}
                  onChange={(e) => setSectionDraft({ ...sectionDraft, subjectCode: e.target.value })}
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

            <div className="navis-grid-3">
              <div className="navis-field">
                <label htmlFor="sec-program">Degree Program</label>
                <select
                  id="sec-program"
                  className="navis-select"
                  value={sectionDraft.program}
                  onChange={(e) => setSectionDraft({ ...sectionDraft, program: e.target.value })}
                >
                  <option value="BS Marine Transportation (BSMT)">BS Marine Transportation (BSMT)</option>
                  <option value="BS Marine Engineering (BSMarE)">BS Marine Engineering (BSMarE)</option>
                  <option value="BS Customs Administration (BSCA)">BS Customs Administration (BSCA)</option>
                </select>
              </div>

              <div className="navis-field">
                <label htmlFor="sec-cap">Section Capacity *</label>
                <input
                  id="sec-cap"
                  type="number"
                  min="1"
                  step="1"
                  className="navis-input"
                  value={sectionDraft.totalCapacity}
                  onChange={(e) =>
                    setSectionDraft({ ...sectionDraft, totalCapacity: Number(e.target.value) })
                  }
                  required
                />
              </div>

              <div className="navis-field">
                <label htmlFor="sec-pref">Preferential Priority Slots</label>
                <input
                  id="sec-pref"
                  type="number"
                  min="0"
                  max={sectionDraft.totalCapacity}
                  step="1"
                  className="navis-input"
                  value={sectionDraft.preferentialSlots}
                  onChange={(e) =>
                    setSectionDraft({ ...sectionDraft, preferentialSlots: Number(e.target.value) })
                  }
                />
              </div>
            </div>
          </section>

          {/* Repeatable Normalized Schedule Rows */}
          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <Calendar size={15} />
                <span>2. Class Schedule Meetings ({sectionDraft.schedules.length})</span>
              </h2>
              <div className="navis-inline-actions">
                <input
                  type="text"
                  aria-label="Filter registered faculty"
                  className="navis-input"
                  style={{ height: '32px', width: '210px' }}
                  placeholder="Filter faculty by name/ID..."
                  value={instructorSearch}
                  onChange={(e) => setInstructorSearch(e.target.value)}
                />
                <button
                  type="button"
                  className="ui-btn ui-btn--secondary ui-btn--sm"
                  onClick={handleAddScheduleRow}
                >
                  <Plus size={14} />
                  <span>Add Schedule Row</span>
                </button>
              </div>
            </div>

            {sectionDraft.schedules.map((row, idx) => {
              const selectedRoom = campusActiveRooms.find((r) => r.id === row.roomId);
              const capWarning =
                selectedRoom && Number(sectionDraft.totalCapacity) > selectedRoom.capacity;

              return (
                <div key={row.id || idx} className="navis-schedule-row-card">
                  <div className="navis-schedule-row-head">
                    <strong style={{ fontSize: '13px', color: '#042a4e' }}>
                      Schedule Row #{idx + 1}
                    </strong>
                    {sectionDraft.schedules.length > 1 && (
                      <button
                        type="button"
                        className="ui-btn ui-btn--ghost ui-btn--sm"
                        onClick={() => handleRemoveScheduleRow(idx)}
                      >
                        <Trash2 size={13} color="#dc2626" />
                        <span>Remove Row</span>
                      </button>
                    )}
                  </div>

                  {/* Individual Weekdays Selector (Mon–Sun) */}
                  <div className="navis-field">
                    <label>Meeting Days (Select Individual Days) *</label>
                    <div className="navis-weekday-group" role="group" aria-label={`Row ${idx + 1} weekdays`}>
                      {CANONICAL_WEEKDAYS.map((day) => {
                        const active = row.weekdays.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            className={`navis-weekday-pill ${active ? 'active' : ''}`}
                            aria-pressed={active}
                            onClick={() => handleToggleWeekday(idx, day)}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Separate Start / End Time + Room + Registered Faculty */}
                  <div className="navis-grid-4">
                    <div className="navis-field">
                      <label htmlFor={`row-start-${idx}`}>Start Time *</label>
                      <input
                        id={`row-start-${idx}`}
                        type="time"
                        className="navis-input"
                        value={row.startTime}
                        onChange={(e) => handleScheduleRowChange(idx, 'startTime', e.target.value)}
                        required
                      />
                    </div>

                    <div className="navis-field">
                      <label htmlFor={`row-end-${idx}`}>End Time *</label>
                      <input
                        id={`row-end-${idx}`}
                        type="time"
                        className="navis-input"
                        value={row.endTime}
                        onChange={(e) => handleScheduleRowChange(idx, 'endTime', e.target.value)}
                        required
                      />
                    </div>

                    <div className="navis-field">
                      <label htmlFor={`row-room-${idx}`}>Room (Campus Facilities) *</label>
                      <select
                        id={`row-room-${idx}`}
                        className="navis-select"
                        value={row.roomId}
                        onChange={(e) => handleScheduleRowChange(idx, 'roomId', e.target.value)}
                        required
                      >
                        <option value="">-- Select Bookable Room --</option>
                        {campusActiveRooms.map((rm) => (
                          <option key={rm.id} value={rm.id}>
                            {rm.roomCode} • {rm.roomName} (Cap: {rm.capacity})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="navis-field">
                      <label htmlFor={`row-inst-${idx}`}>Registered Faculty *</label>
                      <select
                        id={`row-inst-${idx}`}
                        className="navis-select"
                        value={row.instructorUserId}
                        onChange={(e) =>
                          handleScheduleRowChange(idx, 'instructorUserId', e.target.value)
                        }
                        required
                      >
                        <option value="">-- Select Eligible Faculty --</option>
                        {eligibleInstructors.map((inst) => (
                          <option key={inst.id} value={inst.id}>
                            {inst.fullName} ({inst.employeeId})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {capWarning && (
                    <div className="navis-banner-warning">
                      <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: '1px' }} />
                      <span>
                        Section capacity ({sectionDraft.totalCapacity}) exceeds selected room {selectedRoom.roomCode} capacity ({selectedRoom.capacity}).
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </section>

          {/* Priority Eligibility Tags */}
          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">3. Preferential Slot Eligibility Tags</h2>
            </div>
            <div className="priority-tags-grid">
              {AVAILABLE_PRIORITY_TAGS.map((tag) => {
                const isSelected = sectionDraft.preferentialTags.includes(tag);
                return (
                  <label
                    key={tag}
                    className={`priority-tag-option ${isSelected ? 'selected' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handlePriorityTagToggle(tag)}
                    />
                    <span>{tag}</span>
                  </label>
                );
              })}
            </div>
          </section>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <button
              type="button"
              className="ui-btn ui-btn--outline"
              onClick={() => setViewMode('list')}
            >
              Cancel
            </button>
            <button type="submit" className="ui-btn ui-btn--primary">
              <Check size={15} />
              <span>{editingSectionId ? 'Save Section Changes' : 'Create Section'}</span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  // ==========================================================================
  // SECTIONS DIRECTORY TABLE VIEW
  // ==========================================================================
  return (
    <div className="section-setup-canvas">
      <header className="section-header-card">
        <div className="section-header-left">
          <h1>Section Management &amp; Preferential Slots</h1>
          <p>Create sections with campus rooms, registered faculty, and conflict-checked schedules.</p>
        </div>
        <div className="section-header-actions">
          {onNavigateToFacilities && (
            <button
              type="button"
              className="btn-manage-slots"
              onClick={onNavigateToFacilities}
            >
              Facilities &amp; Rooms
            </button>
          )}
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
            onClick={openCreatePage}
          >
            <Plus size={15} strokeWidth={2.2} />
            <span>Add Section</span>
          </button>
        </div>
      </header>

      {notice && (
        <div className="navis-banner-success" role="status" style={{ marginBottom: '12px' }}>
          <CheckCircle2 size={15} />
          <span>{notice}</span>
        </div>
      )}

      {/* Toolbar */}
      <div className="section-toolbar">
        <div className="navis-inline-actions">
          <div className="section-subject-select-wrapper">
            <label htmlFor="filter-campus" style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>
              Campus:
            </label>
            <select
              id="filter-campus"
              className="section-subject-select"
              value={selectedCampusFilter}
              onChange={(e) => setSelectedCampusFilter(e.target.value)}
            >
              <option value="ALL">All Campuses</option>
              {CAMPUSES.map((c) => (
                <option key={c.id} value={c.id}>{c.code}</option>
              ))}
            </select>
          </div>

          <div className="section-subject-select-wrapper">
            <label htmlFor="filter-subject" style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>
              Subject:
            </label>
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
                  No sections found for the selected filters.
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
                    <td className="ui-cell-nowrap" style={{ fontWeight: 600, color: '#042B4E' }}>
                      {sec.subjectCode}
                    </td>
                    <td className="ui-cell-truncate" style={{ color: '#0f172a', maxWidth: '210px' }} title={sec.schedule}>
                      {sec.schedule || `${sec.days} ${sec.time}`}
                    </td>
                    <td className="ui-cell-truncate" style={{ color: '#475569', maxWidth: '160px' }} title={sec.room}>
                      {sec.room}
                    </td>
                    <td className="ui-cell-truncate" style={{ color: '#475569', maxWidth: '170px' }} title={sec.assignedInstructor}>
                      {sec.assignedInstructor}
                    </td>
                    <td className="ui-cell-num" style={{ fontWeight: 600 }}>{cap}</td>
                    <td className="ui-cell-num" style={{ color: enrolled >= cap ? '#dc2626' : '#166534', fontWeight: 600 }}>
                      {enrolled}/{cap}
                    </td>
                    <td className="ui-cell-nowrap" title={tags.join(', ')}>
                      <span className="preferential-slot-badge">{pref} slots</span>
                    </td>
                    <td className="ui-cell-actions">
                      <div className="ui-row-actions">
                        <button
                          type="button"
                          className="btn-manage-slots"
                          onClick={() => openEditPage(sec)}
                          title={`Edit schedule & details for ${secLabel}`}
                        >
                          <Edit2 size={13} />
                          <span>Edit</span>
                        </button>
                        <RowActionMenu
                          ariaLabel={`More actions for ${secLabel}`}
                          actions={[
                            {
                              id: 'edit-section',
                              label: 'Edit Section & Schedules',
                              icon: Edit2,
                              onClick: () => openEditPage(sec),
                            },
                            {
                              id: 'manage-slots',
                              label: 'Manage Priority Slots',
                              icon: Sliders,
                              onClick: () => openSlotModal(sec),
                            },
                            {
                              id: 'delete-section',
                              label: 'Remove Section',
                              icon: Trash2,
                              destructive: true,
                              disabled: enrolled > 0,
                              disabledReason: 'Cannot remove a section with enrolled students',
                              onClick: () => {
                                deleteSection(sec.id);
                                setSectionsList(getNormalizedSections());
                                setNotice(`Removed section ${secLabel} (${sec.subjectCode}).`);
                              },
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

        <div className="section-table-footer">
          <span>Showing {filteredSections.length} of {sectionsList.length} Sections</span>
          <span>Rooms sourced from Facilities &amp; Rooms • Instructors from Registered Faculty</span>
        </div>
      </div>

      {/* Lightweight Preferential Slot Modal */}
      {isSlotModalOpen && activeSlotSection && (
        <div className="section-modal-backdrop" onClick={() => setIsSlotModalOpen(false)}>
          <div className="section-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="section-modal-header">
              <h3>Manage Preferential Slots — {activeSlotSection.sectionName || activeSlotSection.sectionCode}</h3>
              <button
                type="button"
                className="btn-modal-close"
                onClick={() => setIsSlotModalOpen(false)}
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveSlotsSubmit}>
              <div className="section-modal-body">
                <div className="section-form-grid">
                  <div className="form-group">
                    <label htmlFor="slot-cap">Total Section Capacity</label>
                    <input
                      id="slot-cap"
                      type="number"
                      min="1"
                      className="form-input"
                      value={slotForm.totalCapacity}
                      onChange={(e) =>
                        setSlotForm({ ...slotForm, totalCapacity: Number(e.target.value) })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="slot-pref">Reserved Priority Slots</label>
                    <input
                      id="slot-pref"
                      type="number"
                      min="0"
                      max={slotForm.totalCapacity}
                      className="form-input"
                      value={slotForm.preferentialSlots}
                      onChange={(e) =>
                        setSlotForm({ ...slotForm, preferentialSlots: Number(e.target.value) })
                      }
                    />
                  </div>
                </div>
                <div className="priority-tags-grid">
                  {AVAILABLE_PRIORITY_TAGS.map((tag) => {
                    const isSelected = slotForm.preferentialTags.includes(tag);
                    return (
                      <label key={tag} className={`priority-tag-option ${isSelected ? 'selected' : ''}`}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() =>
                            setSlotForm((prev) => ({
                              ...prev,
                              preferentialTags: isSelected
                                ? prev.preferentialTags.filter((t) => t !== tag)
                                : [...prev.preferentialTags, tag],
                            }))
                          }
                        />
                        <span>{tag}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
              <div className="section-modal-footer">
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={() => setIsSlotModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-modal-save">
                  <Check size={14} />
                  <span>Save Slots</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
