# CampusConnect – REST API Documentation

Base URL: `http://localhost:5000/api`

Standard Response Envelope:
```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

## Authentication (`/api/auth`)
- `POST /api/auth/register` – Public student registration (creates MongoDB user + SQLite student)
- `POST /api/auth/login` – Verifies bcrypt password hash, sets HTTP-only JWT cookie, returns token
- `GET /api/auth/me` – Returns authenticated user & linked SQLite profile (Protected)
- `POST /api/auth/logout` – Clears HTTP-only JWT cookie

## SQLite Resources
- `GET /api/departments` – Public list of departments with student/faculty counts
- `POST /api/departments`, `PUT /api/departments/:id`, `DELETE /api/departments/:id` – `ADMIN`
- `GET /api/students`, `POST /api/students`, `DELETE /api/students/:id` – `ADMIN` (GET list also `FACULTY`)
- `GET /api/students/:id`, `PUT /api/students/:id` – `ADMIN` or owning `STUDENT`
- `GET /api/faculty`, `GET /api/faculty/:id`, `PUT /api/faculty/:id` – `ADMIN` or owning `FACULTY`
- `POST /api/faculty`, `DELETE /api/faculty/:id` – `ADMIN`
- `GET /api/events`, `GET /api/events/:id` – Authenticated users (`STUDENT` sees `approved` events)
- `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id` – `ADMIN` / `FACULTY`
- `POST /api/events/:id/register`, `DELETE /api/events/:id/register`, `GET /api/events/my-registrations` – `STUDENT`
- `GET /api/events/:id/registrations`, `PATCH /api/events/registrations/:registrationId/attendance` – `ADMIN` / `FACULTY`

## MongoDB Resources
- `GET /api/announcements` – Query params: `search`, `category`, `priority`, `sortBy`, `order`, `page`, `limit`
- `POST /api/announcements`, `PUT /api/announcements/:id`, `DELETE /api/announcements/:id` – `ADMIN` / `FACULTY`
- `GET /api/complaints`, `GET /api/complaints/:id` – `STUDENT` sees own; `FACULTY`/`ADMIN` see all/filtered
- `POST /api/complaints` – `STUDENT`
- `PATCH /api/complaints/:id/status` – `ADMIN` / `FACULTY`
- `POST /api/complaints/:id/responses` – `ADMIN` / `FACULTY` / owning `STUDENT`
- `GET /api/feedback`, `POST /api/feedback` – `STUDENT` submits; `ADMIN`/`FACULTY` view all
- `GET /api/notifications`, `PATCH /api/notifications/:id/read` – Owning user

## Files, Streams, Reports & Health
- `POST /api/documents/upload` – Multipart upload (`file` field, max 5 MB)
- `GET /api/documents`, `GET /api/documents/:id/download`, `DELETE /api/documents/:id`
- `GET /api/reports/students`, `GET /api/reports/events`, `GET /api/reports/registrations`, `GET /api/reports/analytics`
- `GET /api/reports/export/students`, `GET /api/reports/export/registrations` – Streaming CSV downloads
- `GET /api/reports/stream-demo` – 4-stream pipeline demonstration (`ADMIN`)
- `GET /api/admin/activity-logs`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/status` – `ADMIN`
- `GET /api/health`, `GET /api/health/native-mongo`
