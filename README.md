# Placement Portal 2.0

A full-stack MERN placement management portal that helps students discover placement opportunities based on coding-platform progress and helps placement administrators manage jobs, applicants, students, and coding contests.

**Project Status:** Demonstration / Prototype

## Table of Contents

1. Overview
2. Features
3. Technology Stack
4. CodeZero Development Workflow
5. How It Works
6. Project Structure
7. Requirements
8. Run Locally
9. Environment Variables
10. Tests and Production Build
11. API Overview
12. Limitations and Security

## 1. Overview

Traditional placement workflows can involve scattered student records and manual eligibility checks. This project provides a shared portal for students and placement administrators.

The portal uses synchronized LeetCode and CodeChef problem counts as its coding-practice measure. Job requirements can also include minimum CGPA, eligible branches, and application deadlines.

Students can view eligible opportunities, apply for jobs, track application status, and participate in coding contests. Administrators can manage placement opportunities, review applicants, rank students, and manage contests.

## 2. Features

### Student Features

- Student registration and login.
- Personalized student dashboard.
- Link LeetCode, CodeChef, and HackerRank usernames.
- Synchronize supported coding statistics from LeetCode and CodeChef.
- View placement opportunities with eligibility results.
- Understand why job eligibility requirements are not met.
- Apply for eligible jobs.
- Track submitted applications and application status.
- View coding contests, contest details, submissions, and leaderboards.
- Resume keyword comparison using pasted text or TXT/MD files.

### Administrator Features

- Secure administrator login.
- Create, edit, and delete placement jobs.
- Configure minimum solved-problem count.
- Configure minimum CGPA and eligible branches.
- Set application deadlines.
- View students ranked by synchronized LeetCode and CodeChef solved counts.
- Review applicants for individual jobs.
- Compare saved problem counts at application time with current synchronized counts.
- Update application status to Applied, Shortlisted, or Rejected.
- Create and manage coding contests, questions, test cases, schedules, and points.

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router, Axios |
| UI and Charts | Tailwind CSS, Lucide React, Recharts |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens, bcryptjs |
| Validation and Middleware | Zod, Helmet, CORS, express-rate-limit |
| Scheduled Synchronization | node-cron |
| Testing | Node.js built-in test runner |
| Optional Code Judging | External HTTPS Judge0-compatible service |

## 4. CodeZero Development Workflow

CodeZero was used as part of the development and project-review workflow.

The CodeZero workspace was used to initiate analysis of the existing MERN application and understand its structure.

The development workflow included:

- Reviewing the existing project structure.
- Understanding the React frontend and its page organization.
- Examining the Express backend, API routes, and MongoDB models.
- Understanding how frontend requests connect to backend services.
- Organizing code-review and testing tasks.
- Reviewing the project before preparing the GitHub submission.

The application was also run and checked manually to review the student and administrator workflows.

**Development Responsibility:** CodeZero was used as a supporting development workspace. Project implementation, review, and validation remain the developer's responsibility.

## 5. How It Works

### Student Workflow

1. A student registers or signs in.
2. The student opens the accounts/profile area and enters coding-platform usernames.
3. The student starts statistics synchronization.
4. The backend fetches supported LeetCode and CodeChef statistics and records the associated handle and synchronization timestamp.
5. The jobs page displays placement opportunities and their eligibility results.
6. Eligibility considers:
   - Combined successfully synchronized LeetCode and CodeChef solved count.
   - Minimum CGPA, if configured.
   - Branch restrictions, if configured.
   - Whether the application deadline is still open.
7. Eligible students can apply for jobs.
8. Students can review submitted applications and their statuses.

Duplicate applications are rejected by the backend.

### Administrator Workflow

1. The administrator signs in using the seeded administrator account.
2. The administrator creates a placement job.
3. The administrator configures eligibility rules and application deadlines.
4. The administrator reviews the student list and job applicants.
5. Students are ranked using synchronized LeetCode and CodeChef problem counts.
6. The administrator updates application statuses.
7. The administrator can also create and publish coding contests using the contest studio.

### Eligibility Calculation

The backend counts LeetCode and CodeChef statistics only when:

- A platform handle exists.
- The synchronization status is marked verified.
- The saved synchronized handle matches the currently linked handle.
- A synchronization timestamp exists.

The accepted platform counts are combined and compared with the job's minimum solved-problem requirement.

CGPA, branch restrictions, and application deadlines are evaluated separately.

**Note:** In this implementation, verified indicates that a statistics fetch was recorded for the linked handle. It does not independently prove account ownership.

## 6. Project Structure

```text
Placement-Portal-2.0/
│
├── client/
│   ├── src/
│   │   ├── api/                 # Axios API client
│   │   ├── components/          # Shared layout and route protection
│   │   ├── context/             # Authentication state
│   │   └── pages/               # Student and administrator screens
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── cron/                    # Scheduled statistics synchronization
│   ├── middleware/              # Authentication and error handling
│   ├── models/                  # MongoDB/Mongoose models
│   ├── routes/                  # REST API routes
│   ├── scripts/                 # Administrator/sample-data seed
│   ├── services/                # Eligibility, stats, code judge adapter
│   ├── tests/                   # Eligibility tests
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── README.md
├── UPGRADE_NOTES.md
└── .gitignore
```

