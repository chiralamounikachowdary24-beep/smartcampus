const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const reportService = require('../services/reportService');
const { streamRowsToCsv } = require('../streams/csvReportStream');
const { runAllStreamTypesDemo } = require('../streams/streamDemo');

const studentReport = asyncHandler(async (_req, res) => {
  const data = await reportService.getStudentReport();
  return sendSuccess(res, 200, 'Student report generated', data);
});

const eventReport = asyncHandler(async (_req, res) => {
  const data = await reportService.getEventReport();
  return sendSuccess(res, 200, 'Event report generated', data);
});

const registrationReport = asyncHandler(async (_req, res) => {
  const data = await reportService.getRegistrationReport();
  return sendSuccess(res, 200, 'Registration report generated', data);
});

const analyticsOverview = asyncHandler(async (_req, res) => {
  const data = await reportService.getSystemAnalytics();
  return sendSuccess(res, 200, 'System analytics fetched', data);
});

const exportStudentsCsv = asyncHandler(async (_req, res) => {
  const { students } = await reportService.getStudentReport();

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="students-report.csv"');

  const columns = [
    { header: 'ID', key: 'id' },
    { header: 'Student ID', key: 'student_id' },
    { header: 'Full Name', key: 'full_name' },
    { header: 'Email', key: 'email' },
    { header: 'Phone', key: 'phone' },
    { header: 'Department', key: 'department_code' },
    { header: 'Year', key: 'year' },
    { header: 'Section', key: 'section' },
    { header: 'Status', key: 'status' },
  ];

  await streamRowsToCsv(students, columns, res);
});

const exportRegistrationsCsv = asyncHandler(async (_req, res) => {
  const { registrations } = await reportService.getRegistrationReport();

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="event-registrations-report.csv"');

  const columns = [
    { header: 'Registration ID', key: 'registration_id' },
    { header: 'Student ID', key: 'student_id' },
    { header: 'Student Name', key: 'student_name' },
    { header: 'Email', key: 'student_email' },
    { header: 'Department', key: 'department_code' },
    { header: 'Event Title', key: 'event_title' },
    { header: 'Event Type', key: 'event_type' },
    { header: 'Event Date', key: 'event_date' },
    { header: 'Participation Status', key: 'participation_status' },
    { header: 'Attendance Status', key: 'attendance_status' },
  ];

  await streamRowsToCsv(registrations, columns, res);
});

const streamDemo = asyncHandler(async (_req, res) => {
  const result = await runAllStreamTypesDemo();
  return sendSuccess(res, 200, 'Node.js Streams demonstration executed successfully', result);
});

module.exports = {
  studentReport,
  eventReport,
  registrationReport,
  analyticsOverview,
  exportStudentsCsv,
  exportRegistrationsCsv,
  streamDemo,
};
