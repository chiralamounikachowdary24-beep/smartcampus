const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const {
  initializeSQLite,
  runQuery,
  getOne,
  getAll,
  runTransaction,
  closeSQLite,
} = require('../config/sqlite');

const TEST_DB_PATH = path.resolve(__dirname, 'test-campusconnect.db');

test('SQLite Relational Operations, Joins, Constraints & Transactions', async (t) => {
  if (fs.existsSync(TEST_DB_PATH)) {
    fs.unlinkSync(TEST_DB_PATH);
  }

  const db = await initializeSQLite(TEST_DB_PATH);

  t.after(async () => {
    await new Promise((resolve) => db.close(() => resolve()));
    if (fs.existsSync(TEST_DB_PATH)) {
      fs.unlinkSync(TEST_DB_PATH);
    }
  });

  await t.test('creates department and inserts student with foreign key', async () => {
    const deptRes = await runQuery(
      'INSERT INTO departments (department_name, department_code, description) VALUES (?, ?, ?)',
      ['Computer Science', 'CSE', 'CS Department'],
      db
    );
    assert.ok(deptRes.lastID > 0);

    const stuRes = await runQuery(
      `INSERT INTO students (user_id, student_id, full_name, email, phone, department_id, year, section, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
      ['mongo-user-1', 'STU-001', 'Aarav Patel', 'aarav@test.edu', '9999999999', deptRes.lastID, 2, 'A'],
      db
    );
    assert.ok(stuRes.lastID > 0);
  });

  await t.test('performs SQL LEFT JOIN between students and departments', async () => {
    const joined = await getOne(
      `SELECT s.student_id, s.full_name, d.department_code
       FROM students s
       LEFT JOIN departments d ON s.department_id = d.id
       WHERE s.student_id = ?`,
      ['STU-001'],
      db
    );
    assert.equal(joined.student_id, 'STU-001');
    assert.equal(joined.department_code, 'CSE');
  });

  await t.test('updates and reads student record', async () => {
    await runQuery('UPDATE students SET year = ? WHERE student_id = ?', [3, 'STU-001'], db);
    const updated = await getOne('SELECT year FROM students WHERE student_id = ?', ['STU-001'], db);
    assert.equal(updated.year, 3);
  });

  await t.test('enforces UNIQUE constraint on duplicate student_id', async () => {
    await assert.rejects(
      runQuery(
        `INSERT INTO students (user_id, student_id, full_name, email, department_id)
         VALUES (?, ?, ?, ?, ?)`,
        ['mongo-user-2', 'STU-001', 'Duplicate', 'dup@test.edu', 1],
        db
      ),
      /SQLITE_CONSTRAINT/
    );
  });

  await t.test('enforces FOREIGN KEY constraint on invalid department_id', async () => {
    await assert.rejects(
      runQuery(
        `INSERT INTO students (user_id, student_id, full_name, email, department_id)
         VALUES (?, ?, ?, ?, ?)`,
        ['mongo-user-3', 'STU-002', 'Invalid FK', 'fk@test.edu', 99999],
        db
      ),
      /SQLITE_CONSTRAINT/
    );
  });

  await t.test('executes atomic transaction for event registration and attendance', async () => {
    const ev = await runQuery(
      `INSERT INTO events (title, description, event_type, event_date, location, registration_deadline, created_by, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'approved')`,
      ['Node Workshop', 'Streams', 'workshop', '2026-12-20', 'Hall A', '2026-12-18', 'admin-1'],
      db
    );
    const student = await getOne('SELECT id FROM students WHERE student_id = ?', ['STU-001'], db);
    const reg = await runQuery(
      "INSERT INTO event_registrations (student_id, event_id, participation_status) VALUES (?, ?, 'registered')",
      [student.id, ev.lastID],
      db
    );

    const txResult = await runTransaction(async (txDb) => {
      await runQuery(
        "INSERT INTO event_attendance (registration_id, attendance_status, marked_by) VALUES (?, 'present', 'admin-1')",
        [reg.lastID],
        txDb
      );
      await runQuery(
        "UPDATE event_registrations SET participation_status = 'attended' WHERE id = ?",
        [reg.lastID],
        txDb
      );
      return getOne('SELECT participation_status FROM event_registrations WHERE id = ?', [reg.lastID], txDb);
    }, db);

    assert.equal(txResult.participation_status, 'attended');
  });

  await t.test('deletes student record cleanly', async () => {
    await runQuery('DELETE FROM students WHERE student_id = ?', ['STU-001'], db);
    const rows = await getAll('SELECT * FROM students', [], db);
    assert.equal(rows.length, 0);
  });
});
