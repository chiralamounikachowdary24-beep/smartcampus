const Complaint = require('../models/Complaint');
const { AppError } = require('../middleware/errorMiddleware');
const { buildQueryOptions, buildCaseInsensitiveRegex } = require('../utils/queryHelper');

async function getComplaints(query = {}, user) {
  const filter = {};

  // Resource ownership: Students can only view their own complaints
  if (user.role === 'STUDENT') {
    filter.studentId = user._id;
  } else if (user.role === 'FACULTY' && query.assignedOnly === 'true') {
    filter.assignedTo = user._id;
  }

  if (query.status) filter.status = query.status;
  if (query.priority) filter.priority = query.priority;
  if (query.category) filter.category = query.category;

  const searchRegex = buildCaseInsensitiveRegex(query.search);
  if (searchRegex) {
    filter.$or = [{ subject: searchRegex }, { description: searchRegex }];
  }

  const { page, limit, skip, sort } = buildQueryOptions(
    query,
    ['createdAt', 'updatedAt', 'priority', 'status'],
    'createdAt'
  );

  const [items, total] = await Promise.all([
    Complaint.find(filter)
      .populate('studentId', 'fullName email')
      .populate('assignedTo', 'fullName email role')
      .populate('responses.responderId', 'fullName role')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Complaint.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

async function getComplaintById(id, user) {
  const complaint = await Complaint.findById(id)
    .populate('studentId', 'fullName email')
    .populate('assignedTo', 'fullName email role')
    .populate('responses.responderId', 'fullName role');

  if (!complaint) {
    throw new AppError('Complaint not found.', 404);
  }

  if (user.role === 'STUDENT' && complaint.studentId._id.toString() !== user._id.toString()) {
    throw new AppError('Access denied. You can only view your own complaints.', 403);
  }

  return complaint;
}

async function createComplaint(data, studentUserId) {
  const complaint = await Complaint.create({
    studentId: studentUserId,
    subject: data.subject,
    description: data.description,
    category: data.category || 'other',
    priority: data.priority || 'medium',
  });

  return complaint.populate('studentId', 'fullName email');
}

async function updateComplaintStatus(id, { status, assignedTo }, user) {
  const complaint = await Complaint.findById(id);
  if (!complaint) {
    throw new AppError('Complaint not found.', 404);
  }

  if (
    user.role === 'FACULTY' &&
    complaint.assignedTo &&
    complaint.assignedTo.toString() !== user._id.toString()
  ) {
    throw new AppError('Access denied. This complaint is assigned to another staff member.', 403);
  }

  if (status) complaint.status = status;
  if (user.role === 'ADMIN' && assignedTo !== undefined) {
    complaint.assignedTo = assignedTo || null;
  }

  await complaint.save();
  return getComplaintById(id, user);
}

async function addComplaintResponse(id, message, user) {
  const complaint = await Complaint.findById(id);
  if (!complaint) {
    throw new AppError('Complaint not found.', 404);
  }

  if (user.role === 'STUDENT' && complaint.studentId.toString() !== user._id.toString()) {
    throw new AppError('Access denied. You can only reply to your own complaints.', 403);
  }

  complaint.responses.push({
    responderId: user._id,
    responderRole: user.role,
    message: message.trim(),
  });

  await complaint.save();
  return getComplaintById(id, user);
}

async function deleteComplaint(id, user) {
  const complaint = await Complaint.findById(id);
  if (!complaint) {
    throw new AppError('Complaint not found.', 404);
  }

  const isOwner = complaint.studentId.toString() === user._id.toString();
  if (user.role !== 'ADMIN' && !(user.role === 'STUDENT' && isOwner)) {
    throw new AppError('Access denied. You can only delete your own complaints.', 403);
  }

  await complaint.deleteOne();
  return { deletedId: id };
}

module.exports = {
  getComplaints,
  getComplaintById,
  createComplaint,
  updateComplaintStatus,
  addComplaintResponse,
  deleteComplaint,
};
