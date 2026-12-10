# CampusConnect – Smart Campus Management System

A complete, full-stack academic project built for **Backend Development Fundamentals**, implementing all 10 official syllabus modules with Node.js, Express.js, SQLite, MongoDB Atlas (Mongoose + Native Driver), custom JWT & RBAC security, file handling, Node.js streams, and a React + Vite frontend.

## 1. Abstract & Problem Statement
Educational institutions often maintain student records, faculty information, event registrations, complaints, and announcements in separate manual systems. **CampusConnect** centralizes these workflows behind a modular RESTful backend with dual-database persistence (SQLite + MongoDB Atlas), custom authentication, role-based access control (`ADMIN`, `FACULTY`, `STUDENT`), and streaming CSV reports.

## 2. Technology Stack
- **Backend**: Node.js, Express.js, JavaScript (CommonJS)
- **Relational DB**: SQLite (`sqlite3`, foreign keys, constraints, JOINs, transactions)
- **NoSQL DB**: MongoDB Atlas (`mongoose` ODM + official `mongodb` Native Driver)
- **Auth & Security**: `bcryptjs`, `jsonwebtoken`, HTTP-only cookies + Bearer JWT, `express-validator`, `helmet`, `cors`, `express-rate-limit`
- **Files & Streams**: `fs` (sync, callback, Promises/async-await), `multer`, `Buffer`, `Readable`, `Writable`, `Duplex`, `Transform`, `stream.pipeline`
- **Frontend**: React 19, Vite, React Router DOM, Axios, Framer Motion, Lucide React, Recharts
- **Testing**: Node.js built-in test runner (`node --test`), `supertest`, Postman collection

## 3. Project Structure
```text
CampusConnect/
├── backend/
│   ├── config/          # env.js, sqlite.js, mongodb.js
│   ├── controllers/     # Route handlers
│   ├── database/        # campusconnect.db (runtime) & seed.js
│   ├── logs/            # error.log
│   ├── middleware/      # auth, role RBAC, validation, upload, logger, error
│   ├── models/          # Mongoose schemas (7 collections)
│   ├── routes/          # Modular Express routers
│   ├── services/        # Business logic & Native MongoDB demo
│   ├── streams/         # CsvTransformStream & 4-stream pipeline demo
│   ├── tests/           # Automated backend tests (node --test + supertest)
│   ├── uploads/         # documents/ & materials/
│   ├── app.js
│   ├── server.js
│   └── .env.example
├── frontend/            # React + Vite SPA
├── docs/                # Architecture, DB design, API docs, Viva Q&A, Module mapping
├── postman/             # CampusConnect.postman_collection.json
├── DEVELOPMENT_STATUS.md
└── README.md
```

## 4. Environment Setup & MongoDB Atlas Configuration
1. Copy `backend/.env.example` to `backend/.env`:
   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```
2. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas), create a database user, allow your IP in Network Access, and paste your connection string into `backend/.env`:
   ```env
   PORT=5000
   NODE_ENV=development
   CLIENT_URL=http://localhost:5173
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/campusconnect?retryWrites=true&w=majority&appName=CampusConnect
   JWT_SECRET=your_strong_random_secret_at_least_32_characters
   JWT_EXPIRES_IN=7d
   SQLITE_DB_PATH=./database/campusconnect.db
   ALLOW_DEV_SEED=true
   ```
   > Never commit `.env` or hardcode credentials in source code.

## 5. Installation & Running Instructions

### Backend
```powershell
cd backend
npm install
npm run seed    # Seeds 3 departments, 1 admin, 5 faculty, 10 students, 8 events, 5 announcements, 5 complaints
npm run dev     # Starts Express server on http://localhost:5000
```

### Frontend
```powershell
cd frontend
npm install
npm run dev     # Starts Vite dev server on http://localhost:5173
```

### Demo Credentials (Development Seed Only)
| Role | Email | Password |
| --- | --- | --- |
| **ADMIN** | `admin@campusconnect.edu` | `Admin@123` |
| **FACULTY** | `ananya.sharma@campusconnect.edu` | `Faculty@123` |
| **STUDENT** | `student1@campusconnect.edu` | `Student@123` |

## 6. Running Tests
```powershell
cd backend
npm test
```
Import `postman/CampusConnect.postman_collection.json` into Postman to test all endpoints interactively.

## 7. Documentation & Viva Preparation
- [System Architecture](docs/architecture.md)
- [Database Design](docs/database-design.md)
- [API Documentation](docs/api-documentation.md)
- [Syllabus Module Mapping (Modules 1–10)](docs/module-mapping.md)
- [Backend Code Explanation](docs/backend-explanation.md)
- [Viva Questions & Answers (41 Q&As)](docs/viva-questions.md)
- [Individual Contribution Checklist](docs/individual-contribution.md)
