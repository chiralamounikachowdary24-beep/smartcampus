# CampusConnect – Backend Implementation Explanation

This guide explains every core backend mechanism implemented in CampusConnect based on the actual source code.

## 1. Connecting to MongoDB Atlas (`backend/config/mongodb.js`)
- `connectMongoose()` reads `MONGODB_URI` from `backend/config/env.js` (loaded via `dotenv`).
- It sets `strictQuery`, attaches `connected`, `error`, and `disconnected` listeners, and awaits `mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 })`.
- `connectNativeMongoDB()` uses `MongoClient` from the official `mongodb` package to demonstrate native driver connectivity on a separate `nativeDriverDemos` collection (`backend/services/nativeMongoDemoService.js`).

## 2. Environment Credentials (`backend/config/env.js`)
- `validateEnv()` checks that `JWT_SECRET` and `MONGODB_URI` are present and do not contain placeholder strings (`replace_with_`, `<username>`, `<password>`, `<cluster-url>`).
- If missing, `server.js` logs the error and exits with `process.exit(1)` so the server never silently runs misconfigured.

## 3. SQLite Connection & Schema (`backend/config/sqlite.js`)
- `connectSQLite()` opens `backend/database/campusconnect.db` using `sqlite3` and executes `PRAGMA foreign_keys = ON;`.
- `initializeSQLite()` creates 6 tables (`departments`, `students`, `faculty`, `events`, `event_registrations`, `event_attendance`) with `PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `NOT NULL`, `CHECK` constraints, and indexes.
- `runQuery()`, `getOne()`, `getAll()`, and `runTransaction()` wrap SQLite callbacks in Promises using parameterized `?` placeholders.

## 4. User Registration (`POST /api/auth/register`)
- `backend/routes/authRoutes.js` validates `fullName`, `email`, `password` (min 8 chars, upper+lower+number), and `confirmPassword` using `express-validator`.
- `authService.registerStudent()` checks for duplicate email in MongoDB and duplicate `student_id`/email in SQLite, hashes the password with `bcryptjs` (`SALT_ROUNDS = 10`), creates a `STUDENT` user in MongoDB, and inserts the linked row in SQLite `students` using `user._id.toString()` as `user_id`.
- If the SQLite insert fails, the MongoDB user is deleted (rollback) to prevent orphan records.

## 5. User Login & Password Verification (`POST /api/auth/login`)
- `authService.loginUser()` queries `User.findOne({ email }).select('+passwordHash')` (since `passwordHash` is excluded by default).
- It checks `user.isActive`, compares the plaintext password with `bcrypt.compare(password, user.passwordHash)`, fetches the linked SQLite profile, generates a JWT, and sets an `httpOnly` cookie (`campusconnect_token`) while also returning the token for Postman/API clients.

## 6. JWT Generation & Verification (`backend/utils/jwtHelper.js`, `backend/middleware/authMiddleware.js`)
- `generateToken(user)` signs `{ id, email, role }` with `JWT_SECRET` and `JWT_EXPIRES_IN`.
- `authenticate` middleware extracts the JWT from `req.cookies.campusconnect_token` or `Authorization: Bearer <token>`, verifies it with `verifyToken()`, handles `TokenExpiredError` (401), loads the user from MongoDB (excluding `passwordHash`), checks `isActive`, and attaches `req.user`.

## 7. Role-Based Authorization & Resource Ownership (`backend/middleware/roleMiddleware.js`)
- `authorizeRoles(...allowedRoles)` checks `allowedRoles.includes(req.user.role)` and returns `403 Forbidden` otherwise.
- Controllers and services also enforce **resource ownership**: e.g., in `studentController.js`, `complaintService.js`, `notificationService.js`, and `documentService.js`, a `STUDENT` can only read/update/delete their own records.

## 8. Controllers, Services, and Centralized Error Handling
- Routes -> Validation -> Authentication -> Authorization -> Controller -> Service -> Database -> `apiResponse.js`.
- `asyncHandler.js` wraps async controllers so any thrown `AppError` or database error is forwarded via `next(err)` to `errorHandler` in `backend/middleware/errorMiddleware.js`, which logs to `backend/logs/error.log` and formats Mongoose, SQLite, and Multer errors into consistent JSON.

## 9. File Uploads & Buffers (`backend/middleware/uploadMiddleware.js`, `backend/services/documentService.js`)
- `multer` stores files under `uploads/documents` (students) or `uploads/materials` (faculty/admin) with sanitized unique filenames, 5 MB limit, and extension/MIME filtering.
- `inspectFileHeaderWithCallback()` demonstrates callback-based `fs.open` + `fs.read` into a `Buffer`.
- `getFileStatsAsync()` and `deleteDocument()` demonstrate `fs.promises` with `async/await`.

## 10. Streams & CSV Reports (`backend/streams/csvReportStream.js`, `backend/streams/streamDemo.js`)
- `streamRowsToCsv()` creates a `Readable.from(rows, { objectMode: true })`, pipes it through `CsvTransformStream` (a custom `Transform` stream converting each row into a UTF-8 CSV `Buffer` without loading the entire dataset into memory), and pipes it via `stream.pipeline` directly to the HTTP `res` (`Writable` stream).
- `runAllStreamTypesDemo()` demonstrates `Readable`, `Transform`, `Duplex`, and `Writable` streams in a single pipeline.
