const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const complaintService = require('../services/complaintService');
const { logActivity, createNotification } = require('../services/activityService');

const listComplaints = asyncHandler(async (req, res) => {
  const result = await complaintService.getComplaints(req.query, req.user);
  return sendSuccess(res, 200, 'Complaints fetched successfully', result);
});

const getComplaint = asyncHandler(async (req, res) => {
  const complaint = await complaintService.getComplaintById(req.params.id, req.user);
  return sendSuccess(res, 200, 'Complaint fetched successfully', complaint);
});

const createComplaint = asyncHandler(async (req, res) => {
  const complaint = await complaintService.createComplaint(req.body, req.user._id);
  await logActivity({
    userId: req.user._id,
    action: 'CREATE',
    module: 'Complaints',
    description: `Submitted complaint: ${complaint.subject}`,
  });
  return sendSuccess(res, 201, 'Complaint submitted successfully', complaint);
});

const updateStatus = asyncHandler(async (req, res) => {
  const complaint = await complaintService.updateComplaintStatus(
    req.params.id,
    req.body,
    req.user
  );
  await createNotification({
    userId: complaint.studentId._id || complaint.studentId,
    title: 'Complaint Status Updated',
    message: `Your complaint "${complaint.subject}" is now "${complaint.status}".`,
    type: 'complaint',
  });
  await logActivity({
    userId: req.user._id,
    action: 'UPDATE_STATUS',
    module: 'Complaints',
    description: `Updated complaint ${req.params.id} status to ${complaint.status}`,
  });
  return sendSuccess(res, 200, 'Complaint status updated successfully', complaint);
});

const addResponse = asyncHandler(async (req, res) => {
  const complaint = await complaintService.addComplaintResponse(
    req.params.id,
    req.body.message,
    req.user
  );
  if (req.user.role !== 'STUDENT') {
    await createNotification({
      userId: complaint.studentId._id || complaint.studentId,
      title: 'New Response on Complaint',
      message: `${req.user.fullName} replied to your complaint "${complaint.subject}".`,
      type: 'complaint',
    });
  }
  await logActivity({
    userId: req.user._id,
    action: 'RESPOND',
    module: 'Complaints',
    description: `Added response to complaint ${req.params.id}`,
  });
  return sendSuccess(res, 201, 'Response added to complaint', complaint);
});

const deleteComplaint = asyncHandler(async (req, res) => {
  const result = await complaintService.deleteComplaint(req.params.id, req.user);
  await logActivity({
    userId: req.user._id,
    action: 'DELETE',
    module: 'Complaints',
    description: `Deleted complaint ${req.params.id}`,
  });
  return sendSuccess(res, 200, 'Complaint deleted successfully', result);
});

module.exports = {
  listComplaints,
  getComplaint,
  createComplaint,
  updateStatus,
  addResponse,
  deleteComplaint,
};
