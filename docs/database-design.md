# CampusConnect – Dual Database Design

CampusConnect uses **SQLite** for structured relational records and **MongoDB Atlas** for flexible document-oriented data and authentication.

## 1. Cross-Database User ID Mapping

- Every user account is created in MongoDB's `users` collection (`_id` ObjectId).
- When a `STUDENT` or `FACULTY` record is created in SQLite (`students` or `faculty` table), the MongoDB `_id.toString()` is stored in the `user_id` column (`TEXT NOT NULL UNIQUE`).
- If the SQLite insert fails during registration, the service rolls back (deletes) the MongoDB user so both databases stay consistent.

## 2. SQLite Relational Schema (`backend/config/sqlite.js`)

Foreign key enforcement is enabled on every connection via `PRAGMA foreign_keys = ON;`.

1. **departments**: `id` (PK), `department_name` (UNIQUE), `department_code` (UNIQUE), `description`, `created_at`
2. **students**: `id` (PK), `user_id` (UNIQUE), `student_id` (UNIQUE), `full_name`, `email` (UNIQUE), `phone`, `department_id` (FK -> `departments.id`), `year` (`CHECK 1..6`), `section`, `status`, `created_at`
3. **faculty**: `id` (PK), `user_id` (UNIQUE), `faculty_id` (UNIQUE), `full_name`, `email` (UNIQUE), `phone`, `department_id` (FK -> `departments.id`), `designation`, `status`, `created_at`
4. **events**: `id` (PK), `title`, `description`, `event_type` (`CHECK`), `event_date`, `location`, `registration_deadline`, `created_by`, `status` (`CHECK`), `created_at`
5. **event_registrations**: `id` (PK), `student_id` (FK -> `students.id` CASCADE), `event_id` (FK -> `events.id` CASCADE), `registration_date`, `participation_status`, `UNIQUE(student_id, event_id)`
6. **event_attendance**: `id` (PK), `registration_id` (UNIQUE FK -> `event_registrations.id` CASCADE), `attendance_status`, `marked_by`, `marked_at`

## 3. MongoDB Collections (`backend/models/`)

1. **users**: `fullName`, `email` (unique), `passwordHash` (`select: false`), `role` (`ADMIN|FACULTY|STUDENT`), `phone`, `isActive`, `timestamps`
2. **announcements**: `title`, `content`, `category`, `authorId` (ref User), `targetAudience`, `priority`, `attachment`, `publishedAt`, `timestamps`, text index on `title` & `content`
3. **complaints**: `studentId` (ref User), `subject`, `description`, `category`, `priority`, `status`, `assignedTo`, `responses[]`, `timestamps`
4. **feedback**: `studentId` (ref User), `subject`, `message`, `rating` (1–5), `createdAt`
5. **notifications**: `userId` (ref User), `title`, `message`, `type`, `isRead`, `createdAt`
6. **activityLogs**: `userId` (ref User), `action`, `module`, `description`, `createdAt`
7. **learningMaterials**: `title`, `description`, `subject`, `department`, `category`, `uploadedBy` (ref User), `fileName`, `originalName`, `filePath`, `fileSize`, `mimeType`, `createdAt`
8. **nativeDriverDemos**: Used exclusively by `backend/services/nativeMongoDemoService.js` to demonstrate the official MongoDB Native Driver without conflicting with Mongoose writes.
