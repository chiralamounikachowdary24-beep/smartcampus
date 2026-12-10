/**
 * Development Seed Script
 * Populates:
 * - 3 Departments
 * - 1 Admin account
 * - 5 Faculty accounts (MongoDB + SQLite)
 * - 10 Student accounts (MongoDB + SQLite)
 * - 8 Campus Events
 * - Sample Event Registrations
 * - 5 Announcements
 * - 5 Complaints
 * - Sample Feedback & Notifications
 *
 * Usage: npm run seed
 * Safety: Refuses to run in production or when ALLOW_DEV_SEED !== 'true'.
 */
const bcrypt = require('bcryptjs');
const { config, validateEnv } = require('../config/env');
const { initializeSQLite, runQuery, getOne, closeSQLite } = require('../config/sqlite');
const { connectMongoose, closeMongoConnections } = require('../config/mongodb');
const User = require('../models/User');
const Announcement = require('../models/Announcement');
const Complaint = require('../models/Complaint');
const Feedback = require('../models/Feedback');
const Notification = require('../models/Notification');

const SALT_ROUNDS = 10;

async function seed() {
  if (config.nodeEnv === 'production' || !config.allowDevSeed) {
    console.error(
      'SEED ABORTED: Development seeding is disabled in production or when ALLOW_DEV_SEED is not true.'
    );
    process.exit(1);
  }

  validateEnv({ requireMongo: true });
  await initializeSQLite();
  await connectMongoose();

  console.log('[Seed] Clearing existing collections and tables...');
  await Promise.all([
    User.deleteMany({}),
    Announcement.deleteMany({}),
    Complaint.deleteMany({}),
    Feedback.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  await runQuery('DELETE FROM event_attendance');
  await runQuery('DELETE FROM event_registrations');
  await runQuery('DELETE FROM events');
  await runQuery('DELETE FROM students');
  await runQuery('DELETE FROM faculty');
  await runQuery('DELETE FROM departments');

  // 1. Seed 3 Departments
  const deptData = [
    {
      department_name: 'Computer Science & Engineering',
      department_code: 'CSE',
      description: 'Software Engineering, AI, Systems, and Backend Development',
    },
    {
      department_name: 'Electronics & Communication Engineering',
      department_code: 'ECE',
      description: 'Embedded Systems, VLSI, and Signal Processing',
    },
    {
      department_name: 'Mechanical Engineering',
      department_code: 'MECH',
      description: 'Robotics, Thermodynamics, and Manufacturing',
    },
  ];

  const deptIds = [];
  for (const d of deptData) {
    const res = await runQuery(
      'INSERT INTO departments (department_name, department_code, description) VALUES (?, ?, ?)',
      [d.department_name, d.department_code, d.description]
    );
    deptIds.push(res.lastID);
  }
  console.log(`[Seed] Created ${deptIds.length} departments.`);

  // 2. Seed 1 Admin
  const adminPasswordHash = await bcrypt.hash('Admin@123', SALT_ROUNDS);
  const adminUser = await User.create({
    fullName: 'Dr. Vikram Rao (Admin)',
    email: 'admin@campusconnect.edu',
    passwordHash: adminPasswordHash,
    role: 'ADMIN',
    phone: '9876543210',
    isActive: true,
  });

  // 3. Seed 5 Faculty
  const facultyPasswordHash = await bcrypt.hash('Faculty@123', SALT_ROUNDS);
  const facultyList = [
    { name: 'Prof. Ananya Sharma', email: 'ananya.sharma@campusconnect.edu', code: 'FAC-101', dept: deptIds[0], desig: 'Associate Professor' },
    { name: 'Dr. Rajesh Kulkarni', email: 'rajesh.kulkarni@campusconnect.edu', code: 'FAC-102', dept: deptIds[0], desig: 'Professor' },
    { name: 'Prof. Meera Nair', email: 'meera.nair@campusconnect.edu', code: 'FAC-103', dept: deptIds[1], desig: 'Assistant Professor' },
    { name: 'Dr. Suresh Babu', email: 'suresh.babu@campusconnect.edu', code: 'FAC-104', dept: deptIds[1], desig: 'Professor' },
    { name: 'Prof. Kavitha Reddy', email: 'kavitha.reddy@campusconnect.edu', code: 'FAC-105', dept: deptIds[2], desig: 'Assistant Professor' },
  ];

  const facultyUsers = [];
  for (const f of facultyList) {
    const u = await User.create({
      fullName: f.name,
      email: f.email,
      passwordHash: facultyPasswordHash,
      role: 'FACULTY',
      phone: '9876500001',
      isActive: true,
    });
    await runQuery(
      `INSERT INTO faculty (user_id, faculty_id, full_name, email, phone, department_id, designation, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'active')`,
      [u._id.toString(), f.code, f.name, f.email, '9876500001', f.dept, f.desig]
    );
    facultyUsers.push(u);
  }
  console.log(`[Seed] Created ${facultyUsers.length} faculty accounts.`);

  // 4. Seed 10 Students
  const studentPasswordHash = await bcrypt.hash('Student@123', SALT_ROUNDS);
  const studentUsers = [];
  const studentPks = [];
  const studentNames = [
    'Aarav Patel', 'Diya Verma', 'Rohan Mehta', 'Sneha Iyer', 'Karthikeya Rao',
    'Priya Deshmukh', 'Aditya Nair', 'Neha Gupta', 'Siddharth Joshi', 'Pooja Menon',
  ];

  for (let i = 0; i < studentNames.length; i++) {
    const name = studentNames[i];
    const email = `student${i + 1}@campusconnect.edu`;
    const code = `STU-2026-${String(i + 1).padStart(3, '0')}`;
    const deptId = deptIds[i % deptIds.length];
    const year = (i % 4) + 1;

    const u = await User.create({
      fullName: name,
      email,
      passwordHash: studentPasswordHash,
      role: 'STUDENT',
      phone: `90000000${String(i + 10)}`,
      isActive: true,
    });

    const res = await runQuery(
      `INSERT INTO students (user_id, student_id, full_name, email, phone, department_id, year, section, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
      [u._id.toString(), code, name, email, u.phone, deptId, year, i % 2 === 0 ? 'A' : 'B']
    );
    studentUsers.push(u);
    studentPks.push(res.lastID);
  }
  console.log(`[Seed] Created ${studentUsers.length} student accounts.`);

  // 5. Seed 8 Events
  const eventsData = [
    { title: 'Node.js & Express Backend Bootcamp', desc: 'Hands-on REST API & MongoDB workshop.', type: 'workshop', date: '2026-12-20T10:00:00Z', loc: 'Auditorium A', deadline: '2026-12-18T23:59:00Z', status: 'approved' },
    { title: 'Annual TechFest Hackathon 2026', desc: '24-hour full-stack coding marathon.', type: 'technical', date: '2026-12-28T09:00:00Z', loc: 'Innovation Hub', deadline: '2026-12-25T23:59:00Z', status: 'approved' },
    { title: 'AI & Cloud Architecture Seminar', desc: 'Industry talk on scalable cloud systems.', type: 'seminar', date: '2027-01-05T14:00:00Z', loc: 'Seminar Hall 2', deadline: '2027-01-03T23:59:00Z', status: 'approved' },
    { title: 'Winter Cultural Night', desc: 'Music, dance, and drama showcase.', type: 'cultural', date: '2027-01-12T17:30:00Z', loc: 'Main Ground', deadline: '2027-01-10T23:59:00Z', status: 'approved' },
    { title: 'Inter-Department Cricket Cup', desc: 'Annual sports tournament.', type: 'sports', date: '2027-01-18T08:00:00Z', loc: 'Sports Complex', deadline: '2027-01-15T23:59:00Z', status: 'approved' },
    { title: 'Database Internals & Indexing', desc: 'Deep dive into SQLite & MongoDB indexes.', type: 'academic', date: '2027-01-22T11:00:00Z', loc: 'Lab 304', deadline: '2027-01-20T23:59:00Z', status: 'pending' },
    { title: 'Cybersecurity & JWT Hardening', desc: 'Practical web security best practices.', type: 'workshop', date: '2027-01-28T10:00:00Z', loc: 'CSE Block', deadline: '2027-01-26T23:59:00Z', status: 'approved' },
    { title: 'Robotics & IoT Expo', desc: 'Student hardware prototypes exhibition.', type: 'technical', date: '2027-02-04T09:30:00Z', loc: 'ECE Atrium', deadline: '2027-02-01T23:59:00Z', status: 'pending' },
  ];

  const eventIds = [];
  for (let i = 0; i < eventsData.length; i++) {
    const ev = eventsData[i];
    const creator = i % 2 === 0 ? adminUser._id.toString() : facultyUsers[0]._id.toString();
    const res = await runQuery(
      `INSERT INTO events (title, description, event_type, event_date, location, registration_deadline, created_by, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [ev.title, ev.desc, ev.type, ev.date, ev.loc, ev.deadline, creator, ev.status]
    );
    eventIds.push(res.lastID);
  }

  // Register first 4 students for first 2 approved events
  for (let sIdx = 0; sIdx < 4; sIdx++) {
    await runQuery(
      "INSERT INTO event_registrations (student_id, event_id, participation_status) VALUES (?, ?, 'registered')",
      [studentPks[sIdx], eventIds[0]]
    );
    await runQuery(
      "INSERT INTO event_registrations (student_id, event_id, participation_status) VALUES (?, ?, 'registered')",
      [studentPks[sIdx], eventIds[1]]
    );
  }
  console.log(`[Seed] Created ${eventIds.length} events and sample registrations.`);

  // 6. Seed 5 Announcements
  await Announcement.insertMany([
    {
      title: 'End-Semester Examination Schedule Released',
      content: 'The theory and practical exam timetable for December 2026 is now published.',
      category: 'exam',
      authorId: adminUser._id,
      targetAudience: 'ALL',
      priority: 'high',
    },
    {
      title: 'Backend Development Project Viva Guidelines',
      content: 'All students must demonstrate SQLite, MongoDB, JWT auth, and Node.js streams.',
      category: 'academic',
      authorId: facultyUsers[0]._id,
      targetAudience: 'STUDENT',
      priority: 'high',
    },
    {
      title: 'Campus Placement Drive – TechCorp',
      content: 'Final-year CSE and ECE students can register before December 22.',
      category: 'placement',
      authorId: adminUser._id,
      targetAudience: 'STUDENT',
      priority: 'medium',
    },
    {
      title: 'Faculty Research Grant Proposals Open',
      content: 'Submit proposals to the R&D cell by January 10, 2027.',
      category: 'general',
      authorId: adminUser._id,
      targetAudience: 'FACULTY',
      priority: 'medium',
    },
    {
      title: 'Library Extended Hours During Exams',
      content: 'Central library will remain open until 11:00 PM on weekdays.',
      category: 'general',
      authorId: adminUser._id,
      targetAudience: 'ALL',
      priority: 'low',
    },
  ]);

  // 7. Seed 5 Complaints
  await Complaint.insertMany([
    {
      studentId: studentUsers[0]._id,
      subject: 'Lab 304 Wi-Fi Connectivity Drops',
      description: 'Wi-Fi disconnects frequently during afternoon lab sessions.',
      category: 'it_support',
      priority: 'high',
      status: 'in_progress',
      assignedTo: facultyUsers[0]._id,
      responses: [
        {
          responderId: facultyUsers[0]._id,
          responderRole: 'FACULTY',
          message: 'IT team has been notified to inspect the access point.',
        },
      ],
    },
    {
      studentId: studentUsers[1]._id,
      subject: 'Projector Focus Issue in Room 202',
      description: 'The ceiling projector display is blurry and needs calibration.',
      category: 'infrastructure',
      priority: 'medium',
      status: 'pending',
    },
    {
      studentId: studentUsers[2]._id,
      subject: 'Hostel Water Cooler Maintenance',
      description: 'Second floor water cooler requires filter replacement.',
      category: 'hostel',
      priority: 'urgent',
      status: 'pending',
    },
    {
      studentId: studentUsers[3]._id,
      subject: 'Bus Route 4 Morning Delay',
      description: 'Route 4 bus has been arriving 15 minutes late this week.',
      category: 'transport',
      priority: 'low',
      status: 'resolved',
      assignedTo: adminUser._id,
    },
    {
      studentId: studentUsers[4]._id,
      subject: 'Request for Extra MongoDB Practice Lab',
      description: 'Can we have an additional practice session before the viva?',
      category: 'academic',
      priority: 'medium',
      status: 'resolved',
      assignedTo: facultyUsers[0]._id,
    },
  ]);

  // 8. Seed Sample Feedback & Notifications
  await Feedback.insertMany([
    {
      studentId: studentUsers[0]._id,
      subject: 'CampusConnect Portal Experience',
      message: 'Centralizing event registrations and announcements saves a lot of time!',
      rating: 5,
    },
    {
      studentId: studentUsers[1]._id,
      subject: 'Backend Workshop Quality',
      message: 'Great hands-on explanation of Express middleware and streams.',
      rating: 4,
    },
  ]);

  await Notification.insertMany([
    {
      userId: studentUsers[0]._id,
      title: 'Welcome to CampusConnect',
      message: 'Your student dashboard is ready. Explore upcoming events and announcements.',
      type: 'system',
    },
    {
      userId: studentUsers[0]._id,
      title: 'Complaint Update',
      message: 'Prof. Ananya Sharma responded to your Wi-Fi connectivity complaint.',
      type: 'complaint',
    },
  ]);

  console.log('[Seed] CampusConnect development seed completed successfully!');
  console.log('--- Demo Credentials ---');
  console.log('ADMIN:   admin@campusconnect.edu / Admin@123');
  console.log('FACULTY: ananya.sharma@campusconnect.edu / Faculty@123');
  console.log('STUDENT: student1@campusconnect.edu / Student@123');

  await closeMongoConnections();
  await closeSQLite();
}

seed().catch((err) => {
  console.error('[Seed Error]', err);
  process.exit(1);
});
