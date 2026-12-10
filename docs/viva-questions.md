# CampusConnect – Viva Questions & Answers (40+ Questions)

All answers below are grounded in the actual CampusConnect source code.

### Module 1: Node.js & Express.js Fundamentals
1. **What is Node.js?**
   Node.js is an event-driven, non-blocking I/O JavaScript runtime built on Chrome's V8 engine, used here to run the CampusConnect backend server (`backend/server.js`).
2. **Why did you use Express.js?**
   Express.js simplifies HTTP routing, middleware chaining, JSON parsing, and error handling (`backend/app.js`).
3. **How is your HTTP server started?**
   `backend/server.js` creates an HTTP server using Node's built-in `http.createServer(app)` after validating environment variables and connecting SQLite and MongoDB.
4. **What is modular routing?**
   Splitting routes by domain (`authRoutes.js`, `studentRoutes.js`, `eventRoutes.js`, etc.) using `express.Router()` and mounting them under `/api/*` in `backend/app.js`.
5. **What is the difference between `req.params`, `req.query`, and `req.body`?**
   `req.params` holds URL path parameters (e.g., `/api/students/:id`), `req.query` holds query strings (e.g., `?search=exam&page=1`), and `req.body` holds parsed JSON payloads.

### Module 2: SQLite & Relational Databases
6. **Why did you use SQLite alongside MongoDB?**
   SQLite handles structured relational entities (`departments`, `students`, `faculty`, `events`, `event_registrations`, `event_attendance`) with strict foreign keys and joins, while MongoDB handles flexible documents and auth.
7. **How are foreign keys enabled in SQLite?**
   SQLite disables foreign keys by default, so `backend/config/sqlite.js` runs `PRAGMA foreign_keys = ON;` on every connection.
8. **What is a parameterized query and why is it mandatory?**
   Using `?` placeholders (`db.run(sql, [param1, param2])`) separates SQL code from user input, preventing SQL injection attacks.
9. **Where do you use a SQL JOIN?**
   In `studentService.js` (`LEFT JOIN departments`), `eventService.js` (`INNER JOIN events`, `INNER JOIN students`, `LEFT JOIN event_attendance`), and `reportService.js`.
10. **Where do you use a database transaction?**
    In `eventService.markEventAttendance()`, `runTransaction()` wraps `BEGIN TRANSACTION`, inserting/updating `event_attendance`, updating `event_registrations.participation_status`, and `COMMIT` (or `ROLLBACK` on error).

