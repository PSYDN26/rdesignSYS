/**
 * NAVIS EIMS V3 — CR-001 & CR-002 DOMAIN SERVICE
 *
 * Covers:
 * - Facilities & Bookable Rooms Master Data (Campus -> Facility -> Room)
 * - Registered Eligible Faculty Master Data (no free-text instructor names)
 * - Normalized Multi-Row Section Scheduling, Conflict Detection & Capacity Checks
 * - Dynamic Charge Catalog & Repeatable Tuition Other Charges (Snapshot-Safe)
 * - Targeted Charges (Group/Section, Program, Individual, Multi-Select, Idempotent)
 * - Accounting Officer Financial-Only Assessment Issuance (CR-002 Separation)
 *
 * NOTE: Uses synthetic in-memory state until Supabase live persistence is activated
 * in Prompt 03C. All validation logic mirrors PostgreSQL constraints in migrations 0012–0016.
 */

import { assertRolePermission } from './portalDomainService.js';
import {
  getSections,
  addSection,
  updateSection,
  getAssessments,
  addAssessment,
  getTuitionRates,
  saveTuitionRate,
  getSubjectRecommendations,
  CADET_JUAN_DELA_CRUZ,
} from '../data/examMockData.js';

export const CANONICAL_WEEKDAYS = Object.freeze([
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
]);

export const ROOM_TYPES = Object.freeze([
  'Lecture Room',
  'Laboratory',
  'Simulator Hall',
  'Computer Lab',
  'Auditorium',
]);

export const CHARGE_CATEGORIES = Object.freeze([
  'Miscellaneous',
  'Laboratory',
  'Facility',
  'Special',
  'Administrative',
]);

export const CHARGE_APPLICABILITY_OPTIONS = Object.freeze([
  'All Students',
  'New Students',
  'Maritime Programs',
  'Lab Courses',
]);

// ============================================================================
// 1. CAMPUSES & FACILITIES / BOOKABLE ROOMS MASTER DATA
// ============================================================================

export const CAMPUSES = Object.freeze([
  { id: 'cmp-main', code: 'MAIN', name: 'SCMBT Main Campus — Manila', status: 'active' },
  { id: 'cmp-subic', code: 'SUBIC', name: 'SCMBT Maritime Campus — Subic', status: 'active' },
]);

let facilitiesStore = [
  {
    id: 'fac-main-acad',
    campusId: 'cmp-main',
    code: 'MAB',
    name: 'Main Academic Building',
    facilityType: 'Academic Building',
    status: 'active',
  },
  {
    id: 'fac-main-sim',
    campusId: 'cmp-main',
    code: 'MSW',
    name: 'Maritime Simulation Wing',
    facilityType: 'Training & Simulation',
    status: 'active',
  },
  {
    id: 'fac-subic-deck',
    campusId: 'cmp-subic',
    code: 'SDEC',
    name: 'Subic Deck & Engine Complex',
    facilityType: 'Maritime Training Complex',
    status: 'active',
  },
];

let facilityRoomsStore = [
  {
    id: 'room-nav-lab-201',
    campusId: 'cmp-main',
    facilityId: 'fac-main-acad',
    roomCode: 'NAV-201',
    roomName: 'Navigation Lab 201',
    roomType: 'Laboratory',
    capacity: 40,
    status: 'active',
  },
  {
    id: 'room-sim-b',
    campusId: 'cmp-main',
    facilityId: 'fac-main-sim',
    roomCode: 'SIM-B',
    roomName: 'Simulator Hall B',
    roomType: 'Simulator Hall',
    capacity: 40,
    status: 'active',
  },
  {
    id: 'room-eng-104',
    campusId: 'cmp-main',
    facilityId: 'fac-main-acad',
    roomCode: 'ENG-104',
    roomName: 'Marine Engineering Lab 104',
    roomType: 'Laboratory',
    capacity: 35,
    status: 'active',
  },
  {
    id: 'room-lec-301',
    campusId: 'cmp-main',
    facilityId: 'fac-main-acad',
    roomCode: 'MAB-301',
    roomName: 'Lecture Room 301',
    roomType: 'Lecture Room',
    capacity: 45,
    status: 'active',
  },
  {
    id: 'room-comp-204',
    campusId: 'cmp-main',
    facilityId: 'fac-main-acad',
    roomCode: 'IT-204',
    roomName: 'Maritime Computing Lab 204',
    roomType: 'Computer Lab',
    capacity: 25,
    status: 'active',
  },
  {
    id: 'room-subic-bridge',
    campusId: 'cmp-subic',
    facilityId: 'fac-subic-deck',
    roomCode: 'SBC-BR1',
    roomName: 'Subic Full-Mission Bridge Simulator',
    roomType: 'Simulator Hall',
    capacity: 30,
    status: 'active',
  },
  {
    id: 'room-subic-lec1',
    campusId: 'cmp-subic',
    facilityId: 'fac-subic-deck',
    roomCode: 'SBC-101',
    roomName: 'Subic Briefing Room 101',
    roomType: 'Lecture Room',
    capacity: 35,
    status: 'active',
  },
];

// Historical room bookings (simulates archived term schedules to test historical reference protection)
const HISTORICAL_ROOM_BOOKINGS = Object.freeze([
  { id: 'hist-bk-001', roomId: 'room-nav-lab-201', termLabel: 'AY 2024–2025 • 1st Sem', sectionCode: 'NAV 101 / 1-Alpha' },
  { id: 'hist-bk-002', roomId: 'room-sim-b', termLabel: 'AY 2024–2025 • 1st Sem', sectionCode: 'SEAM 101 / 1-Alpha' },
]);

const facilityListeners = new Set();
function notifyFacilityListeners() {
  facilityListeners.forEach((cb) => cb({ facilities: [...facilitiesStore], rooms: [...facilityRoomsStore] }));
}

export function subscribeFacilities(cb) {
  facilityListeners.add(cb);
  return () => facilityListeners.delete(cb);
}

export function getCampuses() {
  return [...CAMPUSES];
}

export function getFacilities(campusId = null) {
  if (!campusId || campusId === 'ALL') return [...facilitiesStore];
  return facilitiesStore.filter((f) => f.campusId === campusId);
}

export function getFacilityRooms({ campusId = null, facilityId = null, activeOnly = false } = {}) {
  return facilityRoomsStore.filter((r) => {
    if (campusId && campusId !== 'ALL' && r.campusId !== campusId) return false;
    if (facilityId && facilityId !== 'ALL' && r.facilityId !== facilityId) return false;
    if (activeOnly && r.status !== 'active') return false;
    return true;
  });
}

export function getRoomById(roomId) {
  return facilityRoomsStore.find((r) => r.id === roomId) || null;
}

export function getRoomBookingReferences(roomId) {
  const activeRefs = [];
  const sections = getNormalizedSections();
  sections.forEach((sec) => {
    (sec.schedules || []).forEach((row) => {
      if (row.roomId === roomId) {
        activeRefs.push({
          type: 'active_section',
          sectionId: sec.id,
          label: `${sec.subjectCode} (${sec.sectionName || sec.sectionCode})`,
        });
      }
    });
  });

  const historicalRefs = HISTORICAL_ROOM_BOOKINGS.filter((h) => h.roomId === roomId).map((h) => ({
    type: 'historical_schedule',
    id: h.id,
    label: `${h.termLabel} — ${h.sectionCode}`,
  }));

  return {
    activeRefs,
    historicalRefs,
    totalCount: activeRefs.length + historicalRefs.length,
  };
}

