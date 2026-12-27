# CampusTrack REST API Reference (`/api/v1`)

All protected routes require:
```http
Authorization: Bearer <jwt_token>
```

## Health
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/health` | Public | Liveness, MongoDB readiness, and SMTP status |

## Authentication (`/api/v1/auth`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register a new student account |
| `POST` | `/auth/login` | Public | Sign in and receive JWT |
| `POST` | `/auth/logout` | Public | Client sign-out confirmation |
| `GET` | `/auth/me` | Protected | Get authenticated user profile |
| `POST` | `/auth/forgot-password` | Public | Generate 30-min reset token (+ optional email) |
| `POST` | `/auth/reset-password` | Public | Reset password with token |
| `PUT` | `/auth/change-password` | Protected | Update password with current password check |

## Users (`/api/v1/users`)
- `GET /users/profile` — Get current profile
- `PUT /users/profile` — Update name, college, branch, semester, bio, avatarColor
- `PUT /users/preferences` — Update theme, attendanceThreshold, and notificationPrefs
- `DELETE /users/account` — Permanently delete user and all owned records/files

## Subjects (`/api/v1/subjects`)
- `GET /subjects` — List user subjects with aggregated assignment, exam, note & attendance stats
- `POST /subjects` — Create subject & auto-initialize attendance record
- `PUT /subjects/:id` — Update subject
- `DELETE /subjects/:id` — Delete subject and cascade owned items

## Assignments (`/api/v1/assignments`)
- `GET /assignments` — List with `search`, `status`, `priority`, `subject`, `overdue`, `sortBy`, `sortOrder`, `page`, `limit`
- `POST /assignments` — Create assignment (`multipart/form-data`, up to 5 attachments)
- `PUT /assignments/:id` — Update assignment & add attachments
- `POST /assignments/:id/submit` — Mark submitted with confirmation note
- `GET /assignments/:id/attachments/:attachmentId/download` — Download attachment
- `DELETE /assignments/:id/attachments/:attachmentId` — Remove attachment
- `DELETE /assignments/:id` — Delete assignment & files

## Exams (`/api/v1/exams`)
- `GET /exams` — List exams (`type`, `subject`, `prepStatus`, `search`)
- `POST /exams` — Schedule semester exam, internal test, or quiz
- `PUT /exams/:id` — Update exam
- `POST /exams/:id/syllabus` — Add syllabus topic
- `PATCH /exams/:id/syllabus/:itemId/toggle` — Toggle topic completion & auto-update prepStatus
- `DELETE /exams/:id/syllabus/:itemId` — Remove syllabus topic
- `DELETE /exams/:id` — Delete exam

## Homework & Practicals
- `GET / POST / PUT / DELETE /homework`, `PATCH /homework/:id/toggle`
- `GET / POST / PUT / DELETE /practicals`
- `PATCH /practicals/:id/experiments/:expId/toggle` — Toggle `performed` or `recordWritten`
- `PATCH /practicals/:id/file-submitted` — Toggle practical file submission

## Attendance (`/api/v1/attendance`)
- `GET /attendance` — List subject attendance (student-entered) with percentage, standing, classesNeeded, classesCanMiss
- `POST /attendance` — Upsert total & attended counts
- `POST /attendance/:id/mark` — Quick-mark `present`, `absent`, or `cancelled`

## Notes & Resources (`/api/v1/notes`)
- `GET /notes` — Search & filter by subject, resourceType, topic
- `POST /notes` — Upload PDF/document/slides or save link/note
- `PATCH /notes/:id/pin` — Pin/unpin note
- `GET /notes/:id/download` — Download attached file
- `DELETE /notes/:id` — Delete note & file

## Study Planner (`/api/v1/study-sessions`)
- `GET /study-sessions` — Sessions, goals, and weekly breakdown
- `POST / PUT / DELETE /study-sessions/sessions`
- `POST /study-sessions/goals`, `PATCH /study-sessions/goals/:id/toggle`, `DELETE /study-sessions/goals/:id`

## Reminders & Notifications
- `GET / POST / PUT / DELETE /reminders`
- `GET /reminders/daily-summary` — Due & overdue summary
- `POST /reminders/scan` — Refresh deadline/overdue notifications
- `POST /reminders/:id/snooze` — Snooze reminder
- `GET /notifications`, `PATCH /notifications/read-all`, `PATCH /notifications/:id/read`, `DELETE /notifications/:id`

## Announcements, Dashboard, Calendar & Analytics
- `GET / POST / PUT / DELETE /announcements` (marks non-admin notices with `isDemo: true`)
- `GET /dashboard` — Aggregated KPIs, today's schedule, weekly chart, deadlines, alerts
- `GET /calendar` — Unified color-coded FullCalendar events (`types`, `subject`)
- `GET /analytics` — Assignment breakdown, subject workload, 14-day productivity, exam prep, attendance stats
