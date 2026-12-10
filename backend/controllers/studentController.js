const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const { AppError } = require('../middleware/errorMiddleware');
const studentService = require('../services/studentService');
const { logActivity } = require('../services/activityService');

const listStudents = asyncHandler(async (req, res) => {
  const { departmentId, status, search, year } = req.query;
  const students = await studentService.getAllStudents({ departmentId, status, search, year });
  return sendSuccess(res, 200, 'Students fetched successfully', students);
});

const getStudent = asyncHandler(async (req, res) => {
  const student = await studentService.getStudentById(req.params.id);

  // Resource ownership check: a STUDENT can only view their own record
  if (req.user.role === 'STUDENT' && student.user_id !== req.user._id.toString()) {
    throw new AppError('Access denied. You can only view your own student profile.', 403);
  }

  return sendSuccess(res, 200, 'Student record fetched successfully', student);
});

const createStudent = asyncHandler(async (req, res) => {
  const student = await studentService.createStudent(req.body);
  await logActivity({
    userId: req.user._id,
    action: 'CREATE',
    module: 'Students',
    description: `Admin created student ${student.full_name} (${student.student_id})`,
  });
  return sendSuccess(res, 201, 'Student created successfully', student);
});

const updateStudent = asyncHandler(async (req, res) => {
  const existing = await studentService.getStudentById(req.params.id);
  const isSelf = req.user.role === 'STUDENT';

  if (isSelf && existing.user_id !== req.user._id.toString()) {
    throw new AppError('Access denied. You can only update your own profile.', 403);
  }

  const updated = await studentService.updateStudent(req.params.id, req.body, {
    isSelfUpdate: isSelf,
  });

  await logActivity({
    userId: req.user._id,
    action: 'UPDATE',
    module: 'Students',
    description: `Updated student #${req.params.id} (${updated.student_id})`,
  });

  return sendSuccess(res, 200, 'Student updated successfully', updated);
});

const deleteStudent = asyncHandler(async (req, res) => {
  const result = await studentService.deleteStudent(req.params.id);
  await logActivity({
    userId: req.user._id,
    action: 'DELETE',
    module: 'Students',
    description: `Deleted student #${req.params.id}`,
  });
  return sendSuccess(res, 200, 'Student deleted successfully', result);
});

module.exports = {
  listStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
};