export function createFacility(payload) {
  const code = String(payload.code || '').trim().toUpperCase();
  const name = String(payload.name || '').trim();
  const campusId = payload.campusId;
  const facilityType = String(payload.facilityType || 'Academic Building').trim();

  if (!campusId || !CAMPUSES.some((c) => c.id === campusId)) {
    throw new Error('A valid Campus is required for a facility.');
  }
  if (!code || !name) {
    throw new Error('Facility code and name are required.');
  }
  if (facilitiesStore.some((f) => f.campusId === campusId && f.code.toUpperCase() === code)) {
    throw new Error(`Facility code "${code}" already exists on this campus.`);
  }

  const created = {
    id: `fac-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    campusId,
    code,
    name,
    facilityType,
    status: 'active',
  };
  facilitiesStore = [...facilitiesStore, created];
  notifyFacilityListeners();
  return created;
}

export function createFacilityRoom(payload) {
  const campusId = payload.campusId;
  const facilityId = payload.facilityId;
  const roomCode = String(payload.roomCode || '').trim().toUpperCase();
  const roomName = String(payload.roomName || '').trim();
  const roomType = payload.roomType || 'Lecture Room';
  const capacity = Number(payload.capacity);

  if (!campusId || !CAMPUSES.some((c) => c.id === campusId)) {
    throw new Error('A valid Campus is required for a room.');
  }
  const facility = facilitiesStore.find((f) => f.id === facilityId && f.campusId === campusId);
  if (!facility) {
    throw new Error('Room must belong to a valid Facility on the selected Campus.');
  }
  if (!roomCode || !roomName) {
    throw new Error('Room code and room name are required.');
  }
  if (!Number.isInteger(capacity) || capacity < 0) {
    throw new Error('Room capacity must be a nonnegative whole number.');
  }
  if (facilityRoomsStore.some((r) => r.campusId === campusId && r.roomCode.toUpperCase() === roomCode)) {
    throw new Error(`Room code "${roomCode}" already exists on this campus.`);
  }

  const created = {
    id: `room-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    campusId,
    facilityId,
    roomCode,
    roomName,
    roomType,
    capacity,
    status: payload.status === 'inactive' ? 'inactive' : 'active',
  };
  facilityRoomsStore = [...facilityRoomsStore, created];
  notifyFacilityListeners();
  return created;
}

export function updateFacilityRoom(roomId, updates) {
  const existing = facilityRoomsStore.find((r) => r.id === roomId);
  if (!existing) throw new Error('Room not found.');

  const nextCode = updates.roomCode !== undefined ? String(updates.roomCode).trim().toUpperCase() : existing.roomCode;
  const nextName = updates.roomName !== undefined ? String(updates.roomName).trim() : existing.roomName;
  const nextCapacity = updates.capacity !== undefined ? Number(updates.capacity) : existing.capacity;

  if (!nextCode || !nextName) throw new Error('Room code and room name are required.');
  if (!Number.isInteger(nextCapacity) || nextCapacity < 0) {
    throw new Error('Room capacity must be a nonnegative whole number.');
  }
  if (
    facilityRoomsStore.some(
      (r) => r.id !== roomId && r.campusId === existing.campusId && r.roomCode.toUpperCase() === nextCode
    )
  ) {
    throw new Error(`Room code "${nextCode}" already exists on this campus.`);
  }

  const updated = {
    ...existing,
    roomCode: nextCode,
    roomName: nextName,
    roomType: updates.roomType || existing.roomType,
    capacity: nextCapacity,
  };
  facilityRoomsStore = facilityRoomsStore.map((r) => (r.id === roomId ? updated : r));
  notifyFacilityListeners();
  return updated;
}

export function toggleFacilityRoomStatus(roomId, { confirmDeactivation = false } = {}) {
  const existing = facilityRoomsStore.find((r) => r.id === roomId);
  if (!existing) throw new Error('Room not found.');

  if (existing.status === 'active') {
    const refs = getRoomBookingReferences(roomId);
    if (refs.totalCount > 0 && !confirmDeactivation) {
      return {
        requiresConfirmation: true,
        references: refs,
        warning: `Room ${existing.roomCode} (${existing.roomName}) is referenced by ${refs.activeRefs.length} active section(s) and ${refs.historicalRefs.length} historical booking(s). Deactivating preserves history and prevents future scheduling.`,
      };
    }
    const updated = { ...existing, status: 'inactive' };
    facilityRoomsStore = facilityRoomsStore.map((r) => (r.id === roomId ? updated : r));
    notifyFacilityListeners();
    return { requiresConfirmation: false, room: updated, references: refs };
  }

  const updated = { ...existing, status: 'active' };
  facilityRoomsStore = facilityRoomsStore.map((r) => (r.id === roomId ? updated : r));
  notifyFacilityListeners();
  return { requiresConfirmation: false, room: updated };
}

export function deleteFacilityRoom(roomId) {
  const existing = facilityRoomsStore.find((r) => r.id === roomId);
  if (!existing) throw new Error('Room not found.');

  const refs = getRoomBookingReferences(roomId);
  if (refs.totalCount > 0) {
    const err = new Error(
      `Cannot delete room "${existing.roomCode} — ${existing.roomName}" because it is referenced by ${refs.totalCount} active/historical schedule record(s). Deactivate the room instead.`
    );
    err.code = 'ROOM_REFERENCED_DELETE_BLOCKED';
    throw err;
  }

  facilityRoomsStore = facilityRoomsStore.filter((r) => r.id !== roomId);
  notifyFacilityListeners();
  return { deleted: true, roomId };
}

// ============================================================================
// 2. REGISTERED ELIGIBLE INSTRUCTORS MASTER DATA
// ============================================================================

export const REGISTERED_USERS_DIRECTORY = Object.freeze([
  {
    id: 'usr-fac-001',
    employeeId: 'FAC-2019-0102',
    fullName: 'Capt. Ricardo Mendoza, MM',
    email: 'r.mendoza@scmbt.edu.ph',
    role: 'faculty',
    department: 'Deck Department (BSMT)',
    campusId: 'cmp-main',
    status: 'active',
  },
  {
    id: 'usr-fac-002',
    employeeId: 'FAC-2020-0118',
    fullName: 'C/M Eduardo Morales, MM',
    email: 'e.morales@scmbt.edu.ph',
    role: 'faculty',
    department: 'Deck Department (BSMT)',
    campusId: 'cmp-main',
    status: 'active',
  },
  {
    id: 'usr-fac-003',
    employeeId: 'FAC-2018-0084',
    fullName: 'C/E Roberto Navarro',
    email: 'r.navarro@scmbt.edu.ph',
    role: 'faculty',
    department: 'Engine Department (BSMarE)',
    campusId: 'cmp-main',
    status: 'active',
  },
  {
    id: 'usr-fac-004',
    employeeId: 'FAC-2021-0211',
    fullName: 'Prof. Elena Villanueva, PhD',
    email: 'e.villanueva@scmbt.edu.ph',
    role: 'faculty',
    department: 'General Education & Maritime Law',
    campusId: 'cmp-main',
    status: 'active',
  },
  {
    id: 'usr-fac-005',
    employeeId: 'FAC-2023-0304',
    fullName: 'Capt. Antonio Reyes, MM',
    email: 'a.reyes@scmbt.edu.ph',
    role: 'faculty',
    department: 'Subic Maritime Operations',
    campusId: 'cmp-subic',
    status: 'active',
  },
  {
    id: 'usr-fac-inactive',
    employeeId: 'FAC-2015-0022',
    fullName: 'Capt. Ernesto Soriano (Retired)',
    email: 'e.soriano@scmbt.edu.ph',
    role: 'faculty',
    department: 'Deck Department',
    campusId: 'cmp-main',
    status: 'inactive',
  },
  {
    id: 'usr-cashier-01',
    employeeId: 'FIN-2021-0041',
    fullName: 'Ms. Clarissa Dizon',
    email: 'c.dizon@scmbt.edu.ph',
    role: 'cashier',
    department: 'Cashier Office',
    campusId: 'cmp-main',
    status: 'active',
  },
  {
    id: 'usr-reg-01',
    employeeId: 'REG-2017-0010',
    fullName: 'Atty. F. Morales',
    email: 'f.morales@scmbt.edu.ph',
    role: 'registrar',
    department: 'Registrar Office',
    campusId: 'cmp-main',
    status: 'active',
  },
]);

