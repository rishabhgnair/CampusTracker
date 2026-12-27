# CampusTrack – Smart Academic Planner

> **"Never Miss a Deadline. Stay Ahead of Your Academics."**

CampusTrack is a full-stack **MERN** (MongoDB, Express.js, React + TypeScript, Node.js) college academic management and student productivity platform. It unifies assignments, semester examinations, internal tests, homework, lab practicals, attendance tracking, study notes, focus sessions, smart calendar views, reminders, announcements, and academic analytics into a single responsive application.

---

## Live Deployment
- **Frontend URL**: `https://campustrack-demo.vercel.app` *(Update with your live Vercel URL after deployment)*
- **Backend API URL**: `https://campustrack-api.onrender.com/api/v1` *(Update with your live Render URL after deployment)*
- **GitHub Repository**: https://github.com/rishabhgnair/CampusTracker

---

## Key Features (14 Integrated Modules)

1. **Landing Page** — Modern hero with live workspace preview, feature highlights, 3-step workflow, FAQ, and light/dark theme toggle.
2. **Authentication & Security** — Student registration/login, bcrypt password hashing, JWT bearer auth, forgot/reset password workflow, and protected routes.
3. **Student Dashboard** — Real-time KPIs (total, pending, completed, upcoming exams/tests, overdue tasks), today's schedule, weekly progress chart, attendance alerts, notifications, and notices.
4. **Assignment Manager** — Full CRUD, subject/status/priority filters, search, sorting, multi-file attachments, and submission confirmation modal.
5. **Examination Manager** — Semester exams, internal tests, and quizzes with live countdown timers, interactive syllabus checklists, and preparation status.
6. **Homework & Practical Manager** — Daily homework checklist + lab practical tracking with experiment performed/record-written checkboxes and practical file submission status.
7. **Smart Calendar** — FullCalendar monthly, weekly, daily, and agenda views with color-coded events and type/subject filters.
8. **Reminder System** — Custom scheduled reminders (once/daily/weekly), snooze, daily upcoming task summary, overdue scanner, browser push notifications, and optional SMTP email integration.
9. **Attendance Tracker** — Subject-wise attendance percentage, configurable college threshold warnings, exact recovery/missable class calculators, and quick-mark buttons. *(Includes explicit notice that records are student-entered unless connected to an official ERP.)*
10. **Notes & Study Resources** — Upload PDFs/documents/slides or bookmark links with topic tags, pinning, search, and secure downloads.
11. **Study Planner** — Live Pomodoro/focus timer, daily & weekly study goals, revision checklist, and subject-wise weekly progress bars.
12. **Faculty Announcements** — Academic notice board with category filtering and a **Demo Admin Mode** that clearly badges demo notices separately from official circulars.
13. **Analytics** — Interactive Recharts visualizations for assignment completion, 14-day study productivity, subject workload, exam preparation, and attendance statistics.
14. **Settings** — Profile editor, light/dark/system theme selector, attendance threshold sync, notification preferences, password change, and account deletion.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, React Router v6, Axios, Lucide React, Recharts, FullCalendar |
| **Backend** | Node.js, Express.js (ESM), Helmet, CORS, Express Rate Limit, Express Validator, Multer, Nodemailer |
| **Database** | MongoDB, Mongoose (13 schemas with indexes, virtuals, and ownership checks) |
| **Auth & Security** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, input validation, path-traversal-safe file downloads |

---

## Project Architecture

```text
CampusTrack/
├── client/                  # React + Vite + TypeScript + Tailwind frontend
│   ├── src/
│   │   ├── api/             # Axios instance & typed REST service modules
│   │   ├── components/      # Reusable UI kit, layout shell, hero preview
│   │   ├── context/         # Auth, Theme, Toast, Notification providers
│   │   ├── hooks/           # useDebounce, useBrowserNotifications
│   │   ├── pages/           # All 14 academic modules + auth + landing + 404
│   │   ├── routes/          # Protected & public-only route guards
│   │   └── types/           # Domain TypeScript interfaces
├── server/                  # Node.js + Express + Mongoose REST API
│   ├── src/
│   │   ├── config/          # Environment loader, MongoDB manager, Multer upload config
│   │   ├── controllers/     # Request handlers per module
│   │   ├── middleware/      # Auth, roles, validation, rate limiters, error handler
│   │   ├── models/          # 13 Mongoose schemas
│   │   ├── routes/          # Versioned /api/v1 REST routers
│   │   ├── services/        # Dashboard, Calendar, Analytics, Reminder Scheduler, Email
│   │   ├── validators/      # express-validator chains
│   │   └── seed/            # Realistic college demo seed script
│   └── tests/               # Automated API integration tests (node:test + supertest)
├── docs/                    # API_REFERENCE.md & DEPLOYMENT.md
├── docker-compose.yml       # Full-stack local container setup
└── render.yaml              # Render backend deployment blueprint
```

---

## Local Setup & Installation

### Prerequisites
- **Node.js** `>= 20.0.0`
- **MongoDB** (Local MongoDB Community Server or a free [MongoDB Atlas](https://www.mongodb.com/atlas) URI)

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/rishabhgnair/CampusTracker.git
cd CampusTracker
npm run install:all
```

### 2. Configure Environment Variables
Create `server/.env` from `server/.env.example`:
```bash
cp server/.env.example server/.env
```
Update `MONGODB_URI` and `JWT_SECRET` in `server/.env`:
```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/campus_track
JWT_SECRET=replace_with_a_strong_random_jwt_secret_key
```

Optionally create `client/.env` from `client/.env.example` (Vite proxies `/api` to port `5000` automatically in development).

### 3. Seed Demo Data (Optional)
```bash
npm run seed
```
Demo credentials created by the seed script:
- **Student**: `alex.student@campustrack.edu` / `Password123!`
- **Faculty (Demo Admin)**: `faculty.demo@campustrack.edu` / `AdminDemo123!`

### 4. Run Development Servers
```bash
npm run dev
```
- **Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:5000/api/v1/health`

### 5. Run Tests & Production Build
```bash
npm run test:server
npm run build:client
```

---

## Screenshots
> Add screenshots of your running application to `docs/screenshots/` after deployment:
> - Landing Page (Light & Dark Mode)
> - Student Dashboard & Weekly Progress
> - Assignment Manager & Examination Countdown
> - Smart Calendar & Academic Analytics

---

## Documentation
- [API Reference](docs/API_REFERENCE.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
