# Placement Portal 2.0

A full-stack MERN placement management portal that helps students discover placement opportunities based on coding-platform progress and helps placement administrators manage jobs, applicants, students, and coding contests.

> **Project status:** Demonstration/prototype. Review the limitations below before using it for an official university placement process.

## Contents

- [Overview](#overview)
- [Features](#features)
- [Technology stack](#technology-stack)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Requirements](#requirements)
- [Run locally](#run-locally)
- [Environment variables](#environment-variables)
- [Tests and production build](#tests-and-production-build)
- [API overview](#api-overview)
- [Screenshots](#screenshots)
- [Important limitations and security](#important-limitations-and-security)

## Overview

Traditional placement workflows can involve scattered student records and manual eligibility checks. This project provides a shared portal for students and placement administrators.

The eligibility service uses successfully synchronized LeetCode and CodeChef problem counts as its coding-practice measure. Job requirements can also include a minimum CGPA, allowed branches, and an application deadline. A student's counts are not accepted as current verified sync data unless the stored sync status matches the currently linked username.

## Features

### Student
- Register and sign in.
- View a student dashboard.
- Link LeetCode, CodeChef, and HackerRank handles.
- Synchronize supported coding statistics (LeetCode and CodeChef).
- View jobs with eligibility results and the reason(s) a requirement is not met.
- Apply to an eligible job and view application status.
- View coding contests, contest details, submissions, and leaderboards.
- Use the in-browser resume keyword comparison tool with pasted text or TXT/MD files.

### Administrator
- Sign in to protected administrator pages.
- Create, edit, and delete placement jobs.
- Configure minimum solved-problem count, minimum CGPA, eligible branches, and deadline.
- View students ranked by synchronized LeetCode + CodeChef solved counts.
- View applicants for a job, including the saved count at application time and the current synchronized count.
- Update application status (applied, shortlisted, or rejected).
- Create and manage coding contests, questions, test cases, schedules, and points.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router, Axios |
| UI and charts | Tailwind CSS, Lucide React, Recharts |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens, bcryptjs |
| Validation and middleware | Zod, Helmet, CORS, express-rate-limit |
| Scheduled synchronization | node-cron |
| Tests | Node.js built-in test runner |
| Optional code judging | External HTTPS Judge0-compatible service |

## How it works

### Student workflow

1. A student registers or signs in.
2. The student opens the accounts/profile area and enters coding-platform handles.
3. The student starts synchronization. The backend fetches LeetCode and CodeChef statistics and records the handle and sync timestamp associated with the fetched data.
4. The jobs page displays each job's eligibility. The eligibility check considers:
   - Combined successfully synchronized LeetCode and CodeChef solved count.
   - Minimum CGPA, if configured.
   - Branch restrictions, if configured.
   - Whether the application deadline is still open.
5. An eligible student applies. Duplicate applications are rejected by the backend.
6. The student can review their submitted applications and their statuses.

### Administrator workflow

1. The administrator signs in using the seeded administrator account.
2. The administrator creates a job and sets its eligibility rules and deadline.
3. The administrator reviews the student list and job applicants. Student ranking is based on synchronized LeetCode + CodeChef counts.
4. The administrator updates application statuses.
5. The administrator can also create and publish contests from the contest studio.

### Eligibility calculation

The backend counts LeetCode and CodeChef statistics only when the platform handle exists, the sync status is marked verified, the saved synced handle matches the current handle, and a sync timestamp exists. The two accepted counts are added together and compared with the job's `minSolved` value. CGPA, branch, and deadline checks are evaluated separately.

In this code, `verified` indicates that a statistics fetch was recorded for the linked handle; it is **not proof of account ownership**.

## Project structure

```text
placement-portal/
├── client/
│   ├── src/
│   │   ├── api/                 # Axios API client
│   │   ├── components/          # Shared layout and route protection
│   │   ├── context/             # Authentication state
│   │   └── pages/               # Student and administrator screens
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── cron/                    # Scheduled statistics synchronization
│   ├── middleware/              # Authentication and error handling
│   ├── models/                  # Mongoose models
│   ├── routes/                  # REST API routes
│   ├── scripts/                 # Administrator/sample-data seed
│   ├── services/                # Eligibility, stats fetch, code judge adapter
│   ├── tests/                   # Eligibility tests
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── screenshots/
├── README.md
└── .gitignore
```

## Requirements

- Node.js 20 or later (Node.js 20+ recommended).
- npm.
- A MongoDB database: local MongoDB or a MongoDB Atlas connection string.
- Internet access for supported coding-platform statistics fetches.

## Run locally

Open the project root (`placement-portal`) in VS Code.

### 1. Configure the backend

Create a private environment file by copying the example:

**Windows PowerShell**
```powershell
Copy-Item server/.env.example server/.env
```

Edit `server/.env` and set at least:
- `MONGO_URI` — your MongoDB connection string.
- `JWT_SECRET` — a long, random secret.
- `ADMIN_EMAIL` — administrator login email.
- `ADMIN_PASSWORD` — a strong administrator password.

Keep this file private. Do not commit it.

### 2. Install backend dependencies and seed the administrator

```powershell
cd server
npm install
npm run seed
```

The seed script creates or updates the administrator account using `ADMIN_EMAIL` and `ADMIN_PASSWORD`. It also inserts its sample jobs only when the jobs collection is empty.

### 3. Start the backend

From the `server` directory:

```powershell
npm run dev
```

The API listens on port `5000` by default. The health endpoint is:

```text
http://localhost:5000/api/health
```

Expected response:

```json
{"ok":true}
```

### 4. Install and start the frontend

Open a **second terminal** at the project root:

```powershell
cd client
npm install
npm run dev
```

Open the local Vite URL shown in the terminal (normally `http://localhost:5173`).

The frontend uses `http://localhost:5000/api` as its development API URL by default. If you need to override it, copy `client/.env.example` to `client/.env` and set `VITE_API_URL`.

## Environment variables

### Backend (`server/.env`)

| Variable | Purpose |
|---|---|
| `PORT` | Backend port; defaults to `5000` |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign authentication tokens |
| `CLIENT_URL` | Allowed frontend origin(s), comma-separated when needed |
| `ADMIN_EMAIL` | Email for the seeded administrator |
| `ADMIN_PASSWORD` | Password for the seeded administrator |
| `JUDGE0_URL` | Optional HTTPS URL for a Judge0-compatible service |
| `JUDGE0_API_KEY` | Optional API key for that external judge |

### Frontend (`client/.env`)

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend API base URL, including `/api` |

Only example files are included in this repository. Create your own local `.env` files from the examples. Never put secrets in frontend variables; Vite variables are exposed to the browser bundle.

## Tests and production build

Run the backend tests:

```powershell
cd server
npm test
```

**Validation note for this supplied snapshot:** the included test file contains 11 cases. Running `node --test` against the extracted backend produced 9 passing and 2 failing tests. Both failures are in test fixture expectations/data: the missing-sync-timestamp case expects 50 remaining problems although both platform counts are rejected (the result is 250); the CGPA boundary fixture stores platform handles as objects although the eligibility service expects handle strings. The application logic has not been changed in this GitHub-ready copy. Review or correct those test fixtures before treating the full suite as passing.

Create a production frontend build:

```powershell
cd client
npm install
npm run build
```

The Vite build output is written to `client/dist/`. Generated build output is excluded from this source repository.

## API overview

All API routes are mounted under `/api`.

| Area | Base path | Purpose |
|---|---|---|
| Health | `GET /api/health` | Service health check |
| Authentication | `/api/auth` | Student registration and login |
| Profile | `/api/profile` | Current profile, coding handles, statistics sync |
| Jobs | `/api/jobs` | Eligible jobs, job administration, applications, applicants |
| Applications | `/api/applications` | Student application list and administrator status updates |
| Admin | `/api/admin` | Student listing/ranking |
| Contests | `/api/contests` | Contest management, submissions, and leaderboards |

Protected routes require a valid bearer token. Administrator-only operations require an administrator account.

## Screenshots

The uploaded project archive did not contain application screenshots, so no screenshots have been fabricated or inserted. Add genuine screenshots captured from the running application to this folder, then embed them here. Suggested captures:

- `screenshots/student-dashboard.png`
- `screenshots/eligible-jobs.png`
- `screenshots/student-applications.png`
- `screenshots/admin-jobs.png`
- `screenshots/admin-applicants.png`
- `screenshots/contest-studio.png`

Example Markdown once a real screenshot has been added:

```md
![Student dashboard](screenshots/student-dashboard.png)
```

## Important limitations and security

- **Keep secrets private.** Never commit `server/.env`, `client/.env`, API keys, database credentials, or real passwords. The `.gitignore` excludes local environment files.
- **Use a strong administrator password and JWT secret.** The example values are placeholders and must be replaced locally.
- **Coding profile ownership is not independently verified.** A successful fetch is recorded as a verified sync for that handle, but this does not prove that the student owns the account.
- **External platform integrations can change.** LeetCode's GraphQL endpoint is unofficial, and the CodeChef parser depends on the site's page structure. Requests may be rate-limited or break if those services change.
- **HackerRank handle is stored, but automatic HackerRank statistics are not implemented in the current sync service.** Eligibility uses LeetCode and CodeChef counts.
- **Contest code execution is optional and disabled until configured.** Student code is sent to a separately configured HTTPS Judge0-compatible service; it is not executed inside the Express server. Configure and security-test the judge before enabling submissions. Without it, contest browsing and administration can still be used, but code submissions will not run.
- **Resume comparison is a local heuristic.** It compares extracted/pasted text against job-description keywords. It is not an ATS score, an AI assessment, or a hiring recommendation. TXT and MD uploads are supported by the current interface; PDF/DOCX content can be pasted as text.
- **Scheduled tasks depend on the backend process staying active.** A sleeping or stopped host may miss scheduled synchronization.
- This is a project prototype, not a production-ready university placement platform. Before institutional use, add account-ownership verification, security review, stronger audit controls, monitoring, privacy/retention policies, load testing, and comprehensive API/contest tests.