export function getEligibleInstructors({ campusId = null, search = '' } = {}) {
  const q = String(search || '').trim().toLowerCase();
  return REGISTERED_USERS_DIRECTORY.filter((u) => {
    if (u.role !== 'faculty' || u.status !== 'active') return false;
    if (campusId && campusId !== 'ALL' && u.campusId !== campusId) return false;
    if (q) {
      const hay = `${u.fullName} ${u.employeeId} ${u.department}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function getInstructorById(userId) {
  return REGISTERED_USERS_DIRECTORY.find((u) => u.id === userId) || null;
}

// ============================================================================
// 3. NORMALIZED SECTION SCHEDULING, CONFLICT & CAPACITY VALIDATION
// ============================================================================

export function parseTimeToMinutes(timeStr) {
  if (typeof timeStr !== 'string') return null;
  const match = timeStr.trim().match(/^(\d{2}):(\d{2})$/);
  if (!match) return null;
  const hh = Number(match[1]);
  const mm = Number(match[2]);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return hh * 60 + mm;
}

export function formatScheduleSummary(schedules = []) {
  if (!Array.isArray(schedules) || schedules.length === 0) return 'Unscheduled';
  return schedules
    .map((row) => {
      const days = (row.weekdays || []).join('/');
      return `${days} ${row.startTime}–${row.endTime}`;
    })
    .join(' • ');
}

function parseLegacyDaysToWeekdays(daysStr = '') {
  const s = String(daysStr || '').trim();
  if (!s) return ['Mon', 'Wed', 'Fri'];
  const map = [];
  if (s.includes('MWF')) return ['Mon', 'Wed', 'Fri'];
  if (s.includes('TThS')) return ['Tue', 'Thu', 'Sat'];
  if (s.includes('TTh')) return ['Tue', 'Thu'];
  if (s.toLowerCase().includes('sat')) return ['Sat'];
  if (s.toLowerCase().includes('mon')) map.push('Mon');
  if (s.toLowerCase().includes('tue')) map.push('Tue');
  if (s.toLowerCase().includes('wed')) map.push('Wed');
  if (s.toLowerCase().includes('thu')) map.push('Thu');
  if (s.toLowerCase().includes('fri')) map.push('Fri');
  return map.length ? map : ['Mon', 'Wed'];
}

function parseLegacyTimeRange(timeStr = '') {
  const parts = String(timeStr || '').split('-').map((p) => p.trim());
  const start = parseTimeToMinutes(parts[0]) !== null ? parts[0] : '08:00';
  const end = parseTimeToMinutes(parts[1]) !== null ? parts[1] : '10:00';
  return { startTime: start, endTime: end };
}

function resolveLegacyRoomId(roomText = '') {
  const lower = String(roomText || '').toLowerCase();
  const match = facilityRoomsStore.find(
    (r) =>
      r.roomName.toLowerCase() === lower ||
      r.roomCode.toLowerCase() === lower ||
      lower.includes(r.roomCode.toLowerCase()) ||
      lower.includes('sim') && r.id === 'room-sim-b' ||
      lower.includes('nav') && r.id === 'room-nav-lab-201' ||
      lower.includes('eng') && r.id === 'room-eng-104'
  );
  return match ? match.id : 'room-lec-301';
}

function resolveLegacyInstructorId(nameText = '') {
  const lower = String(nameText || '').toLowerCase();
  const match = REGISTERED_USERS_DIRECTORY.find(
    (u) => u.role === 'faculty' && (u.fullName.toLowerCase() === lower || lower.includes(u.fullName.split(' ')[1]?.toLowerCase() || '___'))
  );
  return match ? match.id : 'usr-fac-001';
}

export function normalizeSectionRecord(sec) {
  if (Array.isArray(sec.schedules) && sec.schedules.length > 0) {
    return {
      ...sec,
      campusId: sec.campusId || 'cmp-main',
      totalCapacity: sec.totalCapacity || sec.capacity || 40,
    };
  }
  const { startTime, endTime } = parseLegacyTimeRange(sec.time || '');
  const roomId = sec.roomId || resolveLegacyRoomId(sec.room);
  const instructorUserId = sec.instructorUserId || resolveLegacyInstructorId(sec.assignedInstructor);
  const room = getRoomById(roomId);
  const instructor = getInstructorById(instructorUserId);

  return {
    ...sec,
    campusId: sec.campusId || room?.campusId || 'cmp-main',
    totalCapacity: sec.totalCapacity || sec.capacity || 40,
    schedules: [
      {
        id: `sched-${sec.id}-1`,
        weekdays: parseLegacyDaysToWeekdays(sec.days),
        startTime,
        endTime,
        roomId,
        instructorUserId,
        meetingType: room?.roomType === 'Simulator Hall' ? 'Simulator' : room?.roomType === 'Laboratory' ? 'Laboratory' : 'Lecture',
      },
    ],
    roomId,
    room: room ? `${room.roomCode} — ${room.roomName}` : sec.room,
    instructorUserId,
    assignedInstructor: instructor ? instructor.fullName : sec.assignedInstructor,
  };
}

export function getNormalizedSections() {
  return getSections().map(normalizeSectionRecord);
}

/**
 * Checks strict overlap: adjacent intervals (e.g. 09:00-10:00 and 10:00-11:00) DO NOT conflict.
 */
export function doScheduleRowsOverlap(rowA, rowB) {
  const daysA = new Set(rowA.weekdays || []);
  const sharedDays = (rowB.weekdays || []).filter((d) => daysA.has(d));
  if (sharedDays.length === 0) return { overlap: false, sharedDays: [] };

  const startA = parseTimeToMinutes(rowA.startTime);
  const endA = parseTimeToMinutes(rowA.endTime);
  const startB = parseTimeToMinutes(rowB.startTime);
  const endB = parseTimeToMinutes(rowB.endTime);
  if (startA === null || endA === null || startB === null || endB === null) {
    return { overlap: false, sharedDays: [] };
  }

  // Strict inequality: endA === startB (adjacent) is allowed!
  const overlap = startA < endB && startB < endA;
  return { overlap, sharedDays };
}

export function validateSectionDraft(draft, existingSections = getNormalizedSections()) {
  const errors = [];
  const sectionName = String(draft.sectionName || '').trim();
  const subjectCode = String(draft.subjectCode || '').trim();
  const campusId = draft.campusId;
  const totalCapacity = Number(draft.totalCapacity);
  const preferentialSlots = Number(draft.preferentialSlots || 0);
  const schedules = Array.isArray(draft.schedules) ? draft.schedules : [];

  if (!sectionName) {
    errors.push({ code: 'SECTION_NAME_REQUIRED', field: 'sectionName', message: 'Section name is required.' });
  }
  if (!subjectCode) {
    errors.push({ code: 'SUBJECT_REQUIRED', field: 'subjectCode', message: 'Offered subject is required.' });
  }
  if (!campusId || !CAMPUSES.some((c) => c.id === campusId)) {
    errors.push({ code: 'CAMPUS_REQUIRED', field: 'campusId', message: 'A valid Campus is required.' });
  }
  if (!Number.isInteger(totalCapacity) || totalCapacity < 1) {
    errors.push({ code: 'INVALID_CAPACITY', field: 'totalCapacity', message: 'Section capacity must be at least 1.' });
  }
  if (preferentialSlots < 0 || preferentialSlots > totalCapacity) {
    errors.push({
      code: 'INVALID_PRIORITY_SLOTS',
      field: 'preferentialSlots',
      message: 'Preferential slots must be between 0 and total section capacity.',
    });
  }
  if (schedules.length === 0) {
    errors.push({ code: 'SCHEDULE_REQUIRED', field: 'schedules', message: 'At least one schedule row is required.' });
  }

  // Row-level validation
  schedules.forEach((row, idx) => {
    const validDays = (row.weekdays || []).filter((d) => CANONICAL_WEEKDAYS.includes(d));
    if (validDays.length === 0) {
      errors.push({
        code: 'WEEKDAYS_REQUIRED',
        rowIndex: idx,
        field: 'weekdays',
        message: `Row ${idx + 1}: Select at least one day of the week (Mon–Sun).`,
      });
    }

    const startMin = parseTimeToMinutes(row.startTime);
    const endMin = parseTimeToMinutes(row.endTime);
    if (startMin === null || endMin === null) {
      errors.push({
        code: 'INVALID_TIME',
        rowIndex: idx,
        field: 'time',
        message: `Row ${idx + 1}: Valid Start Time and End Time are required.`,
      });
    } else if (endMin <= startMin) {
      errors.push({
        code: 'END_BEFORE_START',
        rowIndex: idx,
        field: 'endTime',
        message: `Row ${idx + 1}: End Time (${row.endTime}) must be strictly later than Start Time (${row.startTime}).`,
      });
    }

    const room = getRoomById(row.roomId);
    if (!room) {
      errors.push({
        code: 'INVALID_ROOM',
        rowIndex: idx,
        field: 'roomId',
        message: `Row ${idx + 1}: Select a valid registered Room from Facilities & Rooms.`,
      });
    } else {
      if (room.status !== 'active') {
        errors.push({
          code: 'INACTIVE_ROOM',
          rowIndex: idx,
          field: 'roomId',
          message: `Row ${idx + 1}: Room "${room.roomCode}" is inactive and cannot be scheduled.`,
        });
      }
      if (campusId && room.campusId !== campusId) {
        errors.push({
          code: 'ROOM_CAMPUS_MISMATCH',
          rowIndex: idx,
          field: 'roomId',
          message: `Row ${idx + 1}: Room "${room.roomCode}" belongs to another campus.`,
        });
      }
      if (Number.isInteger(totalCapacity) && totalCapacity > room.capacity) {
        errors.push({
          code: 'ROOM_CAPACITY_EXCEEDED',
          rowIndex: idx,
          field: 'totalCapacity',
          message: `Row ${idx + 1}: Section capacity (${totalCapacity}) exceeds Room "${room.roomCode} — ${room.roomName}" capacity (${room.capacity}).`,
        });
      }
    }

    const instructor = getInstructorById(row.instructorUserId);
    if (!instructor || instructor.role !== 'faculty' || instructor.status !== 'active') {
      errors.push({
        code: 'INVALID_INSTRUCTOR',
        rowIndex: idx,
        field: 'instructorUserId',
        message: `Row ${idx + 1}: Select an active registered Faculty instructor (free-text or non-faculty users are not allowed).`,
      });
    }
  });

  // Intra-section schedule overlap check
  for (let i = 0; i < schedules.length; i += 1) {
    for (let j = i + 1; j < schedules.length; j += 1) {
      const check = doScheduleRowsOverlap(schedules[i], schedules[j]);
      if (check.overlap) {
        errors.push({
          code: 'SECTION_SELF_CONFLICT',
          rowIndex: j,
          field: 'time',
          message: `Section schedule conflict: Row ${i + 1} and Row ${j + 1} overlap on ${check.sharedDays.join(', ')} (${schedules[i].startTime}–${schedules[i].endTime} vs ${schedules[j].startTime}–${schedules[j].endTime}).`,
        });
      }
    }
  }

  // Cross-section conflict check (Room, Instructor, and same Section Name/Code)
  const others = existingSections.filter((s) => s.id !== draft.id);
  schedules.forEach((row, idx) => {
    const room = getRoomById(row.roomId);
    const instructor = getInstructorById(row.instructorUserId);

    others.forEach((otherSec) => {
      const otherLabel = `${otherSec.subjectCode} (${otherSec.sectionName || otherSec.sectionCode})`;
      (otherSec.schedules || []).forEach((otherRow) => {
        const check = doScheduleRowsOverlap(row, otherRow);
        if (!check.overlap) return;

        if (row.roomId && otherRow.roomId === row.roomId) {
          errors.push({
            code: 'ROOM_CONFLICT',
            rowIndex: idx,
            field: 'roomId',
            message: `Row ${idx + 1}: Room conflict in ${room?.roomCode || row.roomId} on ${check.sharedDays.join(', ')} (${row.startTime}–${row.endTime}) with ${otherLabel} (${otherRow.startTime}–${otherRow.endTime}).`,
          });
        }
        if (row.instructorUserId && otherRow.instructorUserId === row.instructorUserId) {
          errors.push({
            code: 'INSTRUCTOR_CONFLICT',
            rowIndex: idx,
            field: 'instructorUserId',
            message: `Row ${idx + 1}: Instructor conflict for ${instructor?.fullName || row.instructorUserId} on ${check.sharedDays.join(', ')} (${row.startTime}–${row.endTime}) with ${otherLabel} (${otherRow.startTime}–${otherRow.endTime}).`,
          });
        }
        const sameSectionName =
          sectionName &&
          (otherSec.sectionName || otherSec.sectionCode || '').toLowerCase() === sectionName.toLowerCase() &&
          otherSec.campusId === campusId;
        if (sameSectionName) {
          errors.push({
            code: 'SECTION_CONFLICT',
            rowIndex: idx,
            field: 'sectionName',
            message: `Row ${idx + 1}: Section "${sectionName}" already has a class (${otherLabel}) on ${check.sharedDays.join(', ')} (${otherRow.startTime}–${otherRow.endTime}).`,
          });
        }
      });
    });
  });

  return { valid: errors.length === 0, errors };
}

export function saveManagedSection(draft) {
  const existing = getNormalizedSections();
  const validation = validateSectionDraft(draft, existing);
  if (!validation.valid) {
    const err = new Error(validation.errors[0].message);
    err.code = validation.errors[0].code;
    err.validationErrors = validation.errors;
    throw err;
  }

  const firstRow = draft.schedules[0];
  const firstRoom = getRoomById(firstRow.roomId);
  const firstInstructor = getInstructorById(firstRow.instructorUserId);
  const uniqueRooms = [...new Set(draft.schedules.map((r) => getRoomById(r.roomId)?.roomCode).filter(Boolean))];
  const uniqueInstructors = [
    ...new Set(draft.schedules.map((r) => getInstructorById(r.instructorUserId)?.fullName).filter(Boolean)),
  ];

  const payload = {
    sectionName: draft.sectionName.trim(),
    sectionCode: draft.sectionName.trim(),
    subjectCode: draft.subjectCode,
    program: draft.program || 'BS Marine Transportation (BSMT)',
    campusId: draft.campusId,
    schedules: draft.schedules.map((r, i) => ({
      ...r,
      id: r.id || `sched-${Date.now()}-${i}`,
      weekdays: CANONICAL_WEEKDAYS.filter((d) => (r.weekdays || []).includes(d)),
    })),
    schedule: formatScheduleSummary(draft.schedules),
    days: (firstRow.weekdays || []).join('/'),
    time: `${firstRow.startTime} - ${firstRow.endTime}`,
    roomId: firstRow.roomId,
    room: uniqueRooms.length > 1 ? `${uniqueRooms[0]} (+${uniqueRooms.length - 1})` : `${firstRoom.roomCode} — ${firstRoom.roomName}`,
    instructorUserId: firstRow.instructorUserId,
    assignedInstructor:
      uniqueInstructors.length > 1 ? `${uniqueInstructors[0]} (+${uniqueInstructors.length - 1})` : firstInstructor.fullName,
    totalCapacity: Number(draft.totalCapacity),
    capacity: Number(draft.totalCapacity),
    preferentialSlots: Number(draft.preferentialSlots || 0),
    preferentialTags: draft.preferentialTags || [],
  };

  if (draft.id) {
    return updateSection(draft.id, payload);
  }
  return addSection(payload);
}

// ============================================================================
// 4. DYNAMIC CHARGE CATALOG & REPEATABLE OTHER CHARGES
// ============================================================================

let chargeCatalogStore = [
  {
    id: 'chg-reg',
    code: 'REG-FEE',
    name: 'Registration Fee',
    description: 'Standard per-term institutional registration processing charge.',
    category: 'Administrative',
    defaultBasis: 'flat',
    defaultAmount: 1500,
    status: 'active',
  },
  {
    id: 'chg-med',
    code: 'MED-DEN',
    name: 'Medical & Dental Fee',
    description: 'Campus clinic, physical screening, and dental wellness coverage.',
    category: 'Miscellaneous',
    defaultBasis: 'flat',
    defaultAmount: 850,
    status: 'active',
  },
  {
    id: 'chg-lib',
    code: 'LIB-FEE',
    name: 'Library & E-Resources Fee',
    description: 'Physical library and maritime digital journal access.',
    category: 'Miscellaneous',
    defaultBasis: 'flat',
    defaultAmount: 600,
    status: 'active',
  },
  {
    id: 'chg-ath',
    code: 'ATH-FEE',
    name: 'Athletic & Physical Training Fee',
    description: 'Maritime PE, swimming pool, and athletic facility upkeep.',
    category: 'Miscellaneous',
    defaultBasis: 'flat',
    defaultAmount: 500,
    status: 'active',
  },
  {
    id: 'chg-it',
    code: 'IT-LMS',
    name: 'Multimedia & LMS Fee',
    description: 'Portal, LMS, and computer lab infrastructure maintenance.',
    category: 'Miscellaneous',
    defaultBasis: 'flat',
    defaultAmount: 450,
    status: 'active',
  },
  {
    id: 'chg-dev',
    code: 'DEV-FEE',
    name: 'Institutional Development Fee',
    description: 'Campus facility modernization and accreditation support.',
    category: 'Facility',
    defaultBasis: 'flat',
    defaultAmount: 750,
    status: 'active',
  },
  {
    id: 'chg-sim',
    code: 'SIM-HALL',
    name: 'Simulator & Practical Hall Fee',
    description: 'Bridge / engine simulator operational hours and STCW consumables.',
    category: 'Laboratory',
    defaultBasis: 'flat',
    defaultAmount: 3500,
    status: 'active',
  },
  {
    id: 'chg-id-rep',
    code: 'ID-REPL',
    name: 'School ID Replacement Charge',
    description: 'Targeted replacement fee for lost or damaged student ID cards.',
    category: 'Special',
    defaultBasis: 'flat',
    defaultAmount: 350,
    status: 'active',
  },
  {
    id: 'chg-swim-gear',
    code: 'STCW-KIT',
    name: 'Basic Safety & Immersion Suit Usage',
    description: 'Targeted maritime training cohort practical kit fee.',
    category: 'Special',
    defaultBasis: 'flat',
    defaultAmount: 1800,
    status: 'active',
  },
  {
    id: 'chg-late-reg',
    code: 'LATE-REG',
    name: 'Late Enrollment Processing Charge',
    description: 'Targeted administrative fee for post-deadline enrollment processing.',
    category: 'Administrative',
    defaultBasis: 'flat',
    defaultAmount: 500,
    status: 'active',
  },
];

// Program-level dynamic other-charge rows keyed by tuitionRate.id
let dynamicOtherChargesByRateId = {
  'tr-bsmt-2024': [
    { id: 'oc-bsmt-1', chargeItemId: 'chg-reg', basis: 'flat', amount: 1500, applicability: 'All Students' },
    { id: 'oc-bsmt-2', chargeItemId: 'chg-med', basis: 'flat', amount: 850, applicability: 'All Students' },
    { id: 'oc-bsmt-3', chargeItemId: 'chg-lib', basis: 'flat', amount: 600, applicability: 'All Students' },
    { id: 'oc-bsmt-4', chargeItemId: 'chg-ath', basis: 'flat', amount: 500, applicability: 'All Students' },
    { id: 'oc-bsmt-5', chargeItemId: 'chg-it', basis: 'flat', amount: 450, applicability: 'All Students' },
    { id: 'oc-bsmt-6', chargeItemId: 'chg-dev', basis: 'flat', amount: 750, applicability: 'All Students' },
    { id: 'oc-bsmt-7', chargeItemId: 'chg-sim', basis: 'flat', amount: 3500, applicability: 'Maritime Programs' },
  ],
  'tr-bsmare-2024': [
    { id: 'oc-bsmare-1', chargeItemId: 'chg-reg', basis: 'flat', amount: 1500, applicability: 'All Students' },
    { id: 'oc-bsmare-2', chargeItemId: 'chg-med', basis: 'flat', amount: 850, applicability: 'All Students' },
    { id: 'oc-bsmare-3', chargeItemId: 'chg-lib', basis: 'flat', amount: 600, applicability: 'All Students' },
    { id: 'oc-bsmare-4', chargeItemId: 'chg-ath', basis: 'flat', amount: 500, applicability: 'All Students' },
    { id: 'oc-bsmare-5', chargeItemId: 'chg-it', basis: 'flat', amount: 450, applicability: 'All Students' },
    { id: 'oc-bsmare-6', chargeItemId: 'chg-dev', basis: 'flat', amount: 750, applicability: 'All Students' },
    { id: 'oc-bsmare-7', chargeItemId: 'chg-sim', basis: 'flat', amount: 4000, applicability: 'Maritime Programs' },
  ],
  'tr-bsca-2024': [
    { id: 'oc-bsca-1', chargeItemId: 'chg-reg', basis: 'flat', amount: 1200, applicability: 'All Students' },
    { id: 'oc-bsca-2', chargeItemId: 'chg-med', basis: 'flat', amount: 750, applicability: 'All Students' },
    { id: 'oc-bsca-3', chargeItemId: 'chg-lib', basis: 'flat', amount: 550, applicability: 'All Students' },
    { id: 'oc-bsca-4', chargeItemId: 'chg-it', basis: 'flat', amount: 400, applicability: 'All Students' },
    { id: 'oc-bsca-5', chargeItemId: 'chg-dev', basis: 'flat', amount: 600, applicability: 'All Students' },
  ],
};

// Frozen issued financial assessment snapshots (immutable once issued!)
let issuedAssessmentSnapshots = [];

const chargeListeners = new Set();
function notifyChargeListeners() {
  chargeListeners.forEach((cb) =>
    cb({
      catalog: [...chargeCatalogStore],
      otherChargesByRateId: { ...dynamicOtherChargesByRateId },
      snapshots: [...issuedAssessmentSnapshots],
    })
  );
}

export function subscribeChargeCatalog(cb) {
  chargeListeners.add(cb);
  return () => chargeListeners.delete(cb);
}

export function getChargeCatalog({ activeOnly = false } = {}) {
  return activeOnly ? chargeCatalogStore.filter((c) => c.status === 'active') : [...chargeCatalogStore];
}

export function getChargeItemById(id) {
  return chargeCatalogStore.find((c) => c.id === id) || null;
}

export function getChargeItemReferenceCount(chargeItemId) {
  let count = 0;
  Object.values(dynamicOtherChargesByRateId).forEach((rows) => {
    if (rows.some((r) => r.chargeItemId === chargeItemId)) count += 1;
  });
  issuedAssessmentSnapshots.forEach((snap) => {
    if ((snap.otherChargesSnapshot || []).some((r) => r.chargeItemId === chargeItemId)) count += 1;
  });
  targetedChargeBatchesStore.forEach((batch) => {
    if (batch.chargeItemId === chargeItemId) count += 1;
  });
  return count;
}

export function createChargeCatalogItem(payload) {
  const code = String(payload.code || '').trim().toUpperCase();
  const name = String(payload.name || '').trim();
  const description = String(payload.description || '').trim();
  const category = payload.category || 'Miscellaneous';
  const defaultBasis = payload.defaultBasis === 'per_unit' ? 'per_unit' : 'flat';
  const defaultAmount = Number(payload.defaultAmount ?? 0);

  if (!code || !name) throw new Error('Charge code and name are required.');
  if (Number.isNaN(defaultAmount) || defaultAmount < 0) {
    throw new Error('Default charge amount must be nonnegative.');
  }
  if (chargeCatalogStore.some((c) => c.code.toUpperCase() === code)) {
    throw new Error(`Charge catalog code "${code}" already exists.`);
  }

  const created = {
    id: `chg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    code,
    name,
    description,
    category,
    defaultBasis,
    defaultAmount,
    status: 'active',
  };
  chargeCatalogStore = [...chargeCatalogStore, created];
  notifyChargeListeners();
  return created;
}

export function toggleChargeCatalogItemStatus(id) {
  const existing = chargeCatalogStore.find((c) => c.id === id);
  if (!existing) throw new Error('Charge catalog item not found.');
  const updated = { ...existing, status: existing.status === 'active' ? 'inactive' : 'active' };
  chargeCatalogStore = chargeCatalogStore.map((c) => (c.id === id ? updated : c));
  notifyChargeListeners();
  return updated;
}

export function deleteChargeCatalogItem(id) {
  const existing = chargeCatalogStore.find((c) => c.id === id);
  if (!existing) throw new Error('Charge catalog item not found.');
  const refCount = getChargeItemReferenceCount(id);
  if (refCount > 0) {
    const err = new Error(
      `Cannot delete charge "${existing.name}" because it is referenced by ${refCount} fee schedule, assessment, or targeted charge record(s). Deactivate it instead.`
    );
    err.code = 'CHARGE_ITEM_REFERENCED_DELETE_BLOCKED';
    throw err;
  }
  chargeCatalogStore = chargeCatalogStore.filter((c) => c.id !== id);
  notifyChargeListeners();
  return { deleted: true, id };
}

export function getDynamicOtherCharges(rateId) {
  if (dynamicOtherChargesByRateId[rateId]) {
    return dynamicOtherChargesByRateId[rateId].map((r) => ({ ...r }));
  }
  return [];
}

export function validateOtherChargeRows(rows = []) {
  const errors = [];
  const seenChargeIds = new Set();

  rows.forEach((row, idx) => {
    const item = getChargeItemById(row.chargeItemId);
    if (!item) {
      errors.push({ rowIndex: idx, code: 'INVALID_CHARGE_ITEM', message: `Row ${idx + 1}: Select a valid Charge Catalog item.` });
    } else if (seenChargeIds.has(row.chargeItemId)) {
      errors.push({
        rowIndex: idx,
        code: 'DUPLICATE_CHARGE_ITEM',
        message: `Row ${idx + 1}: Duplicate charge "${item.name}" is already listed in this fee configuration.`,
      });
    } else {
      seenChargeIds.add(row.chargeItemId);
    }

    const amount = Number(row.amount);
    if (Number.isNaN(amount) || amount < 0) {
      errors.push({
        rowIndex: idx,
        code: 'NEGATIVE_CHARGE_AMOUNT',
        message: `Row ${idx + 1}: Charge amount must be 0 or greater.`,
      });
    }
    if (!['flat', 'per_unit'].includes(row.basis)) {
      errors.push({
        rowIndex: idx,
        code: 'INVALID_CHARGE_BASIS',
        message: `Row ${idx + 1}: Basis must be either "flat" or "per_unit".`,
      });
    }
  });

  return { valid: errors.length === 0, errors };
}

export function computeDynamicAssessmentBreakdown({
  tuitionPerUnit = 650,
  labFeePerUnit = 1200,
  lecUnits = 20,
  labUnits = 6,
  otherChargeRows = [],
  installmentCharge = 500,
  paymentPlan = 'Installment',
  targetedCharges = [],
  downpaymentMinimumPercent = 30,
  prelimPercent = 25,
  midtermPercent = 25,
  finalPercent = 20,
}) {
  const totalUnits = Number(lecUnits) + Number(labUnits);
  const tuitionTotal = totalUnits * Number(tuitionPerUnit || 0);
  const labUnitsTotal = Number(labUnits) * Number(labFeePerUnit || 0);

  const otherChargesSnapshot = otherChargeRows.map((row) => {
    const item = getChargeItemById(row.chargeItemId);
    const qty = row.basis === 'per_unit' ? totalUnits : 1;
    const unitAmount = Number(row.amount || 0);
    const computedAmount = qty * unitAmount;
    return {
      chargeItemId: row.chargeItemId,
      code: item?.code || 'OTHER',
      name: item?.name || 'Other Charge',
      category: item?.category || 'Miscellaneous',
      basis: row.basis,
      applicability: row.applicability || 'All Students',
      quantity: qty,
      unitAmount,
      amount: computedAmount,
    };
  });

  const otherChargesTotal = otherChargesSnapshot.reduce((sum, item) => sum + item.amount, 0);
  const activeTargeted = (targetedCharges || []).filter((t) => t.status === 'posted');
  const targetedChargesTotal = activeTargeted.reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const installmentFee = paymentPlan === 'Installment' ? Number(installmentCharge || 0) : 0;
  const grossTotal = tuitionTotal + labUnitsTotal + otherChargesTotal + targetedChargesTotal + installmentFee;

  return {
    totalUnits,
    tuitionTotal,
    labUnitsTotal,
    otherChargesSnapshot,
    otherChargesTotal,
    targetedChargesSnapshot: activeTargeted.map((t) => ({ ...t })),
    targetedChargesTotal,
    installmentFee,
    grossTotal,
    downpayment: grossTotal * (Number(downpaymentMinimumPercent) / 100),
    prelim: grossTotal * (Number(prelimPercent) / 100),
    midterm: grossTotal * (Number(midtermPercent) / 100),
    final: grossTotal * (Number(finalPercent) / 100),
  };
}

export function saveDynamicTuitionConfiguration(roleKey, ratePayload, otherChargeRows) {
  assertRolePermission(roleKey, 'operate:tuition', 'configure tuition and dynamic other charges');

  if (Number(ratePayload.tuitionPerUnit) < 0 || Number(ratePayload.labFeePerUnit) < 0 || Number(ratePayload.installmentCharge) < 0) {
    throw new Error('Tuition, laboratory, and installment rates must be nonnegative.');
  }
  const validation = validateOtherChargeRows(otherChargeRows);
  if (!validation.valid) {
    const err = new Error(validation.errors[0].message);
    err.code = validation.errors[0].code;
    err.validationErrors = validation.errors;
    throw err;
  }

  const sanitizedRows = otherChargeRows.map((r, i) => ({
    id: r.id || `oc-${ratePayload.id}-${Date.now()}-${i}`,
    chargeItemId: r.chargeItemId,
    basis: r.basis,
    amount: Number(r.amount),
    applicability: r.applicability || 'All Students',
  }));

  dynamicOtherChargesByRateId = {
    ...dynamicOtherChargesByRateId,
    [ratePayload.id]: sanitizedRows,
  };

  // Sync summarized totals to examMockData rate store while preserving already-issued assessment snapshots!
  const flatOtherTotal = sanitizedRows
    .filter((r) => r.basis === 'flat')
    .reduce((sum, r) => sum + Number(r.amount || 0), 0);

  saveTuitionRate({
    ...ratePayload,
    otherCharges: sanitizedRows,
    miscFeeTotal: flatOtherTotal,
  });

  notifyChargeListeners();
  return { rateId: ratePayload.id, otherCharges: sanitizedRows };
}

// ============================================================================
// 5. TARGETED CHARGES (GROUP/SECTION, PROGRAM, INDIVIDUAL, MULTI-SELECT)
// ============================================================================

export const STUDENTS_DIRECTORY = Object.freeze([
  {
    studentNumber: 'SCMBT-2024-0891',
    fullName: 'Juan Dela Cruz',
    campusId: 'cmp-main',
    program: 'BS Marine Transportation (BSMT)',
    programCode: 'BSMT',
    yearLevel: '2nd Year',
    sectionName: '1-Alpha',
    classification: 'Maritime Cadet',
  },
  {
    studentNumber: 'SCMBT-2024-0902',
    fullName: 'Maria Clara Reyes',
    campusId: 'cmp-main',
    program: 'BS Marine Transportation (BSMT)',
    programCode: 'BSMT',
    yearLevel: '2nd Year',
    sectionName: '1-Alpha',
    classification: 'Maritime Cadet',
  },
  {
    studentNumber: 'SCMBT-2024-0914',
    fullName: 'Mark Anthony Bautista',
    campusId: 'cmp-main',
    program: 'BS Marine Transportation (BSMT)',
    programCode: 'BSMT',
    yearLevel: '1st Year',
    sectionName: '1-Bravo',
    classification: 'Maritime Cadet',
  },
  {
    studentNumber: 'SCMBT-2024-0930',
    fullName: 'Carlo Mendoza',
    campusId: 'cmp-main',
    program: 'BS Marine Engineering (BSMarE)',
    programCode: 'BSMarE',
    yearLevel: '2nd Year',
    sectionName: '2-Engine-A',
    classification: 'Maritime Cadet',
  },
  {
    studentNumber: 'SCMBT-2024-0941',
    fullName: 'Aira Villanueva',
    campusId: 'cmp-main',
    program: 'BS Marine Engineering (BSMarE)',
    programCode: 'BSMarE',
    yearLevel: '2nd Year',
    sectionName: '2-Engine-A',
    classification: 'Maritime Cadet',
  },
  {
    studentNumber: 'SCMBT-2024-0955',
    fullName: 'Jose Rizalino Cruz',
    campusId: 'cmp-main',
    program: 'BS Customs Administration (BSCA)',
    programCode: 'BSCA',
    yearLevel: '3rd Year',
    sectionName: '3-Customs-A',
    classification: 'Regular Student',
  },
  {
    studentNumber: 'SCMBT-2024-0968',
    fullName: 'Rafael Santos',
    campusId: 'cmp-subic',
    program: 'BS Marine Transportation (BSMT)',
    programCode: 'BSMT',
    yearLevel: '2nd Year',
    sectionName: 'Subic-1A',
    classification: 'Maritime Cadet',
  },
  {
    studentNumber: 'SCMBT-2024-0979',
    fullName: 'Liza Mae Aquino',
    campusId: 'cmp-subic',
    program: 'BS Customs Administration (BSCA)',
    programCode: 'BSCA',
    yearLevel: '1st Year',
    sectionName: 'Subic-CA1',
    classification: 'Regular Student',
  },
]);

let targetedChargeBatchesStore = [];
let targetedStudentChargesStore = [];
const targetedChargeListeners = new Set();

function notifyTargetedChargeListeners() {
  targetedChargeListeners.forEach((cb) =>
    cb({
      batches: [...targetedChargeBatchesStore],
      entries: [...targetedStudentChargesStore],
    })
  );
}

export function subscribeTargetedCharges(cb) {
  targetedChargeListeners.add(cb);
  return () => targetedChargeListeners.delete(cb);
}

export function getTargetedChargeBatches() {
  return [...targetedChargeBatchesStore];
}

export function getTargetedChargesForStudent(studentNumber, { includeReversed = false } = {}) {
  return targetedStudentChargesStore.filter((entry) => {
    if (entry.studentNumber !== studentNumber) return false;
    if (!includeReversed && entry.status !== 'posted') return false;
    return true;
  });
}

export function getAllTargetedStudentCharges() {
  return [...targetedStudentChargesStore];
}

export function searchStudentsDirectory({ campusId = '', program = '', yearLevel = '', sectionName = '', search = '' } = {}) {
  const q = String(search || '').trim().toLowerCase();
  return STUDENTS_DIRECTORY.filter((st) => {
    if (campusId && campusId !== 'ALL' && st.campusId !== campusId) return false;
    if (program && program !== 'ALL' && st.program !== program && st.programCode !== program) return false;
    if (yearLevel && yearLevel !== 'ALL' && st.yearLevel !== yearLevel) return false;
    if (sectionName && sectionName !== 'ALL' && st.sectionName !== sectionName) return false;
    if (q) {
      const hay = `${st.studentNumber} ${st.fullName} ${st.programCode} ${st.sectionName}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

/**
 * Resolves exact deduplicated recipients from targeting criteria.
 * SAFETY RULE: Never auto-selects all students when selection/filter criteria are empty!
 */
export function resolveTargetedRecipients({
  mode = 'multi_select',
  campusId = '',
  program = '',
  yearLevel = '',
  sectionName = '',
  selectedStudentNumbers = [],
} = {}) {
  const byStudentNo = new Map();

  if (mode === 'individual' || mode === 'multi_select') {
    const picked = Array.isArray(selectedStudentNumbers) ? selectedStudentNumbers : [];
    picked.forEach((sno) => {
      const st = STUDENTS_DIRECTORY.find((s) => s.studentNumber === sno);
      if (st && (!campusId || campusId === 'ALL' || st.campusId === campusId)) {
        byStudentNo.set(st.studentNumber, st);
      }
    });
    return [...byStudentNo.values()];
  }

  if (mode === 'section_group') {
    // Explicit section required — empty section returns ZERO recipients
    if (!sectionName || sectionName === 'ALL') return [];
    STUDENTS_DIRECTORY.forEach((st) => {
      if (st.sectionName !== sectionName) return;
      if (campusId && campusId !== 'ALL' && st.campusId !== campusId) return;
      if (program && program !== 'ALL' && st.program !== program && st.programCode !== program) return;
      if (yearLevel && yearLevel !== 'ALL' && st.yearLevel !== yearLevel) return;
      byStudentNo.set(st.studentNumber, st);
    });
    return [...byStudentNo.values()];
  }

  if (mode === 'program') {
    // Explicit program required — empty program returns ZERO recipients
    if (!program || program === 'ALL') return [];
    STUDENTS_DIRECTORY.forEach((st) => {
      if (st.program !== program && st.programCode !== program) return;
      if (campusId && campusId !== 'ALL' && st.campusId !== campusId) return;
      if (yearLevel && yearLevel !== 'ALL' && st.yearLevel !== yearLevel) return;
      byStudentNo.set(st.studentNumber, st);
    });
    return [...byStudentNo.values()];
  }

  return [];
}

export function previewTargetedChargeBatch(draft) {
  const errors = [];
  const chargeItem = getChargeItemById(draft.chargeItemId);
  const amountPerStudent = Number(draft.amountPerStudent);
  const recipients = resolveTargetedRecipients(draft);

  if (!chargeItem || chargeItem.status !== 'active') {
    errors.push('Select an active Charge Type from the Charge Catalog.');
  }
  if (Number.isNaN(amountPerStudent) || amountPerStudent <= 0) {
    errors.push('Amount per student must be greater than zero.');
  }
  if (!draft.termLabel || !String(draft.termLabel).trim()) {
    errors.push('Academic term is required.');
  }
  if (recipients.length === 0) {
    errors.push('Select at least one explicit target group, program, or student (empty filters never auto-select all students).');
  }
  if (draft.mode === 'individual' && recipients.length > 1) {
    errors.push('Individual mode allows only 1 selected student. Switch to Multiple Selected Students for multi-student posting.');
  }

  return {
    valid: errors.length === 0,
    errors,
    chargeItem,
    recipients,
    recipientCount: recipients.length,
    amountPerStudent: Number.isNaN(amountPerStudent) ? 0 : amountPerStudent,
    totalBatchAmount: Number.isNaN(amountPerStudent) ? 0 : recipients.length * amountPerStudent,
  };
}

export function postTargetedChargeBatch(roleKey, draft) {
  assertRolePermission(roleKey, 'operate:targeted_charges', 'post targeted student charges');

  const idempotencyKey = String(draft.idempotencyKey || '').trim() || `tc-idem-${Date.now()}`;
  const existingBatch = targetedChargeBatchesStore.find((b) => b.idempotencyKey === idempotencyKey);
  if (existingBatch) {
    return { batch: existingBatch, idempotentReplay: true };
  }

  const preview = previewTargetedChargeBatch(draft);
  if (!preview.valid) {
    const err = new Error(preview.errors[0]);
    err.code = 'INVALID_TARGETED_CHARGE';
    err.validationErrors = preview.errors;
    throw err;
  }

  const batchId = `TCB-${new Date().getFullYear()}-${String(targetedChargeBatchesStore.length + 1).padStart(4, '0')}`;
  const postedAt = new Date().toISOString();

  const frozenRecipients = preview.recipients.map((r) => ({
    studentNumber: r.studentNumber,
    fullName: r.fullName,
    campusId: r.campusId,
    programCode: r.programCode,
    yearLevel: r.yearLevel,
    sectionName: r.sectionName,
  }));

  const newEntries = frozenRecipients.map((r, i) => ({
    id: `tce-${batchId}-${i + 1}`,
    batchId,
    idempotencyKey,
    studentNumber: r.studentNumber,
    studentName: r.fullName,
    campusId: r.campusId,
    programCode: r.programCode,
    sectionName: r.sectionName,
    chargeItemId: preview.chargeItem.id,
    chargeCode: preview.chargeItem.code,
    chargeName: preview.chargeItem.name,
    termLabel: draft.termLabel,
    dueDate: draft.dueDate || '2025-01-15',
    remarks: String(draft.remarks || '').trim() || `Targeted ${preview.chargeItem.name}`,
    amount: preview.amountPerStudent,
    status: 'posted',
    postedAt,
    postedBy: draft.postedBy || 'Accounting Officer',
    reversalReason: null,
    reversedAt: null,
  }));

  const batch = {
    id: batchId,
    idempotencyKey,
    mode: draft.mode,
    campusId: draft.campusId || 'ALL',
    termLabel: draft.termLabel,
    dueDate: draft.dueDate || '2025-01-15',
    remarks: String(draft.remarks || '').trim(),
    chargeItemId: preview.chargeItem.id,
    chargeCode: preview.chargeItem.code,
    chargeName: preview.chargeItem.name,
    amountPerStudent: preview.amountPerStudent,
    recipientCount: frozenRecipients.length,
    totalBatchAmount: preview.totalBatchAmount,
    recipientsSnapshot: frozenRecipients,
    postedAt,
    postedBy: draft.postedBy || 'Accounting Officer',
    status: 'posted',
  };

  targetedChargeBatchesStore = [batch, ...targetedChargeBatchesStore];
  targetedStudentChargesStore = [...newEntries, ...targetedStudentChargesStore];
  notifyTargetedChargeListeners();
  notifyChargeListeners();

  return { batch, entries: newEntries, idempotentReplay: false };
}

export function reverseTargetedChargeEntry(roleKey, entryId, reason) {
  assertRolePermission(roleKey, 'operate:targeted_charges', 'reverse posted targeted charge');
  const trimmedReason = String(reason || '').trim();
  if (!trimmedReason) {
    throw new Error('A reversal reason is required to adjust a posted targeted charge.');
  }

  const target = targetedStudentChargesStore.find((e) => e.id === entryId);
  if (!target) throw new Error('Targeted charge entry not found.');
  if (target.status === 'reversed') throw new Error('Targeted charge entry is already reversed.');

  const updated = {
    ...target,
    status: 'reversed',
    reversalReason: trimmedReason,
    reversedAt: new Date().toISOString(),
  };

  targetedStudentChargesStore = targetedStudentChargesStore.map((e) => (e.id === entryId ? updated : e));
  notifyTargetedChargeListeners();
  return updated;
}

// ============================================================================
// 6. CR-002: ACCOUNTING OFFICER FINANCIAL-ONLY ASSESSMENT ISSUANCE
// ============================================================================

export function getAccountingAssessmentRoster() {
  const recommendations = getSubjectRecommendations();
  const assessments = getAssessments();
  const rates = getTuitionRates();

  return STUDENTS_DIRECTORY.map((st) => {
    const rec = recommendations.find((r) => r.studentNumber === st.studentNumber) || null;
    const latestAsm = assessments.find((a) => a.cadetNumber === st.studentNumber) || null;
    const matchedRate =
      rates.find((r) => r.program === st.program || r.program.includes(st.programCode)) || rates[0];
    const targeted = getTargetedChargesForStudent(st.studentNumber);
    const targetedTotal = targeted.reduce((s, t) => s + Number(t.amount || 0), 0);

    // Confirmed subject summary (Read-only for Accounting Officer!)
    const confirmedSubjects =
      rec?.subjects ||
      (st.studentNumber === CADET_JUAN_DELA_CRUZ.studentNumber
        ? [
            { code: 'NAV 102', title: 'Terrestrial & Coastal Navigation 2', sectionCode: '1-Alpha', lecUnits: 3, labUnits: 1, units: 4 },
            { code: 'SEAM 102', title: 'Ship Handling & Seamanship 2', sectionCode: '1-Alpha', lecUnits: 2, labUnits: 1, units: 3 },
          ]
        : [
            { code: `${st.programCode} 101`, title: `${st.programCode} Core Professional Subject 1`, sectionCode: st.sectionName, lecUnits: 3, labUnits: 0, units: 3 },
            { code: `${st.programCode} 102`, title: `${st.programCode} Applied Laboratory 1`, sectionCode: st.sectionName, lecUnits: 2, labUnits: 1, units: 3 },
          ]);

    const totalLecUnits = confirmedSubjects.reduce((s, subj) => s + Number(subj.lecUnits ?? subj.units ?? 3), 0);
    const totalLabUnits = confirmedSubjects.reduce((s, subj) => s + Number(subj.labUnits ?? 0), 0);

    return {
      ...st,
      recommendationStatus: rec?.status || 'confirmed',
      confirmedBy: rec?.confirmedBy || 'Atty. F. Morales (Registrar)',
      confirmedSubjects,
      totalLecUnits,
      totalLabUnits,
      totalUnits: totalLecUnits + totalLabUnits,
      rateScheduleId: matchedRate?.id || 'tr-bsmt-2024',
      latestAssessment: latestAsm,
      targetedCharges: targeted,
      targetedChargesTotal: targetedTotal,
    };
  });
}

export function issueAccountingFinancialAssessment(roleKey, { studentNumber, paymentPlan = 'Installment', issuedBy = 'Accounting Officer' }) {
  assertRolePermission(roleKey, 'operate:accounting_assessment', 'issue financial assessment');

  const rosterEntry = getAccountingAssessmentRoster().find((s) => s.studentNumber === studentNumber);
  if (!rosterEntry) throw new Error(`Student ${studentNumber} not found in roster.`);

  const rate = getTuitionRates().find((r) => r.id === rosterEntry.rateScheduleId) || getTuitionRates()[0];
  const otherRows = getDynamicOtherCharges(rate.id);
  const breakdown = computeDynamicAssessmentBreakdown({
    tuitionPerUnit: rate.tuitionPerUnit,
    labFeePerUnit: rate.labFeePerUnit,
    lecUnits: rosterEntry.totalLecUnits,
    labUnits: rosterEntry.totalLabUnits,
    otherChargeRows: otherRows,
    installmentCharge: rate.installmentCharge,
    paymentPlan,
    targetedCharges: rosterEntry.targetedCharges,
    downpaymentMinimumPercent: rate.downpaymentMinimumPercent ?? 30,
    prelimPercent: rate.prelimPercent ?? 25,
    midtermPercent: rate.midtermPercent ?? 25,
    finalPercent: rate.finalPercent ?? 20,
  });

  const issuedAt = new Date().toISOString();
  const snapshot = Object.freeze({
    id: `asm-snap-${Date.now()}`,
    studentNumber,
    studentName: rosterEntry.fullName,
    program: rosterEntry.program,
    rateScheduleId: rate.id,
    paymentPlan,
    issuedAt,
    issuedBy,
    tuitionTotal: breakdown.tuitionTotal,
    labUnitsTotal: breakdown.labUnitsTotal,
    otherChargesSnapshot: breakdown.otherChargesSnapshot.map((x) => Object.freeze({ ...x })),
    otherChargesTotal: breakdown.otherChargesTotal,
    targetedChargesSnapshot: breakdown.targetedChargesSnapshot.map((x) => Object.freeze({ ...x })),
    targetedChargesTotal: breakdown.targetedChargesTotal,
    installmentFee: breakdown.installmentFee,
    grossTotal: breakdown.grossTotal,
  });

  issuedAssessmentSnapshots = [snapshot, ...issuedAssessmentSnapshots];

  // Record in shared assessments store for Cashier POS & Student Statements
  const createdAssessment = addAssessment({
    cadetNumber: studentNumber,
    cadetName: rosterEntry.fullName,
    program: rosterEntry.program,
    academicTerm: 'AY 2024–2025 • 2nd Semester',
    paymentPlan,
    tuitionTotal: breakdown.tuitionTotal,
    labTotal: breakdown.labUnitsTotal,
    miscTotal: breakdown.otherChargesTotal,
    targetedChargesTotal: breakdown.targetedChargesTotal,
    otherChargesSnapshot: snapshot.otherChargesSnapshot,
    targetedChargesSnapshot: snapshot.targetedChargesSnapshot,
    installmentCharge: breakdown.installmentFee,
    totalAssessment: breakdown.grossTotal,
    downpaymentRequired: breakdown.downpayment,
    paidAmount: rosterEntry.latestAssessment?.paidAmount || 0,
    remainingBalance: Math.max(0, breakdown.grossTotal - (rosterEntry.latestAssessment?.paidAmount || 0)),
    status: 'Issued',
  });

  notifyChargeListeners();
  return { assessment: createdAssessment, snapshot };
}

export function getIssuedAssessmentSnapshots(studentNumber = null) {
  if (!studentNumber) return [...issuedAssessmentSnapshots];
  return issuedAssessmentSnapshots.filter((s) => s.studentNumber === studentNumber);
}
