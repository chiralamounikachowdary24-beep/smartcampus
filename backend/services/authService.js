const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { runQuery, getOne } = require('../config/sqlite');
const { generateToken } = require('../utils/jwtHelper');
const { AppError } = require('../middleware/errorMiddleware');
const { logActivity, createNotification } = require('./activityService');

const SALT_ROUNDS = 10;

/**
 * Registers a new STUDENT user in MongoDB and creates a linked student record in SQLite.
 * Public registration is strictly restricted to STUDENT role.
 */
async function registerStudent({
  fullName,
  email,
  password,
  phone = '',
  studentId,
  departmentId = null,
  year = 1,
  section = 'A',
}) {
  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const generatedStudentId =
    studentId && studentId.trim()
      ? studentId.trim().toUpperCase()
      : `STU-${Date.now().toString().slice(-6)}`;

  const existingStudentId = await getOne(
    'SELECT id FROM students WHERE student_id = ? OR email = ?',
    [generatedStudentId, normalizedEmail]
  );
  if (existingStudentId) {
    throw new AppError('Student ID or email already exists in student records.', 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  // 1. Create User in MongoDB (strictly STUDENT role)
  const user = await User.create({
    fullName: fullName.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'STUDENT',
    phone: phone.trim(),
    isActive: true,
  });

  // 2. Create linked Student record in SQLite; rollback MongoDB user if SQLite fails
  try {
    await runQuery(
      `INSERT INTO students (user_id, student_id, full_name, email, phone, department_id, year, section, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
      [
        user._id.toString(),
        generatedStudentId,
        user.fullName,
        user.email,
        user.phone,
        departmentId || null,
        Number(year) || 1,
        section || 'A',
      ]
    );
  } catch (sqliteErr) {
    await User.findByIdAndDelete(user._id).catch(() => {});
    throw new AppError(
      `Registration failed while creating student profile: ${sqliteErr.message}`,
      400
    );
  }

  const studentProfile = await getOne(
    `SELECT s.*, d.department_name, d.department_code
     FROM students s
     LEFT JOIN departments d ON s.department_id = d.id
     WHERE s.user_id = ?`,
    [user._id.toString()]
  );

  await logActivity({
    userId: user._id,
    action: 'REGISTER',
    module: 'Auth',
    description: `Student registered: ${user.email}`,
  });

  await createNotification({
    userId: user._id,
    title: 'Welcome to CampusConnect',
    message: 'Your student account has been created successfully.',
    type: 'system',
  });

  const token = generateToken(user);

  return {
    user: user.toJSON(),
    profile: studentProfile,
    token,
  };
}

/**
 * Authenticates user credentials against MongoDB using bcrypt.compare().
 */
async function loginUser({ email, password }) {
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account is deactivated. Contact an administrator.', 403);
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const profile = await getLinkedProfile(user);
  const token = generateToken(user);

  await logActivity({
    userId: user._id,
    action: 'LOGIN',
    module: 'Auth',
    description: `User logged in: ${user.email} (${user.role})`,
  });

  return {
    user: user.toJSON(),
    profile,
    token,
  };
}

async function getLinkedProfile(user) {
  const userIdStr = user._id.toString();
  if (user.role === 'STUDENT') {
    return getOne(
      `SELECT s.*, d.department_name, d.department_code
       FROM students s
       LEFT JOIN departments d ON s.department_id = d.id
       WHERE s.user_id = ?`,
      [userIdStr]
    );
  }
  if (user.role === 'FACULTY') {
    return getOne(
      `SELECT f.*, d.department_name, d.department_code
       FROM faculty f
       LEFT JOIN departments d ON f.department_id = d.id
       WHERE f.user_id = ?`,
      [userIdStr]
    );
  }
  return null;
}

module.exports = {
  registerStudent,
  loginUser,
  getLinkedProfile,
};
