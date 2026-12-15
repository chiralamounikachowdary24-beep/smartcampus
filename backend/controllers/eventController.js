const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const eventService = require('../services/eventService');
const { ensureStudentProfile } = require('../services/studentService');
const { logActivity, createNotification } = require('../services/activityService');

const listEvents = asyncHandler(async (req, res) => {
  const { status, eventType, search } = req.query;
  const effectiveStatus = req.user.role === 'STUDENT' ? 'approved' : status;
  const events = await eventService.getAllEvents({
    status: effectiveStatus,
    eventType,
    search,
  });
  return sendSuccess(res, 200, 'Events fetched successfully', events);
});

const getEvent = asyncHandler(async (req, res) => {
  const event = await eventService.getEventById(req.params.id);
  return sendSuccess(res, 200, 'Event fetched successfully', event);
});

const createEvent = asyncHandler(async (req, res) => {
  const event = await eventService.createEvent({
    ...req.body,
    created_by: req.user._id,
    role: req.user.role,
  });
  await logActivity({
    userId: req.user._id,
    action: 'CREATE',
    module: 'Events',
    description: `Created event: ${event.title} (status: ${event.status})`,
  });
  return sendSuccess(res, 201, 'Event created successfully', event);
});

const updateEvent = asyncHandler(async (req, res) => {
  const event = await eventService.updateEvent(req.params.id, req.body, { user: req.user });
  await logActivity({
    userId: req.user._id,
    action: 'UPDATE',
    module: 'Events',
    description: `Updated event #${req.params.id}: ${event.title} (status: ${event.status})`,
  });
  return sendSuccess(res, 200, 'Event updated successfully', event);
});

const deleteEvent = asyncHandler(async (req, res) => {
  const result = await eventService.deleteEvent(req.params.id, { user: req.user });
  await logActivity({
    userId: req.user._id,
    action: 'DELETE',
    module: 'Events',
    description: `Deleted event #${req.params.id}`,
  });
  return sendSuccess(res, 200, 'Event deleted successfully', result);
});

const registerForEvent = asyncHandler(async (req, res) => {
  await ensureStudentProfile(req.user);
  const registration = await eventService.registerStudentForEvent(req.params.id, req.user._id);
  await createNotification({
    userId: req.user._id,
    title: 'Event Registration Confirmed',
    message: `You are registered for event #${req.params.id}.`,
    type: 'event',
  });
  await logActivity({
    userId: req.user._id,
    action: 'REGISTER_EVENT',
    module: 'Events',
    description: `Student registered for event #${req.params.id}`,
  });
  return sendSuccess(res, 201, 'Registered for event successfully', registration);
});

const cancelRegistration = asyncHandler(async (req, res) => {
  await ensureStudentProfile(req.user);
  const result = await eventService.cancelEventRegistration(req.params.id, req.user._id);
  await logActivity({
    userId: req.user._id,
    action: 'CANCEL_EVENT_REGISTRATION',
    module: 'Events',
    description: `Student cancelled registration for event #${req.params.id}`,
  });
  return sendSuccess(res, 200, 'Event registration cancelled successfully', result);
});

const getMyRegistrations = asyncHandler(async (req, res) => {
  await ensureStudentProfile(req.user);
  const registrations = await eventService.getMyRegistrations(req.user._id);
  return sendSuccess(res, 200, 'My event registrations fetched successfully', registrations);
});

const getEventRegistrations = asyncHandler(async (req, res) => {
  const registrations = await eventService.getEventRegistrations(req.params.id);
  return sendSuccess(res, 200, 'Event registrations fetched successfully', registrations);
});

const markAttendance = asyncHandler(async (req, res) => {
  const { attendanceStatus } = req.body;
  const result = await eventService.markEventAttendance(
    req.params.registrationId,
    attendanceStatus,
    req.user._id
  );
  await logActivity({
    userId: req.user._id,
    action: 'MARK_ATTENDANCE',
    module: 'Events',
    description: `Marked registration #${req.params.registrationId} as ${attendanceStatus}`,
  });
  return sendSuccess(res, 200, 'Event attendance marked successfully', result);
});

module.exports = {
  listEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  registerForEvent,
  cancelRegistration,
  getMyRegistrations,
  getEventRegistrations,
  markAttendance,
};