## 7. Requirements

Before running the project, install:

- Node.js 20 or later.
- npm.
- MongoDB locally or a MongoDB Atlas database.
- Internet access for supported coding-platform statistics synchronization.

## 8. Run Locally

Open the project root in VS Code.

### Step 1: Configure the Backend

Create a private environment file from the example.

**Windows PowerShell:**

```powershell
Copy-Item server/.env.example server/.env
```

Open `server/.env` and configure:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_strong_admin_password
```

Keep this file private. Never upload it to GitHub.

### Step 2: Install Backend Dependencies

```powershell
cd server
npm install
npm run seed
```

The seed script creates or updates the administrator account using the configured administrator credentials. It also inserts sample jobs only when the jobs collection is empty.

### Step 3: Start the Backend

From the `server` directory:

```powershell
npm run dev
```

The API listens on port 5000 by default.

Health endpoint:

```text
http://localhost:5000/api/health
```

Expected response:

```json
{
  "ok": true
}
```

### Step 4: Install and Start the Frontend

Open another terminal at the project root:

```powershell
cd client
npm install
npm run dev
```

Open the local Vite URL displayed in the terminal. Normally:

```text
http://localhost:5173
```

The frontend uses `http://localhost:5000/api` as its default development API URL.

To override it, copy `client/.env.example` to `client/.env` and configure `VITE_API_URL`.

## 9. Environment Variables

### Backend: `server/.env`

| Variable | Purpose |
|---|---|
| PORT | Backend port; defaults to 5000 |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Secret used to sign authentication tokens |
| CLIENT_URL | Allowed frontend origin |
| ADMIN_EMAIL | Email for the seeded administrator |
| ADMIN_PASSWORD | Password for the seeded administrator |
| JUDGE0_URL | Optional HTTPS URL for a Judge0-compatible service |
| JUDGE0_API_KEY | Optional API key for the external judge |

### Frontend: `client/.env`

| Variable | Purpose |
|---|---|
| VITE_API_URL | Backend API base URL, including `/api` |

Only example environment files are included in this repository. Create private local `.env` files from the examples.

Never put secrets in frontend environment variables because Vite variables are exposed to the browser bundle.

## 10. Tests and Production Build

### Run Backend Tests

```powershell
cd server
npm test
```

**Current Validation Note:** The supplied project snapshot contains 11 test cases. The recorded test run produced 9 passing and 2 failing tests.

The two failures involve test fixture expectations/data:

- The missing-sync-timestamp case expects 50 remaining problems although both platform counts are rejected.
- The CGPA boundary fixture stores platform handles as objects, whereas the eligibility service expects handle strings.

These test results should be reviewed before treating the complete test suite as passing.

### Create a Frontend Production Build

```powershell
cd client
npm install
npm run build
```

The production build is generated in:

```text
client/dist/
```

Generated build output is excluded from this source repository.

## 11. API Overview

All API routes are mounted under `/api`.

| Area | Base Path | Purpose |
|---|---|---|
| Health | `GET /api/health` | Service health check |
| Authentication | `/api/auth` | Student registration and login |
| Profile | `/api/profile` | Profile, coding handles, statistics synchronization |
| Jobs | `/api/jobs` | Eligible jobs, job administration, applications, applicants |
| Applications | `/api/applications` | Student application list and administrator status updates |
| Admin | `/api/admin` | Student listing and ranking |
| Contests | `/api/contests` | Contest management, submissions, and leaderboards |

Protected routes require a valid bearer token. Administrator-only operations require an administrator account.

## 12. Limitations and Security

- Never commit `server/.env`, `client/.env`, API keys, database credentials, or real passwords.
- Use a strong administrator password and JWT secret.
- Coding profile ownership is not independently verified. A successful statistics fetch does not prove account ownership.
- LeetCode's GraphQL endpoint is unofficial, and the CodeChef parser depends on the site's page structure. External changes or rate limits may affect synchronization.
- HackerRank handles can be stored, but automatic HackerRank statistics synchronization is not implemented in the current sync service. Eligibility uses LeetCode and CodeChef counts.
- Contest code execution is optional and disabled until configured. Student code is sent to a separately configured HTTPS Judge0-compatible service; it is not executed inside the Express server.
- Resume comparison is a local keyword-matching heuristic, not an ATS score, AI assessment, or hiring recommendation.
- Scheduled tasks depend on the backend process remaining active.
- This project is a demonstration prototype, not a production-ready university placement platform.

Before institutional use, add account-ownership verification, a security review, stronger audit controls, monitoring, privacy and retention policies, load testing, and comprehensive API and contest tests.

---

**Placement Portal 2.0 — Full-Stack MERN Project**

Developed as a student placement management solution using React, Node.js, Express, and MongoDB.