### Module 3: RESTful APIs & Validation
11. **What makes an API RESTful?**
    Stateless communication, resource-based URLs (`/api/students`), standard HTTP methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), and proper HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`).
12. **What is the difference between PUT and PATCH?**
    `PUT` updates a full resource representation (e.g., `PUT /api/students/:id`), while `PATCH` applies a partial update (e.g., `PATCH /api/complaints/:id/status` or `PATCH /api/notifications/:id/read`).
13. **How do you validate incoming API requests?**
    Using `express-validator` chains in `backend/routes/*.js` followed by `validateRequest` middleware (`backend/middleware/validateMiddleware.js`), which returns HTTP `400` with field-level errors.
14. **How do you format API responses consistently?**
    Using `sendSuccess(res, statusCode, message, data)` and `sendError(res, statusCode, message, errors)` in `backend/utils/apiResponse.js`.

### Module 4: Authentication & User Management
15. **What is the difference between authentication and authorization?**
    Authentication verifies *who* the user is (login + JWT verification); authorization verifies *what* they are allowed to do (RBAC + ownership checks).
16. **Why didn't you use Supabase or Firebase Auth?**
    The project requires implementing authentication from scratch using our own backend code (`bcryptjs`, `jsonwebtoken`, MongoDB `users` collection, and custom middleware).
17. **What is bcrypt and why should passwords be hashed?**
    `bcryptjs` is an adaptive password-hashing library that adds a random salt (`SALT_ROUNDS = 10`) and hashes passwords one-way so plaintext passwords are never stored or recoverable.
18. **How does `bcrypt.compare()` work during login?**
    It extracts the salt from the stored `passwordHash`, hashes the submitted plaintext password with that salt, and compares the result in constant time.
19. **What is JWT and what are its three parts?**
    JSON Web Token (`header.payload.signature`). Here `jwtHelper.js` signs `{ id, email, role }` with `JWT_SECRET` using HMAC-SHA256.
20. **How do you prevent public users from registering as ADMIN or FACULTY?**
    `POST /api/auth/register` ignores any client-supplied role and hardcodes `role: 'STUDENT'` in `authService.registerStudent()`.
21. **Does JWT logout invalidate the token on the server?**
    No — JWTs are stateless unless a token revocation list is maintained. `POST /api/auth/logout` clears the HTTP-only cookie (`campusconnect_token`), and API clients discard their Bearer token.

### Module 5: Middleware, RBAC & Error Handling
22. **What is middleware in Express?**
    A function `(req, res, next)` that executes during the request-response cycle before the final route handler.
23. **In what order do your middleware run?**
    `helmet` -> `cors` -> `rateLimit` -> `express.json` -> `cookieParser` -> `morgan`/`requestLogger` -> route `validation` -> `authenticate` -> `authorizeRoles` -> controller -> `notFoundHandler` -> `errorHandler`.
24. **How do protected routes work?**
    `authenticate` (`authMiddleware.js`) verifies the JWT from the HTTP-only cookie or `Authorization: Bearer` header, loads the active user from MongoDB, and sets `req.user`.
25. **What is RBAC?**
    Role-Based Access Control (`authorizeRoles('ADMIN', 'FACULTY')` in `roleMiddleware.js`), which returns `403` if `req.user.role` is not permitted.
26. **How do you prevent a student from reading another student's records?**
    Resource ownership checks in controllers/services compare `record.user_id` or `record.studentId` against `req.user._id.toString()` and throw `403` on mismatch.
27. **How does centralized error handling work?**
    `asyncHandler.js` catches rejected Promises and forwards them to `errorHandler` (`errorMiddleware.js`), which logs errors to `backend/logs/error.log` and formats Mongoose, SQLite, and Multer errors.

### Module 6: File Handling & Asynchronous Operations
28. **How are uploaded files secured?**
    `uploadMiddleware.js` validates both file extension and MIME type, limits file size to 5 MB, and generates sanitized unique filenames using `crypto.randomBytes`.
29. **What is a Buffer in Node.js?**
    A fixed-size chunk of raw binary memory outside the V8 heap (`Buffer.alloc`, `Buffer.from`, `Buffer.concat`).
30. **Where do you demonstrate callback-based vs Promise/async-await `fs` operations?**
    `documentService.js` uses callback-based `fs.open` + `fs.read` in `inspectFileHeaderWithCallback()`, and Promise/`async-await` `fs.promises.stat` and `fs.promises.unlink` in `getFileStatsAsync()` and `deleteDocument()`.

### Module 7: Streams & Data Processing
31. **What are Node.js streams and why use them?**
    Streams process data piece-by-piece (chunks) instead of loading entire files into RAM, keeping memory usage low for large exports and downloads.
32. **What are the 4 types of streams in Node.js?**
    `Readable` (source), `Writable` (destination), `Duplex` (both readable and writable), and `Transform` (modifies chunks as they pass through).
33. **How does your CSV report export work?**
    `csvReportStream.js` creates a `Readable.from(rows)`, pipes it through `CsvTransformStream` (a custom `Transform` stream), and pipes to the Express `res` (`Writable` stream) via `stream.pipeline`.
34. **Why use `stream.pipeline()` instead of `.pipe()`?**
    `stream.pipeline()` automatically forwards errors and destroys all streams if any stage fails, preventing memory leaks.
35. **Where do you demonstrate a Duplex stream?**
    In `backend/streams/streamDemo.js` (`runAllStreamTypesDemo`), which chains `Readable -> Transform -> Duplex -> Writable`.

### Module 8, 9 & 10: MongoDB, Mongoose, Native Driver & Query APIs
36. **What is the difference between SQL and NoSQL?**
    SQL (SQLite) uses fixed schemas, tables, and joins; NoSQL (MongoDB) stores flexible BSON/JSON documents in collections.
37. **What is MongoDB Atlas?**
    MongoDB's managed cloud database service, connected via `MONGODB_URI` in `backend/.env`.
38. **What is the difference between Mongoose and the Native MongoDB Driver?**
    The Native Driver (`mongodb`) talks directly to MongoDB with raw queries; Mongoose is an ODM adding schemas, validation, hooks, and model methods.
39. **Why do you use both without conflicting writes?**
    Mongoose handles all 7 application collections, while the Native Driver is isolated to `nativeDriverDemos` in `nativeMongoDemoService.js`.
40. **How do you implement case-insensitive search, filtering, sorting, and pagination in MongoDB?**
    `queryHelper.js` escapes regex for safe `RegExp(search, 'i')` queries, builds dynamic `filter` objects, and applies `.sort()`, `.skip()`, and `.limit()` alongside `countDocuments()`.
41. **How do you protect MongoDB APIs?**
    Every MongoDB route uses `authenticate` middleware, `authorizeRoles`, `express-validator` (`isMongoId()`), and ownership checks (e.g., students only see their own complaints and notifications).
