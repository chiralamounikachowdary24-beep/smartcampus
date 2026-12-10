# CampusConnect – Individual Contribution Guide & Checklist

Use this checklist to track and clearly explain your personal backend contribution during academic viva and evaluation.

## How to Present Your Contribution
1. Start with the **architecture**: explain why CampusConnect separates Routes, Middleware, Controllers, Services, and Databases.
2. Walk through **Database Connectivity**: show `backend/config/sqlite.js` and `backend/config/mongodb.js`.
3. Walk through **Custom Authentication & RBAC**: show `authRoutes.js`, `authService.js`, `jwtHelper.js`, `authMiddleware.js`, and `roleMiddleware.js`.
4. Show **Relational vs NoSQL**: contrast SQLite JOINs/transactions (`eventService.js`) with MongoDB query filtering/pagination (`announcementService.js`, `complaintService.js`).
5. Demonstrate **File Handling & Streams**: show `uploadMiddleware.js`, `documentService.js`, and `csvReportStream.js`.

## Personal Contribution Checklist

- [ ] **Environment & Server Setup**: Configured `backend/config/env.js`, `backend/app.js`, and `backend/server.js`.
- [ ] **SQLite Schema & Queries**: Designed 6 tables with foreign keys, constraints, indexes, and `runTransaction` in `backend/config/sqlite.js`.
- [ ] **MongoDB Integration**: Configured Mongoose (`connectMongoose`) and Native Driver (`connectNativeMongoDB` + `nativeMongoDemoService.js`).
- [ ] **Authentication System**: Implemented `POST /api/auth/register` and `POST /api/auth/login` with `bcryptjs` and `jsonwebtoken`.
- [ ] **Middleware & RBAC**: Implemented `authenticate`, `authorizeRoles`, `validateRequest`, `requestLogger`, and `errorHandler`.
- [ ] **SQLite CRUD APIs**: Built `departmentService`, `studentService`, `facultyService`, and `eventService` with parameterized queries and ownership checks.
- [ ] **MongoDB CRUD & Query APIs**: Built `announcementService`, `complaintService`, `feedbackService`, and `notificationService` with search, filter, sort, and pagination.
- [ ] **File Handling & Buffers**: Implemented Multer uploads, callback `fs.read` Buffer inspection, and `fs.promises` operations.
- [ ] **Streams & CSV Export**: Implemented `CsvTransformStream` and `stream.pipeline` for streaming CSV reports.
- [ ] **Testing & Documentation**: Executed `node --test` suite, tested endpoints via Postman, and verified React frontend integration.
