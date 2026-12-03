import React, { useState, useEffect, useMemo } from 'react';
import {
  Building2,
  DoorOpen,
  Plus,
  Power,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  Edit2,
} from 'lucide-react';
import { PageHeader } from './ui/UIPrimitives';
import StatusBadge from './ui/StatusBadge';
import {
  CAMPUSES,
  ROOM_TYPES,
  getFacilities,
  getFacilityRooms,
  getRoomBookingReferences,
  createFacility,
  createFacilityRoom,
  updateFacilityRoom,
  toggleFacilityRoomStatus,
  deleteFacilityRoom,
  subscribeFacilities,
} from '../services/cr001DomainService';
import './CR001CR002Workspaces.css';

/**
 * CR-001: Institution > Facilities & Rooms Master Data Setup
 *
 * Hierarchy: Campus -> Facility (Building/Wing) -> Bookable Room
 * Rules:
 * - Room capacity must be nonnegative whole number
 * - Room codes are unique per campus
 * - Referenced rooms cannot be deleted (deactivation with booking warning preserves history)
 */
export default function InstitutionFacilitiesSetup({ onNavigateToSections }) {
  const [selectedCampusId, setSelectedCampusId] = useState(CAMPUSES[0].id);
  const [facilities, setFacilities] = useState(() => getFacilities());
  const [rooms, setRooms] = useState(() => getFacilityRooms());

  // New Facility inline form
  const [showFacilityForm, setShowFacilityForm] = useState(false);
  const [facilityForm, setFacilityForm] = useState({
    code: '',
    name: '',
    facilityType: 'Academic Building',
  });

  // New / Edit Room form
  const [editingRoomId, setEditingRoomId] = useState(null);
  const [roomForm, setRoomForm] = useState({
    facilityId: 'fac-main-acad',
    roomCode: '',
    roomName: '',
    roomType: 'Lecture Room',
    capacity: 40,
  });

  // Feedback & Deactivation Confirmation
  const [notice, setNotice] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [pendingDeactivate, setPendingDeactivate] = useState(null);

  useEffect(() => {
    const unsub = subscribeFacilities((state) => {
      setFacilities(state.facilities);
      setRooms(state.rooms);
    });
    return unsub;
  }, []);

  const campusFacilities = useMemo(
    () => facilities.filter((f) => f.campusId === selectedCampusId),
    [facilities, selectedCampusId]
  );

  const campusRooms = useMemo(
    () => rooms.filter((r) => r.campusId === selectedCampusId),
    [rooms, selectedCampusId]
  );

  const activeRoomsCount = campusRooms.filter((r) => r.status === 'active').length;
  const totalSeatCapacity = campusRooms
    .filter((r) => r.status === 'active')
    .reduce((sum, r) => sum + Number(r.capacity || 0), 0);

  const handleCampusChange = (campusId) => {
    setSelectedCampusId(campusId);
    const firstFac = facilities.find((f) => f.campusId === campusId);
    setRoomForm((prev) => ({
      ...prev,
      facilityId: firstFac?.id || '',
    }));
    setEditingRoomId(null);
    setPendingDeactivate(null);
    setErrorMsg(null);
    setNotice(null);
  };

  const handleCreateFacility = (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setNotice(null);
    try {
      const created = createFacility({
        campusId: selectedCampusId,
        ...facilityForm,
      });
      setFacilityForm({ code: '', name: '', facilityType: 'Academic Building' });
      setShowFacilityForm(false);
      setRoomForm((prev) => ({ ...prev, facilityId: created.id }));
      setNotice(`Added facility ${created.code} — ${created.name}.`);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleSaveRoom = (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setNotice(null);
    try {
      if (editingRoomId) {
        const updated = updateFacilityRoom(editingRoomId, {
          roomCode: roomForm.roomCode,
          roomName: roomForm.roomName,
          roomType: roomForm.roomType,
          capacity: Number(roomForm.capacity),
        });
        setNotice(`Updated room ${updated.roomCode} — ${updated.roomName} (Capacity: ${updated.capacity}).`);
        setEditingRoomId(null);
      } else {
        const created = createFacilityRoom({
          campusId: selectedCampusId,
          facilityId: roomForm.facilityId || campusFacilities[0]?.id,
          roomCode: roomForm.roomCode,
          roomName: roomForm.roomName,
          roomType: roomForm.roomType,
          capacity: Number(roomForm.capacity),
        });
        setNotice(`Created room ${created.roomCode} — ${created.roomName} (Capacity: ${created.capacity}).`);
      }
      setRoomForm((prev) => ({
        ...prev,
        roomCode: '',
        roomName: '',
        capacity: 40,
      }));
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleStartEditRoom = (room) => {
    setEditingRoomId(room.id);
    setRoomForm({
      facilityId: room.facilityId,
      roomCode: room.roomCode,
      roomName: room.roomName,
      roomType: room.roomType,
      capacity: room.capacity,
    });
    setErrorMsg(null);
    setNotice(null);
  };

  const handleToggleRoom = (room) => {
    setErrorMsg(null);
    setNotice(null);
    const res = toggleFacilityRoomStatus(room.id, { confirmDeactivation: false });
    if (res.requiresConfirmation) {
      setPendingDeactivate({ room, warning: res.warning });
      return;
    }
    setNotice(
      `Room ${res.room.roomCode} is now ${res.room.status === 'active' ? 'Active (bookable)' : 'Inactive'}.`
    );
  };

  const handleConfirmDeactivate = () => {
    if (!pendingDeactivate) return;
    const res = toggleFacilityRoomStatus(pendingDeactivate.room.id, { confirmDeactivation: true });
    setPendingDeactivate(null);
    setNotice(`Room ${res.room.roomCode} deactivated. Historical and existing schedule records preserved.`);
  };

  const handleDeleteRoom = (room) => {
    setErrorMsg(null);
    setNotice(null);
    try {
      deleteFacilityRoom(room.id);
      if (editingRoomId === room.id) setEditingRoomId(null);
      setNotice(`Removed unused room ${room.roomCode} — ${room.roomName}.`);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="navis-workspace-shell" data-testid="institution-facilities-setup">
      <PageHeader
        title="Facilities & Rooms Master Data"
        subtitle="Manage campus buildings, laboratories, simulator halls, and bookable room capacities for section scheduling."
        actions={
          <div className="navis-inline-actions">
            <select
              aria-label="Select Campus"
              className="navis-select"
              style={{ width: 'auto', minWidth: '240px' }}
              value={selectedCampusId}
              onChange={(e) => handleCampusChange(e.target.value)}
            >
              {CAMPUSES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {onNavigateToSections && (
              <button
                type="button"
                className="ui-btn ui-btn--secondary ui-btn--sm"
                onClick={onNavigateToSections}
              >
                <span>Open Sections</span>
              </button>
            )}
          </div>
        }
      />

      {/* KPI Summary */}
      <div className="navis-kpi-strip">
        <div className="navis-kpi-box">
          <span className="navis-kpi-label">Facilities on Campus</span>
          <span className="navis-kpi-value">{campusFacilities.length}</span>
        </div>
        <div className="navis-kpi-box">
          <span className="navis-kpi-label">Total Rooms</span>
          <span className="navis-kpi-value">{campusRooms.length}</span>
        </div>
        <div className="navis-kpi-box">
          <span className="navis-kpi-label">Active Bookable Rooms</span>
          <span className="navis-kpi-value">{activeRoomsCount}</span>
        </div>
        <div className="navis-kpi-box">
          <span className="navis-kpi-label">Active Seat Capacity</span>
          <span className="navis-kpi-value">{totalSeatCapacity}</span>
        </div>
      </div>

      {notice && (
        <div className="navis-banner-success" role="status">
          <CheckCircle2 size={16} />
          <span>{notice}</span>
        </div>
      )}

      {errorMsg && (
        <div className="navis-banner-error" role="alert">
          <AlertCircle size={16} />
          <span>{errorMsg}</span>
        </div>
      )}

      {pendingDeactivate && (
        <div className="navis-banner-warning" role="alert">
          <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
            <span>{pendingDeactivate.warning}</span>
            <div className="navis-inline-actions">
              <button
                type="button"
                className="ui-btn ui-btn--primary ui-btn--sm"
                onClick={handleConfirmDeactivate}
              >
                Confirm Deactivation
              </button>
              <button
                type="button"
                className="ui-btn ui-btn--outline ui-btn--sm"
                onClick={() => setPendingDeactivate(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="navis-split-layout">
        {/* LEFT COLUMN: Facilities & Room Creation Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <Building2 size={15} />
                <span>Facilities (Buildings)</span>
              </h2>
              <button
                type="button"
                className="ui-btn ui-btn--outline ui-btn--sm"
                onClick={() => setShowFacilityForm((v) => !v)}
              >
                <Plus size={14} />
                <span>Add Facility</span>
              </button>
            </div>

            {showFacilityForm && (
              <form onSubmit={handleCreateFacility} style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>
                <div className="navis-field">
                  <label htmlFor="fac-code">Facility Code *</label>
                  <input
                    id="fac-code"
                    type="text"
                    className="navis-input"
                    placeholder="e.g. ENG-BLDG"
                    value={facilityForm.code}
                    onChange={(e) => setFacilityForm({ ...facilityForm, code: e.target.value })}
                    required
                  />
                </div>
                <div className="navis-field">
                  <label htmlFor="fac-name">Facility Name *</label>
                  <input
                    id="fac-name"
                    type="text"
                    className="navis-input"
                    placeholder="e.g. Engineering Laboratory Wing"
                    value={facilityForm.name}
                    onChange={(e) => setFacilityForm({ ...facilityForm, name: e.target.value })}
                    required
                  />
                </div>
                <div className="navis-inline-actions">
                  <button type="submit" className="ui-btn ui-btn--primary ui-btn--sm">Save Facility</button>
                  <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => setShowFacilityForm(false)}>Cancel</button>
                </div>
              </form>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {campusFacilities.map((fac) => {
                const count = campusRooms.filter((r) => r.facilityId === fac.id).length;
                return (
                  <div
                    key={fac.id}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      background: '#f8fafc',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#042a4e' }}>
                        {fac.code} — {fac.name}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#64748b' }}>{fac.facilityType}</div>
                    </div>
                    <span className="navis-card-meta">{count} room(s)</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="navis-card">
            <div className="navis-card-header">
              <h2 className="navis-card-title">
                <DoorOpen size={15} />
                <span>{editingRoomId ? 'Edit Bookable Room' : 'Add Bookable Room'}</span>
              </h2>
            </div>

            <form onSubmit={handleSaveRoom} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div className="navis-field">
                <label htmlFor="room-facility">Facility *</label>
                <select
                  id="room-facility"
                  className="navis-select"
                  value={roomForm.facilityId}
                  onChange={(e) => setRoomForm({ ...roomForm, facilityId: e.target.value })}
                  disabled={Boolean(editingRoomId)}
                >
                  {campusFacilities.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.code} — {f.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="navis-grid-2">
                <div className="navis-field">
                  <label htmlFor="room-code">Room Code *</label>
                  <input
                    id="room-code"
                    type="text"
                    className="navis-input"
                    placeholder="e.g. MAB-205"
                    value={roomForm.roomCode}
                    onChange={(e) => setRoomForm({ ...roomForm, roomCode: e.target.value })}
                    required
                  />
                </div>
                <div className="navis-field">
                  <label htmlFor="room-cap">Capacity *</label>
                  <input
                    id="room-cap"
                    type="number"
                    min="0"
                    step="1"
                    className="navis-input"
                    value={roomForm.capacity}
                    onChange={(e) => setRoomForm({ ...roomForm, capacity: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="navis-field">
                <label htmlFor="room-name">Room Name *</label>
                <input
                  id="room-name"
                  type="text"
                  className="navis-input"
                  placeholder="e.g. Bridge Simulation Lab 2"
                  value={roomForm.roomName}
                  onChange={(e) => setRoomForm({ ...roomForm, roomName: e.target.value })}
                  required
                />
              </div>

              <div className="navis-field">
                <label htmlFor="room-type">Room Type *</label>
                <select
                  id="room-type"
                  className="navis-select"
                  value={roomForm.roomType}
                  onChange={(e) => setRoomForm({ ...roomForm, roomType: e.target.value })}
                >
                  {ROOM_TYPES.map((rt) => (
                    <option key={rt} value={rt}>
                      {rt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="navis-inline-actions">
                <button type="submit" className="ui-btn ui-btn--primary">
                  <Plus size={14} />
                  <span>{editingRoomId ? 'Update Room' : 'Add Room'}</span>
                </button>
                {editingRoomId && (
                  <button
                    type="button"
                    className="ui-btn ui-btn--outline"
                    onClick={() => {
                      setEditingRoomId(null);
                      setRoomForm({
                        facilityId: campusFacilities[0]?.id || '',
                        roomCode: '',
                        roomName: '',
                        roomType: 'Lecture Room',
                        capacity: 40,
                      });
                    }}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </section>
        </div>

        {/* RIGHT COLUMN: Bookable Rooms Directory */}
        <section className="navis-card">
          <div className="navis-card-header">
            <h2 className="navis-card-title">
              <DoorOpen size={15} />
              <span>Bookable Rooms Directory</span>
            </h2>
            <span className="navis-card-meta">Referenced rooms cannot be deleted; deactivate instead</span>
          </div>

          <div className="navis-table-wrap">
            <table className="navis-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Room Name</th>
                  <th>Facility</th>
                  <th>Type</th>
                  <th className="navis-num">Capacity</th>
                  <th className="navis-num">Refs</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {campusRooms.map((room) => {
                  const fac = facilities.find((f) => f.id === room.facilityId);
                  const refs = getRoomBookingReferences(room.id);
                  return (
                    <tr key={room.id}>
                      <td style={{ whiteSpace: 'nowrap' }}><strong>{room.roomCode}</strong></td>
                      <td>{room.roomName}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{fac?.code || '—'}</td>
                      <td>{room.roomType}</td>
                      <td className="navis-num"><strong>{room.capacity}</strong></td>
                      <td className="navis-num">{refs.totalCount}</td>
                      <td>
                        <StatusBadge
                          status={room.status === 'active' ? 'cleared' : 'hold'}
                          label={room.status === 'active' ? 'Active' : 'Inactive'}
                        />
                      </td>
                      <td>
                        <div className="navis-inline-actions" style={{ flexWrap: 'nowrap' }}>
                          <button
                            type="button"
                            className="ui-btn ui-btn--outline ui-btn--sm"
                            onClick={() => handleStartEditRoom(room)}
                            title={`Edit ${room.roomCode}`}
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            type="button"
                            className="ui-btn ui-btn--outline ui-btn--sm"
                            onClick={() => handleToggleRoom(room)}
                            title={room.status === 'active' ? 'Deactivate room' : 'Activate room'}
                          >
                            <Power size={13} />
                            <span>{room.status === 'active' ? 'Deactivate' : 'Activate'}</span>
                          </button>
                          <button
                            type="button"
                            className="ui-btn ui-btn--ghost ui-btn--sm"
                            onClick={() => handleDeleteRoom(room)}
                            title={refs.totalCount > 0 ? 'Referenced room cannot be deleted' : 'Delete unused room'}
                          >
                            <Trash2 size={13} color={refs.totalCount > 0 ? '#94a3b8' : '#dc2626'} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
