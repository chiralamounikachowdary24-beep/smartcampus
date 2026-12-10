const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const { AppError } = require('../middleware/errorMiddleware');
const facultyService = require('../services/facultyService');
const { logActivity } = require('../services/activityService');

const listFaculty = asyncHandler(async (req, res) => {
  const { departmentId, status, search } = req.query;
  const faculty = await facultyService.getAllFaculty({ departmentId, status, search });
  return sendSuccess(res, 200, 'Faculty fetched successfully', faculty);
});

const getFaculty = asyncHandler(async (req, res) => {
  const member = await facultyService.getFacultyById(req.params.id);

  if (req.user.role === 'FACULTY' && member.user_id !== req.user._id.toString()) {
    throw new AppError('Access denied. You can only view your own faculty profile.', 403);
  }

  return sendSuccess(res, 200, 'Faculty record fetched successfully', member);
});

const createFaculty = asyncHandler(async (req, res) => {
  const member = await facultyService.createFaculty(req.body);
  await logActivity({
    userId: req.user._id,
    action: 'CREATE',
    module: 'Faculty',
    description: `Admin provisioned faculty ${member.full_name} (${member.faculty_id})`,
  });
  return sendSuccess(res, 201, 'Faculty created successfully', member);
});

const updateFaculty = asyncHandler(async (req, res) => {
  const existing = await facultyService.getFacultyById(req.params.id);
  const isSelf = req.user.role === 'FACULTY';

  if (isSelf && existing.user_id !== req.user._id.toString()) {
    throw new AppError('Access denied. You can only update your own faculty profile.', 403);
  }

  const updated = await facultyService.updateFaculty(req.params.id, req.body, {
    isSelfUpdate: isSelf,
  });

  await logActivity({
    userId: req.user._id,
    action: 'UPDATE',
    module: 'Faculty',
    description: `Updated faculty #${req.params.id} (${updated.faculty_id})`,
  });

  return sendSuccess(res, 200, 'Faculty updated successfully', updated);
});

const deleteFaculty = asyncHandler(async (req, res) => {
  const result = await facultyService.deleteFaculty(req.params.id);
  await logActivity({
    userId: req.user._id,
    action: 'DELETE',
    module: 'Faculty',
    description: `Deleted faculty #${req.params.id}`,
  });
  return sendSuccess(res, 200, 'Faculty deleted successfully', result);
});

module.exports = {
  listFaculty,
  getFaculty,
  createFaculty,
  updateFaculty,
  deleteFaculty,
};
