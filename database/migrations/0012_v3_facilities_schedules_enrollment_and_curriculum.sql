-- ============================================================================
-- NAVIS EIMS V3 — MIGRATION 0012
-- Coordinated CR-001 Facilities/Rooms, Normalized Section Schedules,
-- Enrollment Requests, Subject Recommendations, Curriculum Assignments,
-- and Published Final Grade Visibility (Conflict C-07)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. INSTITUTION FACILITIES & BOOKABLE ROOMS MASTER DATA (CR-001)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS facilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  code VARCHAR(40) NOT NULL,
  name VARCHAR(160) NOT NULL,
  facility_type VARCHAR(60) NOT NULL DEFAULT 'Academic Building',
  status VARCHAR(20) NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'inactive')),
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, campus_id, code),
  UNIQUE (institution_id, campus_id, id),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id)
);

CREATE TABLE IF NOT EXISTS facility_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE RESTRICT,
  room_code VARCHAR(40) NOT NULL,
  room_name VARCHAR(160) NOT NULL,
  room_type VARCHAR(40) NOT NULL
    CHECK (room_type IN ('Lecture Room', 'Laboratory', 'Simulator Hall', 'Computer Lab', 'Auditorium', 'Other')),
  capacity INT NOT NULL CHECK (capacity >= 0),
  status VARCHAR(20) NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'inactive')),
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, campus_id, room_code),
  UNIQUE (institution_id, campus_id, id),
  FOREIGN KEY (institution_id, campus_id, facility_id) REFERENCES facilities(institution_id, campus_id, id)
);

CREATE INDEX IF NOT EXISTS idx_facility_rooms_campus_status
  ON facility_rooms(institution_id, campus_id, status);

-- ----------------------------------------------------------------------------
-- 2. EXTEND SECTION_SCHEDULES WITH CAMPUS-SCOPED ROOM & INSTRUCTOR FKs (CR-001)
-- ----------------------------------------------------------------------------
ALTER TABLE section_schedules
  ADD COLUMN IF NOT EXISTS institution_id UUID REFERENCES institutions(id) ON DELETE RESTRICT,
  ADD COLUMN IF NOT EXISTS campus_id UUID REFERENCES campuses(id) ON DELETE RESTRICT,
  ADD COLUMN IF NOT EXISTS room_id UUID REFERENCES facility_rooms(id) ON DELETE RESTRICT,
  ADD COLUMN IF NOT EXISTS instructor_user_id UUID REFERENCES users(id) ON DELETE RESTRICT;

CREATE INDEX IF NOT EXISTS idx_section_schedules_room_day
  ON section_schedules(room_id, day_of_week, start_time, end_time)
  WHERE room_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_section_schedules_instructor_day
  ON section_schedules(instructor_user_id, day_of_week, start_time, end_time)
  WHERE instructor_user_id IS NOT NULL;

-- Prevent room deletion if referenced by any schedule row (ON DELETE RESTRICT already enforces FK,
-- plus trigger enforces capacity & active-room checks on insert/update)
CREATE OR REPLACE FUNCTION navis_validate_section_schedule_row()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_section public.course_sections%ROWTYPE;
  v_room public.facility_rooms%ROWTYPE;
  v_has_faculty_role BOOLEAN;
BEGIN
  SELECT * INTO v_section FROM public.course_sections WHERE id = NEW.section_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Course section % does not exist.', NEW.section_id;
  END IF;

  IF NEW.end_time <= NEW.start_time THEN
    RAISE EXCEPTION 'Schedule end_time (%) must be strictly after start_time (%).', NEW.end_time, NEW.start_time;
  END IF;

  IF NEW.room_id IS NOT NULL THEN
    SELECT * INTO v_room FROM public.facility_rooms WHERE id = NEW.room_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Assigned room % does not exist.', NEW.room_id;
    END IF;
    IF v_room.campus_id <> v_section.campus_id THEN
      RAISE EXCEPTION 'Room % does not belong to section campus %.', v_room.room_code, v_section.campus_id;
    END IF;
    IF v_room.status <> 'active' THEN
      RAISE EXCEPTION 'Room % is inactive and cannot be booked for new schedules.', v_room.room_code;
    END IF;
    IF v_section.max_capacity > v_room.capacity THEN
      RAISE EXCEPTION 'Section capacity (%) exceeds room % capacity (%).', v_section.max_capacity, v_room.room_code, v_room.capacity;
    END IF;

    -- Room conflict check (adjacent slots end_time = start_time are allowed)
    IF EXISTS (
      SELECT 1
      FROM public.section_schedules ss
      INNER JOIN public.course_sections cs ON cs.id = ss.section_id
      WHERE ss.id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
        AND cs.term_id = v_section.term_id
        AND cs.status IN ('open', 'closed')
        AND ss.room_id = NEW.room_id
        AND ss.day_of_week = NEW.day_of_week
        AND ss.start_time < NEW.end_time
        AND NEW.start_time < ss.end_time
    ) THEN
      RAISE EXCEPTION 'Room conflict detected for room % on day % (% - %).', v_room.room_code, NEW.day_of_week, NEW.start_time, NEW.end_time;
    END IF;
  END IF;

  IF NEW.instructor_user_id IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1
      FROM public.users u
      INNER JOIN public.user_role_assignments ura ON ura.user_id = u.id
      INNER JOIN public.roles r ON r.id = ura.role_id
      WHERE u.id = NEW.instructor_user_id
        AND u.is_active = TRUE
        AND r.code = 'faculty'
        AND ura.effective_from <= NOW()
        AND (ura.effective_to IS NULL OR ura.effective_to > NOW())
    ) INTO v_has_faculty_role;

    IF NOT v_has_faculty_role THEN
      RAISE EXCEPTION 'Assigned instructor % is not an active registered faculty user.', NEW.instructor_user_id;
    END IF;

    -- Instructor conflict check (adjacent slots allowed)
    IF EXISTS (
      SELECT 1
      FROM public.section_schedules ss
      INNER JOIN public.course_sections cs ON cs.id = ss.section_id
      WHERE ss.id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
        AND cs.term_id = v_section.term_id
        AND cs.status IN ('open', 'closed')
        AND ss.instructor_user_id = NEW.instructor_user_id
        AND ss.day_of_week = NEW.day_of_week
        AND ss.start_time < NEW.end_time
        AND NEW.start_time < ss.end_time
    ) THEN
      RAISE EXCEPTION 'Instructor conflict detected on day % (% - %).', NEW.day_of_week, NEW.start_time, NEW.end_time;
    END IF;
  END IF;

  -- Intra-section conflict check
  IF EXISTS (
    SELECT 1
    FROM public.section_schedules ss
    WHERE ss.id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
      AND ss.section_id = NEW.section_id
      AND ss.day_of_week = NEW.day_of_week
      AND ss.start_time < NEW.end_time
      AND NEW.start_time < ss.end_time
  ) THEN
    RAISE EXCEPTION 'Overlapping schedule rows within section % on day %.', NEW.section_id, NEW.day_of_week;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_section_schedules_validate ON section_schedules;
