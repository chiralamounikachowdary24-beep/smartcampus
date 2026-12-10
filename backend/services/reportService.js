const { getAll } = require('../config/sqlite');
const Announcement = require('../models/Announcement');
const Complaint = require('../models/Complaint');
const Feedback = require('../models/Feedback');
const LearningMaterial = require('../models/LearningMaterial');
const User = require('../models/User');

async function getStudentReport() {
  const students = await getAll(
    `SELECT s.id, s.student_id, s.full_name, s.email, s.phone, s.year, s.section, s.status,
            d.department_name, d.department_code, s.created_at
     FROM students s
     LEFT JOIN departments d ON s.department_id = d.id
     ORDER BY s.created_at DESC`
  );

  const byDepartment = await getAll(
    `SELECT COALESCE(d.department_code, 'UNASSIGNED') AS department, COUNT(*) AS count
     FROM students s
     LEFT JOIN departments d ON s.department_id = d.id
     GROUP BY d.department_code`
  );

  return {
    totalStudents: students.length,
    byDepartment,
    students,
  };
}

async function getEventReport() {
  const events = await getAll(
    `SELECT e.*,
            COUNT(er.id) AS total_registrations,
            SUM(CASE WHEN ea.attendance_status = 'present' THEN 1 ELSE 0 END) AS total_attended
     FROM events e
     LEFT JOIN event_registrations er ON e.id = er.event_id AND er.participation_status != 'cancelled'
     LEFT JOIN event_attendance ea ON er.id = ea.registration_id
     GROUP BY e.id
     ORDER BY e.event_date DESC`
  );

  return {
    totalEvents: events.length,
    events,
  };
}

async function getRegistrationReport() {
  const registrations = await getAll(
    `SELECT er.id AS registration_id,
            s.student_id, s.full_name AS student_name, s.email AS student_email,
            d.department_code,
            e.title AS event_title, e.event_type, e.event_date,
            er.registration_date, er.participation_status,
            COALESCE(ea.attendance_status, 'not_marked') AS attendance_status
     FROM event_registrations er
     INNER JOIN students s ON er.student_id = s.id
     LEFT JOIN departments d ON s.department_id = d.id
     INNER JOIN events e ON er.event_id = e.id
     LEFT JOIN event_attendance ea ON er.id = ea.registration_id
     ORDER BY er.registration_date DESC`
  );

  return {
    totalRegistrations: registrations.length,
    registrations,
  };
}

async function getSystemAnalytics() {
  const [studentRep, eventRep, regRep, totalUsers, totalAnnouncements, complaintsByStatus, totalMaterials, feedbackAgg] =
    await Promise.all([
      getStudentReport(),
      getEventReport(),
      getRegistrationReport(),
      User.countDocuments(),
      Announcement.countDocuments(),
      Complaint.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      LearningMaterial.countDocuments(),
      Feedback.aggregate([
        { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
      ]),
    ]);

  return {
    totals: {
      users: totalUsers,
      students: studentRep.totalStudents,
      events: eventRep.totalEvents,
      registrations: regRep.totalRegistrations,
      announcements: totalAnnouncements,
      materials: totalMaterials,
      feedbackCount: feedbackAgg[0]?.count || 0,
      averageFeedbackRating: Number((feedbackAgg[0]?.avgRating || 0).toFixed(2)),
    },
    studentsByDepartment: studentRep.byDepartment,
    complaintsByStatus: complaintsByStatus.map((c) => ({ status: c._id, count: c.count })),
  };
}

module.exports = {
  getStudentReport,
  getEventReport,
  getRegistrationReport,
  getSystemAnalytics,
};
