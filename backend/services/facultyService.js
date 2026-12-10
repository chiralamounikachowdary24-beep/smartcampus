const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { getAll, getOne, runQuery } = require('../config/sqlite');
const { AppError } = require('../middleware/errorMiddleware');

const SALT_ROUNDS = 10;

async function getAllFaculty({ departmentId, status, search } = {}) {
  const conditions = [];
  const params = [];

  if (departmentId) {
    conditions.push('f.department_id = ?');
    params.push(Number(departmentId));
  }
  if (status) {
    conditions.push('f.status = ?');
    params.push(status);
  }
  if (search) {
    conditions.push('(LOWER(f.full_name) LIKE ? OR LOWER(f.email) LIKE ? OR LOWER(f.faculty_id) LIKE ?)');
    const pattern = `%${search.toLowerCase().trim()}%`;
    params.push(pattern, pattern, pattern);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  return getAll(
    `SELECT f.*, d.department_name, d.department_code
     FROM faculty f
     LEFT JOIN departments d ON f.department_id = d.id
     ${whereClause}
     ORDER BY f.created_at DESC`,
    params
  );
}

async function getFacultyById(id) {
  const member = await getOne(
    `SELECT f.*, d.department_name, d.department_code
     FROM faculty f
     LEFT JOIN departments d ON f.department_id = d.id
     WHERE f.id = ?`,
    [id]
  );
  if (!member) {
    throw new AppError('Faculty record not found.', 404);
  }
  return member;
}

async function getFacultyByUserId(userId) {
  return getOne(
    `SELECT f.*, d.department_name, d.department_code
     FROM faculty f
     LEFT JOIN departments d ON f.department_id = d.id
     WHERE f.user_id = ?`,
    [userId.toString()]
  );
}

/**
 * Admin-only faculty provisioning: creates MongoDB User (FACULTY) + SQLite faculty record.
 */
async function createFaculty({
  fullName,
  email,
  password,
  phone = '',
  facultyId,
  departmentId = null,
  designation = 'Assistant Professor',
  status = 'active',
}) {
  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new AppError('A user with this email already exists.', 409);
  }

  const code =
    facultyId && facultyId.trim()
      ? facultyId.trim().toUpperCase()
      : `FAC-${Date.now().toString().slice(-6)}`;

  const existingSql = await getOne(
    'SELECT id FROM faculty WHERE faculty_id = ? OR email = ?',
    [code, normalizedEmail]
  );
  if (existingSql) {
    throw new AppError('Faculty ID or email already exists.', 409);
  }

  if (departmentId) {
    const dept = await getOne('SELECT id FROM departments WHERE id = ?', [Number(departmentId)]);
    if (!dept) {
      throw new AppError('Referenced department does not exist.', 400);
    }
  }

  const passwordHash = await bcrypt.hash(password || 'Faculty@123', SALT_ROUNDS);

  const user = await User.create({
    fullName: fullName.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'FACULTY',
    phone: phone.trim(),
    isActive: status === 'active',
  });

  try {
    const result = await runQuery(
      `INSERT INTO faculty (user_id, faculty_id, full_name, email, phone, department_id, designation, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user._id.toString(),
        code,
        user.fullName,
        user.email,
        user.phone,
        departmentId ? Number(departmentId) : null,
        designation.trim() || 'Assistant Professor',
        status,
      ]
    );
    return getFacultyById(result.lastID);
  } catch (err) {
    await User.findByIdAndDelete(user._id).catch(() => {});
    throw err;
  }
}

async function updateFaculty(id, payload, { isSelfUpdate = false } = {}) {
  const existing = await getFacultyById(id);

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
  const designation =
    !isSelfUpdate && payload.designation !== undefined
      ? payload.designation.trim()
      : existing.designation;
  const status =
    !isSelfUpdate && payload.status !== undefined ? payload.status : existing.status;

  await runQuery(
    `UPDATE faculty
     SET full_name = ?, phone = ?, department_id = ?, designation = ?, status = ?
     WHERE id = ?`,
    [fullName, phone, departmentId, designation, status, id]
  );

  await User.findByIdAndUpdate(existing.user_id, {
    fullName,
    phone,
    isActive: status === 'active',
  }).catch(() => {});

  return getFacultyById(id);
}

async function deleteFaculty(id) {
  const existing = await getFacultyById(id);
  await runQuery('DELETE FROM faculty WHERE id = ?', [id]);
  await User.findByIdAndDelete(existing.user_id).catch(() => {});
  return { deletedId: Number(id) };
}

module.exports = {
  getAllFaculty,
  getFacultyById,
  getFacultyByUserId,
  createFaculty,
  updateFaculty,
  deleteFaculty,
};
