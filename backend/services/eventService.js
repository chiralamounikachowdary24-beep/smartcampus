const { getAll, getOne, runQuery, runTransaction } = require('../config/sqlite');
const { AppError } = require('../middleware/errorMiddleware');

async function getAllEvents({ status, eventType, search, createdBy } = {}) {
  const conditions = [];
  const params = [];

  if (status) {
    conditions.push('e.status = ?');
    params.push(status);
  }
  if (eventType) {
    conditions.push('e.event_type = ?');
    params.push(eventType);
  }
  if (createdBy) {
    conditions.push('e.created_by = ?');
    params.push(createdBy);
  }
  if (search) {
    conditions.push('(LOWER(e.title) LIKE ? OR LOWER(e.description) LIKE ? OR LOWER(e.location) LIKE ?)');
    const pattern = `%${search.toLowerCase().trim()}%`;
    params.push(pattern, pattern, pattern);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  return getAll(
    `SELECT e.*,
      (SELECT COUNT(*) FROM event_registrations er WHERE er.event_id = e.id AND er.participation_status != 'cancelled') AS registration_count
     FROM events e
     ${whereClause}
     ORDER BY e.event_date ASC`,
    params
  );
}

async function getEventById(id) {
  const event = await getOne(
    `SELECT e.*,
      (SELECT COUNT(*) FROM event_registrations er WHERE er.event_id = e.id AND er.participation_status != 'cancelled') AS registration_count
     FROM events e
     WHERE e.id = ?`,
    [id]
  );
  if (!event) {
    throw new AppError('Event not found.', 404);
  }
  return event;
}

async function createEvent({
  title,
  description,
  event_type,
  event_date,
  location,
  registration_deadline,
  created_by,
  role,
}) {
  // Admin-created events are approved immediately; faculty-created events start as pending
  const initialStatus = role === 'ADMIN' ? 'approved' : 'pending';

  const result = await runQuery(
    `INSERT INTO events (title, description, event_type, event_date, location, registration_deadline, created_by, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      title.trim(),
      description.trim(),
      event_type,
      event_date,
      location.trim(),
      registration_deadline,
      created_by.toString(),
      initialStatus,
    ]
  );

  return getEventById(result.lastID);
}

async function updateEvent(id, payload, { user }) {
  const existing = await getEventById(id);

  if (user.role === 'FACULTY' && existing.created_by !== user._id.toString()) {
    throw new AppError('You can only update events you created.', 403);
  }

  const nextStatus =
    user.role === 'ADMIN' && payload.status !== undefined ? payload.status : existing.status;

  await runQuery(
    `UPDATE events
     SET title = ?, description = ?, event_type = ?, event_date = ?, location = ?, registration_deadline = ?, status = ?
     WHERE id = ?`,
    [
      payload.title !== undefined ? payload.title.trim() : existing.title,
      payload.description !== undefined ? payload.description.trim() : existing.description,
      payload.event_type !== undefined ? payload.event_type : existing.event_type,
      payload.event_date !== undefined ? payload.event_date : existing.event_date,
      payload.location !== undefined ? payload.location.trim() : existing.location,
      payload.registration_deadline !== undefined
        ? payload.registration_deadline
        : existing.registration_deadline,
      nextStatus,
      id,
    ]
  );

  return getEventById(id);
}

async function deleteEvent(id, { user }) {
  const existing = await getEventById(id);
  if (user.role === 'FACULTY' && existing.created_by !== user._id.toString()) {
    throw new AppError('You can only delete events you created.', 403);
  }
  await runQuery('DELETE FROM events WHERE id = ?', [id]);
  return { deletedId: Number(id) };
}

async function registerStudentForEvent(eventId, userId) {
  const event = await getEventById(eventId);
  if (event.status !== 'approved') {
    throw new AppError('Registration is only open for approved events.', 400);
  }

  const student = await getOne('SELECT id FROM students WHERE user_id = ?', [userId.toString()]);
  if (!student) {
    throw new AppError('Student profile not found for this account.', 404);
  }

  const existing = await getOne(
    'SELECT * FROM event_registrations WHERE student_id = ? AND event_id = ?',
    [student.id, Number(eventId)]
  );

  if (existing && existing.participation_status !== 'cancelled') {
    throw new AppError('You are already registered for this event.', 409);
  }

  if (existing && existing.participation_status === 'cancelled') {
    await runQuery(
      "UPDATE event_registrations SET participation_status = 'registered', registration_date = CURRENT_TIMESTAMP WHERE id = ?",
      [existing.id]
    );
    return getOne('SELECT * FROM event_registrations WHERE id = ?', [existing.id]);
  }

  const result = await runQuery(
    "INSERT INTO event_registrations (student_id, event_id, participation_status) VALUES (?, ?, 'registered')",
    [student.id, Number(eventId)]
  );

  return getOne('SELECT * FROM event_registrations WHERE id = ?', [result.lastID]);
}

async function cancelEventRegistration(eventId, userId) {
  const student = await getOne('SELECT id FROM students WHERE user_id = ?', [userId.toString()]);
  if (!student) {
    throw new AppError('Student profile not found.', 404);
  }

  const registration = await getOne(
    'SELECT * FROM event_registrations WHERE student_id = ? AND event_id = ?',
    [student.id, Number(eventId)]
  );
  if (!registration) {
    throw new AppError('Event registration not found.', 404);
  }

  await runQuery('DELETE FROM event_registrations WHERE id = ?', [registration.id]);
  return { cancelledEventId: Number(eventId), studentId: student.id };
}

async function getMyRegistrations(userId) {
  const student = await getOne('SELECT id FROM students WHERE user_id = ?', [userId.toString()]);
  if (!student) {
    return [];
  }

  return getAll(
    `SELECT er.id AS registration_id, er.registration_date, er.participation_status,
            e.*, ea.attendance_status, ea.marked_at
     FROM event_registrations er
     INNER JOIN events e ON er.event_id = e.id
     LEFT JOIN event_attendance ea ON er.id = ea.registration_id
     WHERE er.student_id = ?
     ORDER BY e.event_date ASC`,
    [student.id]
  );
}

async function getEventRegistrations(eventId) {
  await getEventById(eventId);
  return getAll(
    `SELECT er.id AS registration_id, er.registration_date, er.participation_status,
            s.id AS student_pk, s.student_id, s.full_name, s.email, s.year, s.section,
            d.department_code, d.department_name,
            ea.attendance_status, ea.marked_at
     FROM event_registrations er
     INNER JOIN students s ON er.student_id = s.id
     LEFT JOIN departments d ON s.department_id = d.id
     LEFT JOIN event_attendance ea ON er.id = ea.registration_id
     WHERE er.event_id = ?
     ORDER BY er.registration_date DESC`,
    [Number(eventId)]
  );
}

/**
 * Marks event attendance and updates registration participation_status atomically
 * using an SQLite transaction (Module 2).
 */
async function markEventAttendance(registrationId, attendanceStatus, markedBy) {
  const registration = await getOne('SELECT * FROM event_registrations WHERE id = ?', [
    Number(registrationId),
  ]);
  if (!registration) {
    throw new AppError('Event registration not found.', 404);
  }

  return runTransaction(async (db) => {
    const existingAttendance = await getOne(
      'SELECT id FROM event_attendance WHERE registration_id = ?',
      [Number(registrationId)],
      db
    );

    if (existingAttendance) {
      await runQuery(
        `UPDATE event_attendance
         SET attendance_status = ?, marked_by = ?, marked_at = CURRENT_TIMESTAMP
         WHERE registration_id = ?`,
        [attendanceStatus, markedBy.toString(), Number(registrationId)],
        db
      );
    } else {
      await runQuery(
        `INSERT INTO event_attendance (registration_id, attendance_status, marked_by)
         VALUES (?, ?, ?)`,
        [Number(registrationId), attendanceStatus, markedBy.toString()],
        db
      );
    }

    const participation = attendanceStatus === 'present' ? 'attended' : 'registered';
    await runQuery(
      'UPDATE event_registrations SET participation_status = ? WHERE id = ?',
      [participation, Number(registrationId)],
      db
    );

    return getOne(
      `SELECT er.id AS registration_id, er.participation_status, ea.attendance_status, ea.marked_by, ea.marked_at
       FROM event_registrations er
       INNER JOIN event_attendance ea ON er.id = ea.registration_id
       WHERE er.id = ?`,
      [Number(registrationId)],
      db
    );
  });
}

module.exports = {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  registerStudentForEvent,
  cancelEventRegistration,
  getMyRegistrations,
  getEventRegistrations,
  markEventAttendance,
};