CREATE TRIGGER trg_section_schedules_validate
  BEFORE INSERT OR UPDATE ON section_schedules
  FOR EACH ROW EXECUTE FUNCTION navis_validate_section_schedule_row();

-- ----------------------------------------------------------------------------
-- 3. CONTINUING STUDENT ENROLLMENT REQUESTS (F79) & SUBJECT RECOMMENDATIONS (F21/F22)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS enrollment_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  term_id UUID NOT NULL REFERENCES academic_terms(id) ON DELETE RESTRICT,
  enrollment_run_id UUID REFERENCES enrollment_runs(id) ON DELETE RESTRICT,
  requested_by_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  status VARCHAR(25) NOT NULL DEFAULT 'submitted'
    CHECK (status IN ('submitted', 'in_review', 'accepted', 'returned', 'cancelled')),
  remarks TEXT,
  reviewed_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, term_id),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id)
);

CREATE TABLE IF NOT EXISTS subject_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  enrollment_id UUID NOT NULL REFERENCES student_enrollments(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  recommended_by_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  recommended_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status VARCHAR(25) NOT NULL DEFAULT 'recommended'
    CHECK (status IN ('recommended', 'confirmed', 'returned', 'superseded')),
  confirmed_by_user_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  confirmed_at TIMESTAMPTZ,
  return_reason TEXT,
  recommended_items_snapshot JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id)
);

-- Extend enrollment_section_items with explicit recommendation vs confirmation tracking
ALTER TABLE enrollment_section_items
  ADD COLUMN IF NOT EXISTS recommendation_id UUID REFERENCES subject_recommendations(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS confirmation_status VARCHAR(25) NOT NULL DEFAULT 'recommended'
    CHECK (confirmation_status IN ('recommended', 'confirmed', 'returned')),
  ADD COLUMN IF NOT EXISTS confirmed_by_user_id UUID REFERENCES users(id) ON DELETE RESTRICT,
  ADD COLUMN IF NOT EXISTS confirmed_at TIMESTAMPTZ;

-- ----------------------------------------------------------------------------
-- 4. STUDENT CURRICULUM ASSIGNMENTS (F83 / F84)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS student_curriculum_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  curriculum_id UUID NOT NULL REFERENCES curricula(id) ON DELETE RESTRICT,
  effective_term_id UUID REFERENCES academic_terms(id) ON DELETE SET NULL,
  assigned_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  FOREIGN KEY (institution_id, campus_id) REFERENCES campuses(institution_id, id)
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_student_active_curriculum_assignment
  ON student_curriculum_assignments(student_id)
  WHERE is_active = TRUE;

-- ----------------------------------------------------------------------------
-- 5. FINAL GRADE PUBLICATION STATUS (CONFLICT C-07 FIX)
-- ----------------------------------------------------------------------------
ALTER TABLE student_final_grades
  ADD COLUMN IF NOT EXISTS publication_status VARCHAR(20) NOT NULL DEFAULT 'draft'
    CHECK (publication_status IN ('draft', 'submitted', 'verified', 'published')),
  ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS published_by_user_id UUID REFERENCES users(id) ON DELETE RESTRICT;

CREATE INDEX IF NOT EXISTS idx_student_final_grades_publication
  ON student_final_grades(student_id, publication_status)
  WHERE publication_status = 'published';

-- Attach updated_at triggers
DROP TRIGGER IF EXISTS trg_facilities_updated_at ON facilities;
CREATE TRIGGER trg_facilities_updated_at BEFORE UPDATE ON facilities FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_facility_rooms_updated_at ON facility_rooms;
CREATE TRIGGER trg_facility_rooms_updated_at BEFORE UPDATE ON facility_rooms FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_enrollment_requests_updated_at ON enrollment_requests;
CREATE TRIGGER trg_enrollment_requests_updated_at BEFORE UPDATE ON enrollment_requests FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();

DROP TRIGGER IF EXISTS trg_subject_recommendations_updated_at ON subject_recommendations;
CREATE TRIGGER trg_subject_recommendations_updated_at BEFORE UPDATE ON subject_recommendations FOR EACH ROW EXECUTE FUNCTION navis_set_updated_at();
