const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const departmentService = require('../services/departmentService');
const { logActivity } = require('../services/activityService');

const listDepartments = asyncHandler(async (_req, res) => {
  const departments = await departmentService.getAllDepartments();
  return sendSuccess(res, 200, 'Departments fetched successfully', departments);
});

const createDepartment = asyncHandler(async (req, res) => {
  const dept = await departmentService.createDepartment(req.body);
  await logActivity({
    userId: req.user._id,
    action: 'CREATE',
    module: 'Departments',
    description: `Created department: ${dept.department_name} (${dept.department_code})`,
  });
  return sendSuccess(res, 201, 'Department created successfully', dept);
});

const updateDepartment = asyncHandler(async (req, res) => {
  const dept = await departmentService.updateDepartment(req.params.id, req.body);
  await logActivity({
    userId: req.user._id,
    action: 'UPDATE',
    module: 'Departments',
    description: `Updated department #${req.params.id}: ${dept.department_name}`,
  });
  return sendSuccess(res, 200, 'Department updated successfully', dept);
});

const deleteDepartment = asyncHandler(async (req, res) => {
  const result = await departmentService.deleteDepartment(req.params.id);
  await logActivity({
    userId: req.user._id,
    action: 'DELETE',
    module: 'Departments',
    description: `Deleted department #${req.params.id}`,
  });
  return sendSuccess(res, 200, 'Department deleted successfully', result);
});

module.exports = {
  listDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};
