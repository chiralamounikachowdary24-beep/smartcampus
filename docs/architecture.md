# CampusConnect – System Architecture

## 1. Layered Request Flow

```text
React Frontend (Vite + Axios, withCredentials: true)
       |
       v
Node.js HTTP Server + Express.js (backend/server.js, backend/app.js)
       |
       v
Security & Logging Middleware
  (Helmet -> CORS -> express-rate-limit -> express.json -> cookieParser -> morgan -> requestLogger)
       |
       v
Modular REST API Routes (backend/routes/*.js)
       |
       v
Validation Middleware (express-validator + validateMiddleware.js)
       |
       v
Authentication Middleware (authMiddleware.js: HTTP-only cookie OR Bearer JWT)
       |
       v
Role Authorization Middleware (roleMiddleware.js: ADMIN / FACULTY / STUDENT)
       |
       v
Controllers (backend/controllers/*.js)
       |
       v
Service Layer (backend/services/*.js + backend/streams/*.js)
       |
       |-----------------------------|
       |                             |
       v                             v
   SQLite 3                   MongoDB Atlas
(Relational Tables)    (Mongoose ODM + Native Driver Demo)
```

## 2. Separation of Concerns

- **Routes**: Define URL paths, HTTP methods, validation chains, and auth/RBAC middleware.
- **Controllers**: Parse HTTP `req` (`params`, `query`, `body`, `file`, `user`), invoke services, log activity, and return standardized JSON via `apiResponse.js`.
- **Services**: Encapsulate business logic, cross-database coordination, SQLite transactions, and MongoDB queries.
- **Models & Config**: `backend/models/` defines Mongoose schemas; `backend/config/sqlite.js` manages SQLite schema, parameterized helpers (`runQuery`, `getOne`, `getAll`, `runTransaction`), and `PRAGMA foreign_keys = ON`.
- **Security**: The React frontend never connects directly to SQLite or MongoDB. All data access goes through Express APIs.
