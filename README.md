# CampusConnect

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) college community and event management platform where students can discover upcoming events, register for seats, read official announcements, and manage their registrations — while college administrators manage events, publish announcements, view attendee rosters, and monitor campus engagement.

---

## Live Links

| Resource | URL |
| --- | --- |
| **GitHub Repository** | https://github.com/navedrais0948/campusconnect-mern |
| **Live Frontend (Vercel)** | https://campusconnect-phi-ten.vercel.app/ |
| **Live Backend Health Check (Render)** | https://campusconnect-mern-5qwf.onrender.com/api/health |

> **Note:** The backend is hosted on Render's free tier, so the very first request after a period of inactivity may take ~30–60 seconds to wake up.

---

## Project Overview

CampusConnect centralizes college event discovery and campus notices into one responsive web application with two role-separated portals:

- **Students** browse and filter events, register or cancel seats, check announcements, and update their profile.
- **Administrators** create, edit, and delete events, publish and pin announcements, inspect student registration rosters (with CSV export), and track summary metrics on an admin dashboard.

---

## Features

### Student Portal
- Student registration and login with `bcryptjs` password hashing and JWT authentication.
- Personal student dashboard displaying active registrations, upcoming events, and recent announcements.
- Event browsing with debounced search, category filters, an upcoming-only toggle, and sorting (`date_asc`, `date_desc`, `newest`, `title`).
- Event details page with live seat availability bar, registration deadline check, and organizer details.
- One-click event registration with **database-level duplicate prevention** (compound unique `{ event, student }` index) and capacity enforcement.
- Registration cancellation with a confirmation modal (students may re-register later if seats remain open).
- Announcements board with search, category filters (`general`, `academic`, `event`, `urgent`), pinned notices, and optional linked event cards.
- Editable student profile page (name, student ID, department, academic year, phone, bio).

### Admin Portal
- Dedicated admin login portal protected by strict role-based authorization (`student` accounts are rejected with `403`).
- Admin dashboard showing live totals for students, events, upcoming events, active registrations, and announcements, plus a category breakdown bar chart and recent registrations table.
- Full Event CRUD: create, edit, feature, change status (`upcoming`, `ongoing`, `completed`, `cancelled`), and delete events with confirmation modal (cascading cleanup of associated registrations).
- Full Announcement CRUD: publish, edit, pin/unpin, link to events, and delete announcements.
- Event registration roster view per event with search, status filtering (`registered` / `cancelled`), and **CSV export**.

### Security & Reliability
- Passwords hashed with `bcryptjs` (`select: false` in Mongoose schema and stripped in `toJSON()`).
- JWT authentication middleware and strict `requireRole` authorization guards.
- Public registration always enforces `role: "student"` (cannot self-elevate to `admin`).
- Request validation using `express-validator` and Mongoose schema rules.
- `helmet` security headers, allowlisted `cors` origins (`CLIENT_URL`), and `express-rate-limit` on authentication routes.
- `app.set('trust proxy', 1)` enabled for accurate client IP handling behind Render's reverse proxy.
- Environment-based configuration with zero hardcoded secrets or credentials.
- `GET /api/health` returns `HTTP 200` when connected to MongoDB and `HTTP 503` when disconnected.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React.js (`^19.3.1`), Vite (`^8.4.6`), Tailwind CSS (`^4.3.5`), React Router (`^7.18.8`), Axios, Lucide React, React Hot Toast |
| **Backend** | Node.js (`>=18.0.0`), Express.js (`^5.3.0`), Mongoose (`^9.13.7`), JSON Web Token (`jsonwebtoken`), `bcryptjs`, `express-validator`, Helmet, CORS, Morgan, `express-rate-limit` |
| **Database** | MongoDB (MongoDB Atlas or local MongoDB) |
| **Deployment & VCS** | Vercel (Frontend), Render (Backend), Git & GitHub |

---

## Screenshots

> Screenshot images are not yet committed to this repository. Replace the placeholders below with captures of the running application:

- **Landing Page (Desktop & Mobile):** `<!-- Add screenshot: docs/screenshots/landing.png -->`
- **Events Listing & Filters:** `<!-- Add screenshot: docs/screenshots/events.png -->`
- **Event Details & Registration:** `<!-- Add screenshot: docs/screenshots/event-details.png -->`
- **Student Dashboard & My Registrations:** `<!-- Add screenshot: docs/screenshots/student-dashboard.png -->`
- **Admin Dashboard & Manage Events:** `<!-- Add screenshot: docs/screenshots/admin-dashboard.png -->`
- **Event Registration Roster:** `<!-- Add screenshot: docs/screenshots/event-roster.png -->`

---

## Project Folder Structure

