const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const { config } = require('./env');

let dbInstance = null;

/**
 * Opens (or returns existing) SQLite database connection and enables foreign keys.
 * @param {string} [customPath] Optional custom DB path (useful for automated tests)
 * @returns {Promise<sqlite3.Database>}
 */
function connectSQLite(customPath = config.sqliteDbPath) {
  return new Promise((resolve, reject) => {
    if (dbInstance && customPath === config.sqliteDbPath) {
      return resolve(dbInstance);
    }

    const dir = path.dirname(customPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const db = new sqlite3.Database(customPath, (err) => {
      if (err) {
        return reject(new Error(`SQLite connection failed: ${err.message}`));
      }

      // Enforce relational integrity (foreign keys are OFF by default in SQLite)
      db.run('PRAGMA foreign_keys = ON;', (pragmaErr) => {
        if (pragmaErr) {
          return reject(new Error(`Failed to enable SQLite foreign keys: ${pragmaErr.message}`));
        }
        if (customPath === config.sqliteDbPath) {
          dbInstance = db;
        }
        resolve(db);
      });
    });
  });
}

function getSQLiteDb() {
  if (!dbInstance) {
    throw new Error('SQLite database is not initialized. Call initializeSQLite() first.');
  }
  return dbInstance;
}

/**
 * Executes an INSERT, UPDATE, or DELETE parameterized SQL statement.
 */
function runQuery(sql, params = [], db = getSQLiteDb()) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) {
        return reject(err);
      }
      resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

/**
 * Fetches a single row using a parameterized SQL SELECT query.
 */
function getOne(sql, params = [], db = getSQLiteDb()) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        return reject(err);
      }
      resolve(row || null);
    });
  });
}

/**
 * Fetches multiple rows using a parameterized SQL SELECT query.
 */
function getAll(sql, params = [], db = getSQLiteDb()) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        return reject(err);
      }
      resolve(rows || []);
    });
  });
}

/**
 * Runs a series of SQLite operations inside an atomic transaction (BEGIN / COMMIT / ROLLBACK).
 */
async function runTransaction(workFn, db = getSQLiteDb()) {
  await runQuery('BEGIN TRANSACTION;', [], db);
  try {
    const result = await workFn(db);
    await runQuery('COMMIT;', [], db);
    return result;
  } catch (err) {
    await runQuery('ROLLBACK;', [], db).catch(() => {});
    throw err;
  }
}

/**
 * Creates all relational tables, constraints, and indexes if they do not exist.
 */
async function initializeSQLite(customPath = config.sqliteDbPath) {
  const db = await connectSQLite(customPath);

  const schemaStatements = [
    `CREATE TABLE IF NOT EXISTS departments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      department_name TEXT NOT NULL UNIQUE,
      department_code TEXT NOT NULL UNIQUE,
      description TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );`,

    `CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL UNIQUE,
      student_id TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT DEFAULT '',
      department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
      year INTEGER NOT NULL DEFAULT 1 CHECK (year BETWEEN 1 AND 6),
      section TEXT NOT NULL DEFAULT 'A',
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'graduated', 'suspended')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );`,

    `CREATE TABLE IF NOT EXISTS faculty (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL UNIQUE,
      faculty_id TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT DEFAULT '',
      department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
      designation TEXT NOT NULL DEFAULT 'Assistant Professor',
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'on_leave')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );`,

    `CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      event_type TEXT NOT NULL CHECK (event_type IN ('academic', 'cultural', 'technical', 'sports', 'workshop', 'seminar', 'other')),
      event_date DATETIME NOT NULL,
      location TEXT NOT NULL,
      registration_deadline DATETIME NOT NULL,
      created_by TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled', 'completed')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );`,

    `CREATE TABLE IF NOT EXISTS event_registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
      event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      registration_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      participation_status TEXT NOT NULL DEFAULT 'registered' CHECK (participation_status IN ('registered', 'attended', 'cancelled')),
      UNIQUE(student_id, event_id)
    );`,

    `CREATE TABLE IF NOT EXISTS event_attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      registration_id INTEGER NOT NULL UNIQUE REFERENCES event_registrations(id) ON DELETE CASCADE,
      attendance_status TEXT NOT NULL CHECK (attendance_status IN ('present', 'absent', 'excused')),
      marked_by TEXT NOT NULL,
      marked_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );`,

    `CREATE INDEX IF NOT EXISTS idx_students_user_id ON students(user_id);`,
    `CREATE INDEX IF NOT EXISTS idx_students_department_id ON students(department_id);`,
    `CREATE INDEX IF NOT EXISTS idx_faculty_user_id ON faculty(user_id);`,
    `CREATE INDEX IF NOT EXISTS idx_faculty_department_id ON faculty(department_id);`,
    `CREATE INDEX IF NOT EXISTS idx_events_status ON events(status);`,
    `CREATE INDEX IF NOT EXISTS idx_registrations_event_id ON event_registrations(event_id);`,
    `CREATE INDEX IF NOT EXISTS idx_registrations_student_id ON event_registrations(student_id);`,
  ];

  for (const sql of schemaStatements) {
    await runQuery(sql, [], db);
  }

  return db;
}

function closeSQLite() {
  return new Promise((resolve, reject) => {
    if (!dbInstance) {
      return resolve();
    }
    const db = dbInstance;
    dbInstance = null;
    db.close((err) => {
      if (err) {
        return reject(err);
      }
      resolve();
    });
  });
}

module.exports = {
  connectSQLite,
  initializeSQLite,
  getSQLiteDb,
  runQuery,
  getOne,
  getAll,
  runTransaction,
  closeSQLite,
};
