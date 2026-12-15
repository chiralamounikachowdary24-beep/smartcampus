const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { getAll, getOne, runQuery } = require('../config/sqlite');
const { AppError } = require('../middleware/errorMiddleware');

const SALT_ROUNDS = 10;

async function getAllStudents({ departmentId, status, search, year } = {}) {
  const conditions = [];
  const params = [];

  if (departmentId) {
    conditions.push('s.department_id = ?');
    params.push(Number(departmentId));
  }
  if (status) {
    conditions.push('s.status = ?');
    params.push(status);
  }
  if (year) {
    conditions.push('s.year = ?');
    params.push(Number(year));
  }
  if (search) {
    conditions.push('(LOWER(s.full_name) LIKE ? OR LOWER(s.email) LIKE ? OR LOWER(s.student_id) LIKE ?)');
    const pattern = `%${search.toLowerCase().trim()}%`;
    params.push(pattern, pattern, pattern);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  return getAll(
    `SELECT s.*, d.department_name, d.department_code
     FROM students s
     LEFT JOIN departments d ON s.department_id = d.id
     ${whereClause}
     ORDER BY s.created_at DESC`,
    params
  );
}

async function getStudentById(id) {
  const student = await getOne(
    `SELECT s.*, d.department_name, d.department_code
     FROM students s
     LEFT JOIN departments d ON s.department_id = d.id
     WHERE s.id = ?`,
    [id]
  );
  if (!student) {
    throw new AppError('Student record not found.', 404);
  }
  return student;
}

async function getStudentByUserId(userId) {
  return getOne(
    `SELECT s.*, d.department_name, d.department_code
     FROM students s
     LEFT JOIN departments d ON s.department_id = d.id
     WHERE s.user_id = ?`,
    [userId.toString()]
  );
}

/**
 * Ensures a MongoDB STUDENT user has a corresponding row in SQLite `students`.
 * Useful on ephemeral serverless filesystems (e.g. Vercel /tmp) where SQLite
 * resets between cold starts while MongoDB Atlas persists.
 */
async function ensureStudentProfile(user) {
  if (!user || user.role !== 'STUDENT') return null;

  const userIdStr = user._id.toString();
  let student = await getStudentByUserId(userIdStr);
  if (student) return student;

  // Check if a seeded/existing row matches by email and relink user_id
  const normalizedEmail = (user.email || '').toLowerCase().trim();
  const byEmail = await getOne('SELECT * FROM students WHERE LOWER(email) = ?', [normalizedEmail]);
  if (byEmail) {
    await runQuery('UPDATE students SET user_id = ? WHERE id = ?', [userIdStr, byEmail.id]);
    return getStudentByUserId(userIdStr);
  }

  const generatedStudentId = `STU-${userIdStr.slice(-6).toUpperCase()}`;
  await runQuery(
    `INSERT INTO students (user_id, student_id, full_name, email, phone, department_id, year, section, status)
     VALUES (?, ?, ?, ?, ?, NULL, 1, 'A', 'active')`,
    [userIdStr, generatedStudentId, user.fullName || 'Student', normalizedEmail, user.phone || '']
  );

  return getStudentByUserId(userIdStr);
}

/**
 * Admin-initiated student creation: creates MongoDB User + SQLite student record safely.
 */
async function createStudent({
  fullName,
  email,
  password,
  phone = '',
  studentId,
  departmentId = null,
  year = 1,
  section = 'A',
  status = 'active',
}) {
  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new AppError('A user with this email already exists.', 409);
  }

  const code =
    studentId && studentId.trim()
      ? studentId.trim().toUpperCase()
      : `STU-${Date.now().toString().slice(-6)}`;

  const existingSql = await getOne(
    'SELECT id FROM students WHERE student_id = ? OR email = ?',
    [code, normalizedEmail]
  );
  if (existingSql) {
    throw new AppError('Student ID or email already exists.', 409);
  }

  if (departmentId) {
    const dept = await getOne('SELECT id FROM departments WHERE id = ?', [Number(departmentId)]);
    if (!dept) {
      throw new AppError('Referenced department does not exist.', 400);
    }
  }

  const passwordHash = await bcrypt.hash(password || 'Student@123', SALT_ROUNDS);

  const user = await User.create({
    fullName: fullName.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'STUDENT',
    phone: phone.trim(),
    isActive: status === 'active',
  });

  try {
    const result = await runQuery(
      `INSERT INTO students (user_id, student_id, full_name, email, phone, department_id, year, section, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user._id.toString(),
        code,
        user.fullName,
        user.email,
        user.phone,
        departmentId ? Number(departmentId) : null,
        Number(year) || 1,
        section.trim() || 'A',
        status,
      ]
    );
    return getStudentById(result.lastID);
  } catch (err) {
    await User.findByIdAndDelete(user._id).catch(() => {});
    throw err;
  }
}

async function updateStudent(id, payload, { isSelfUpdate = false } = {}) {
  const existing = await getStudentById(id);

  if (payload.department_id) {
    const dept = await getOne('SELECT id FROM departments WHERE id = ?', [Number(payload.department_id)]);
    if (!dept) {
      throw new AppError('Referenced department does not exist.', 400);
    }
  }

  const fullName = payload.full_name !== undefined ? payload.full_name.trim() : existing.full_name;
  const phone = payload.phone !== undefined ? payload.phone.trim() : existing.phone;
  const departmentId =
    !isSelfUpdate && payload.department_id !== undefined
      ? payload.department_id
        ? Number(payload.department_id)
        : null
      : existing.department_id;
  const year =
    !isSelfUpdate && payload.year !== undefined ? Number(payload.year) : existing.year;
  const section =
    !isSelfUpdate && payload.section !== undefined ? payload.section.trim() : existing.section;
  const status =
    !isSelfUpdate && payload.status !== undefined ? payload.status : existing.status;

  await runQuery(
    `UPDATE students
     SET full_name = ?, phone = ?, department_id = ?, year = ?, section = ?, status = ?
     WHERE id = ?`,
    [fullName, phone, departmentId, year, section, status, id]
  );

  // Keep MongoDB User synchronized
  await User.findByIdAndUpdate(existing.user_id, {
    fullName,
    phone,
    isActive: status === 'active',
  }).catch(() => {});

  return getStudentById(id);
}

async function deleteStudent(id) {
  const existing = await getStudentById(id);
  await runQuery('DELETE FROM students WHERE id = ?', [id]);
  await User.findByIdAndDelete(existing.user_id).catch(() => {});
  return { deletedId: Number(id) };
}

module.exports = {
  getAllStudents,
  getStudentById,
  getStudentByUserId,
  ensureStudentProfile,
  createStudent,
  updateStudent,
  deleteStudent,
};