```text
CampusConnect/
├── backend/
│   ├── src/
│   │   ├── config/          # env.js (env validation) & db.js (MongoDB connection)
│   │   ├── controllers/     # auth, event, registration, announcement, admin
│   │   ├── middleware/      # JWT auth, RBAC, validation, error handler
│   │   ├── models/          # User, Event, Registration, Announcement
│   │   ├── routes/          # Express REST API routers
│   │   ├── seed/            # seedAdmin.js & seedSampleData.js (local setup scripts)
│   │   ├── utils/           # ApiError, asyncHandler, JWT helpers
│   │   └── server.js        # Express entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── _redirects       # Netlify SPA routing fallback
│   ├── src/
│   │   ├── api/             # Axios client & API service wrappers
│   │   ├── components/      # Navbar, Footer, DashboardLayout, EventCard, ConfirmModal, etc.
│   │   ├── context/         # AuthContext (session & role management)
│   │   ├── pages/
│   │   │   ├── public/      # Landing, Events, EventDetails, Announcements
│   │   │   ├── student/     # Register, Login, Dashboard, MyRegistrations, Profile
│   │   │   └── admin/       # AdminLogin, Dashboard, ManageEvents, EventForm,
│   │   │                    # ManageAnnouncements, EventRegistrations
│   │   ├── utils/           # Date/status formatting & badge helpers
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css        # Tailwind CSS v4 theme tokens & component classes
│   ├── .env.example
│   ├── vercel.json          # Vercel SPA routing fallback
│   ├── vite.config.js
│   └── package.json
├── .env.example
├── .gitignore
├── package.json             # Root convenience npm scripts
├── render.yaml              # Render backend deployment blueprint
└── README.md
```

---

## Local Installation & Setup

### Prerequisites
- **Node.js** `^20.19.0` or `>=22.12.0` (required by Vite 8; check with `node -v`)
- **Git**
- A **MongoDB Atlas** free M0 cluster (or a local MongoDB instance)

### 1. Clone the Repository
```bash
git clone https://github.com/navedrais0948/campusconnect-mern.git
cd campusconnect-mern
```

### 2. Install Dependencies
Install both backend and frontend dependencies from the project root:
```bash
npm run install:all
```

### 3. Configure MongoDB Atlas
1. Create a free **M0** cluster on MongoDB Atlas.
2. Under **Database Access**, create a database user with a username and strong password.
3. Under **Network Access**, allow your current IP address (or `0.0.0.0/0` for testing / Render cloud deployments).
4. Under **Connect → Drivers → Node.js**, copy your connection string and include `/campusconnect` as the database name before `?`.
   - *Tip:* If your local network DNS blocks `mongodb+srv://` lookups (`querySrv ECONNREFUSED`), select driver version **2.2.12 or later** in Atlas to copy the standard `mongodb://` connection string instead.

### 4. Set Up Environment Variables
Copy the template files (never commit real `.env` files):
- `backend/.env.example` → `backend/.env`
- `frontend/.env.example` → `frontend/.env`

Generate a strong `JWT_SECRET` locally:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

#### Backend (`backend/.env`) — placeholders only
| Variable | Description | Example / Placeholder |
| --- | --- | --- |
| `NODE_ENV` | Runtime mode | `development` |
| `PORT` | Server port (Render sets this automatically in production) | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb+srv://<username>:<password>@<cluster-url>/campusconnect?retryWrites=true&w=majority` |
| `JWT_SECRET` | Signing secret (32+ characters required in production) | `<replace_with_generated_hex_secret>` |
| `JWT_EXPIRES_IN` | JWT lifetime | `7d` |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS (comma-separated) | `http://localhost:5173` |
| `SEED_ADMIN_NAME` | Display name for `npm run seed:admin` | `CampusConnect Admin` |
| `SEED_ADMIN_EMAIL` | Admin email for `npm run seed:admin` | `admin@example.edu` |
| `SEED_ADMIN_PASSWORD` | Admin password (8+ chars) for `npm run seed:admin` | `<replace_with_strong_password>` |

#### Frontend (`frontend/.env`) — placeholders only
| Variable | Description | Example / Placeholder |
| --- | --- | --- |
| `VITE_API_URL` | Base URL of the Express API (include `/api`) | `http://localhost:5000/api` |

### 5. Create Initial Admin Account & Optional Sample Data
Once `backend/.env` is configured:
```bash
# Creates the initial admin account from SEED_ADMIN_* variables
npm run seed:admin

# Optional: inserts clearly labeled [Sample] events and announcements (no fake student accounts)
npm run seed
```

### 6. Run Backend and Frontend Locally
Run in two separate terminals:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2 — Frontend App (http://localhost:5173)
npm run dev:frontend
```

Verify server and database connectivity at `http://localhost:5000/api/health`:
```json
{
  "success": true,
  "service": "CampusConnect API",
  "status": "healthy",
  "database": "connected",
  "authConfigured": true
}
```

### Root Utility Scripts
| Command | Purpose |
| --- | --- |
| `npm run install:all` | Install dependencies for both `backend/` and `frontend/` |
| `npm run dev:backend` | Start backend dev server with `nodemon` |
| `npm run dev:frontend` | Start frontend Vite dev server |
| `npm run dev` | Start both dev servers together |
| `npm run build` | Build frontend production bundle (`frontend/dist/`) |
| `npm start` | Start backend in production mode (`node src/server.js`) |
| `npm run seed:admin` | Seed initial admin user from `backend/.env` |
| `npm run seed` | Seed clearly labeled `[Sample]` events and announcements |

---

## REST API Reference

### Health
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server & MongoDB status (`200` connected, `503` disconnected) |

### Authentication
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a student account (role forced to `student`) |
| `POST` | `/api/auth/login` | Public | Student login (blocks admin accounts with `403`) |
| `POST` | `/api/auth/admin/login` | Public | Admin portal login (blocks student accounts with `403`) |
| `GET` | `/api/auth/me` | Private | Fetch current user & registration summary |
| `PUT` | `/api/auth/profile` | Private | Update profile fields |

### Events
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/events` | Public\* | List events (`search`, `category`, `status`, `upcoming`, `featured`, `sort`, `page`, `limit`) |
| `GET` | `/api/events/:id` | Public\* | Get event details with live seat counts |
| `POST` | `/api/events` | Admin | Create a new event |
| `PUT` | `/api/events/:id` | Admin | Edit an existing event |
| `DELETE` | `/api/events/:id` | Admin | Delete an event and remove its registrations |
| `GET` | `/api/events/:id/registrations` | Admin | View registered/cancelled students for an event |

*\*Includes `isRegistered` and `userRegistrationId` automatically when a valid Bearer token is provided.*

### Registrations
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/registrations/my` | Student | List the logged-in student's registrations |
| `POST` | `/api/registrations/:eventId` | Student | Register for an event (checks duplicates, capacity, deadline, status) |
| `DELETE` | `/api/registrations/:registrationId` | Owner / Admin | Cancel a registration |

### Announcements
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/announcements` | Public | List announcements (pinned first; supports `category`, `search`, `limit`) |
| `GET` | `/api/announcements/:id` | Public | Get announcement details |
| `POST` | `/api/announcements` | Admin | Publish an announcement |
| `PUT` | `/api/announcements/:id` | Admin | Update an announcement |
| `DELETE` | `/api/announcements/:id` | Admin | Delete an announcement |

### Admin Analytics
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/admin/stats` | Admin | Totals (students, events, upcoming, registrations, announcements), recent activity, and category breakdown |

---

## API Testing & Verification

There is currently no committed `npm test` script in `package.json`. During development, the backend was verified against a live MongoDB Atlas database using an end-to-end verification script (**32 passed, 0 failed**), followed by automatic cleanup of all temporary test records:

- Health check returning `200` (`healthy` / `connected`) and `503` when disconnected.
- Admin login, student registration (including privilege-escalation blocking), duplicate registration rejection (`409`), wrong-password rejection (`401`), and cross-portal restrictions (`403`).
- Authenticated `GET /api/auth/me` and `PUT /api/auth/profile`.
- Unauthorized access (`401`), tampered JWT rejection (`401`), and student blocking (`403`) on admin endpoints (`/api/admin/stats`, `POST /api/events`, `POST /api/announcements`, `GET /api/events/:id/registrations`).
- Full Event CRUD, search/category filtering, cascading registration cleanup on event deletion.
- Student event registration, duplicate registration prevention (`409`), live seat count updates, roster access, cancellation, and re-registration after cancellation.
- Full Announcement CRUD (including pinned flag and linked event).
- Live admin dashboard statistics (`GET /api/admin/stats`).
- Reverse-proxy compatibility check with `X-Forwarded-For` (`trust proxy` enabled, zero rate-limiter warnings).
- Frontend production build (`npm run build`) and visual checks of public/auth routes via headless Chrome screenshots.

---

## Deployment Configuration

- **Backend (Render):** Configured via [`render.yaml`](render.yaml) with Root Directory `backend`, Build Command `npm install`, Start Command `npm start`, and Health Check Path `/api/health`. `PORT` is assigned dynamically by Render. Set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CLIENT_URL` in the Render dashboard.
- **Frontend (Vercel / Netlify):** Root Directory `frontend`, Build Command `npm run build`, Output Directory `dist`, and `VITE_API_URL` pointing to your deployed backend API (`/api` suffix). SPA rewrites are configured via `frontend/vercel.json` and `frontend/public/_redirects`.

---

## License

Created for educational / college project demonstration. Customize branding and sample content before production use.
