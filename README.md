# CampusConnect

A full-stack **MERN** college community and event management platform where students discover events, register for seats, read official announcements, and manage their schedule — while administrators manage events, publish announcements, view attendee rosters, and monitor campus engagement.

---

## Features

### Student Portal
- Student registration & login with bcrypt password hashing and JWT authentication.
- Personal student dashboard with active registration summary, upcoming events, and recent notices.
- Browse all campus events with debounced search, category filters, upcoming toggle, and sorting.
- Detailed event view with live seat availability meter, registration deadline indicator, and organizer info.
- One-click event registration with **database-level duplicate prevention** (unique `{ event, student }` index) and capacity enforcement.
- Cancel event registrations with confirmation modal (and re-register later if seats remain open).
- Announcements board with category filtering, search, pinned notices, and linked events.
- Editable student profile page (name, student ID, department, year, phone, bio).

### Admin Portal
- Separate protected admin login portal and strict role-based backend authorization.
- Admin dashboard with live statistics (students, events, upcoming events, active registrations, announcements), category breakdown chart, and recent activity feed.
- Full event CRUD: create, edit, feature, update status, and delete events (with confirmation modal).
- Full announcement CRUD: publish, edit, pin/unpin, link to events, and delete announcements.
- Event registration roster viewer with search, status filter, and **CSV export**.

### Security & Engineering Highlights
- Passwords hashed with `bcryptjs` (never stored or returned in plain text).
- JWT auth middleware + strict `requireRole` authorization guards.
- Public registration always assigns the `student` role (privilege escalation blocked).
- Input validation via `express-validator` and Mongoose schemas.
- `helmet` security headers, allowlisted `cors`, and rate limiting on authentication endpoints.
- Environment-based configuration with zero hardcoded secrets or database credentials.
- Graceful `/api/health` endpoint reporting live server & database connectivity.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite, Tailwind CSS v4, React Router, Axios, Lucide React, React Hot Toast |
| **Backend** | Node.js, Express 5, Mongoose 9, JWT, bcryptjs, express-validator, Helmet, CORS, Morgan, express-rate-limit |
| **Database** | MongoDB Atlas (or local MongoDB) |
| **Version Control** | Git & GitHub |

---

## Folder Structure

```text
CampusConnect/
├── backend/
│   ├── src/
│   │   ├── config/          # env.js (env validation) & db.js (MongoDB connection)
│   │   ├── controllers/     # auth, event, registration, announcement, admin
│   │   ├── middleware/      # JWT auth, RBAC, validation, error handler
│   │   ├── models/          # User, Event, Registration, Announcement
│   │   ├── routes/          # Express REST API routers
│   │   ├── seed/            # seedAdmin.js & seedSampleData.js (safe local testing)
│   │   ├── utils/           # ApiError, asyncHandler, JWT helpers
│   │   └── server.js        # Express entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── _redirects       # Netlify SPA fallback
│   ├── src/
│   │   ├── api/             # Axios client & API service wrappers
│   │   ├── components/      # Navbar, Footer, DashboardLayout, EventCard, ConfirmModal, etc.
│   │   ├── context/         # AuthContext (session & role management)
│   │   ├── pages/
│   │   │   ├── public/      # Landing, Events, EventDetails, Announcements
│   │   │   ├── student/     # Register, Login, Dashboard, MyRegistrations, Profile
│   │   │   └── admin/       # AdminLogin, Dashboard, ManageEvents, EventForm,
│   │   │                    # ManageAnnouncements, EventRegistrations
│   │   ├── utils/           # Formatting & badge helpers
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css        # Tailwind CSS theme tokens & styles
│   ├── .env.example
│   ├── vercel.json          # Vercel SPA fallback
│   ├── vite.config.js
│   └── package.json
├── .env.example
├── .gitignore
├── package.json             # Convenience root scripts
├── render.yaml              # Render backend deployment blueprint
└── README.md
```

---

## Quick Start (Beginner-Friendly Local Setup)

### Prerequisites
- **Node.js** `v18+` (check with `node -v`)
- **MongoDB Atlas** account (free tier works great)

### 1. Install Dependencies
From the `CampusConnect` folder:
```bash
npm run install:all
```

### 2. Set Up MongoDB Atlas (Free Tier)
1. Go to https://www.mongodb.com/atlas and sign in or create a free account.
2. Create a free **M0** cluster.
3. Under **Database Access**, create a database user (save the username and password).
4. Under **Network Access**, add your IP address (or `0.0.0.0/0` temporarily for local testing).
5. Click **Connect → Drivers → Node.js** and copy the connection string (`mongodb+srv://...`).
6. Replace `<username>` and `<password>` with your database user credentials, and add `/campusconnect` before the `?` query string.

### 3. Configure Environment Variables

Copy the example files (never commit `.env` files to Git):
- Copy `backend/.env.example` → `backend/.env`
- Copy `frontend/.env.example` → `frontend/.env`

Generate a strong `JWT_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Fill in `backend/.env`:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/campusconnect?retryWrites=true&w=majority
JWT_SECRET=<paste_generated_secret_here>
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Used only once by `npm run seed:admin`
SEED_ADMIN_NAME=CampusConnect Admin
SEED_ADMIN_EMAIL=admin@campusconnect.edu
SEED_ADMIN_PASSWORD=<choose_strong_password_8+_chars>
```

Keep `frontend/.env` as:
```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Create Your Admin Account & Optional Sample Data
After adding your MongoDB URI to `backend/.env`:
```bash
# Creates the initial admin account using SEED_ADMIN_* from backend/.env
npm run seed:admin

# Optional: adds clearly labeled [Sample] events and announcements (no fake student accounts)
npm run seed
```

### 5. Run Frontend & Backend
Open two terminals (or run both at once with `npm run dev`):

```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2 — Frontend App (http://localhost:5173)
npm run dev:frontend
```

Verify the API & database connection at: `http://localhost:5000/api/health`
Expected response when configured:
```json
{
  "success": true,
  "service": "CampusConnect API",
  "status": "healthy",
  "database": "connected",
  "authConfigured": true
}
```

---

## REST API Reference

### Health
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server & MongoDB connectivity status |

### Authentication
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a student account (role forced to `student`) |
| `POST` | `/api/auth/login` | Public | Student login |
| `POST` | `/api/auth/admin/login` | Public | Admin portal login (rejects student accounts) |
| `GET` | `/api/auth/me` | Private | Fetch current user & registration summary |
| `PUT` | `/api/auth/profile` | Private | Update profile details |

### Events
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/events` | Public* | List events (`search`, `category`, `status`, `upcoming`, `sort`) |
| `GET` | `/api/events/:id` | Public* | Get event details with live seat count |
| `POST` | `/api/events` | Admin | Create a new event |
| `PUT` | `/api/events/:id` | Admin | Edit an existing event |
| `DELETE` | `/api/events/:id` | Admin | Delete an event and its registrations |
| `GET` | `/api/events/:id/registrations` | Admin | View registered students for an event |

*\*Public routes include `isRegistered` metadata automatically when a valid Bearer token is sent.*

### Registrations
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/registrations/my` | Student | List current student's registrations |
| `POST` | `/api/registrations/:eventId` | Student | Register for an event (duplicate & capacity checked) |
| `DELETE` | `/api/registrations/:registrationId` | Owner / Admin | Cancel a registration |

### Announcements
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/announcements` | Public | List announcements (pinned first, filter/search) |
| `GET` | `/api/announcements/:id` | Public | Get announcement details |
| `POST` | `/api/announcements` | Admin | Publish an announcement |
| `PUT` | `/api/announcements/:id` | Admin | Update an announcement |
| `DELETE` | `/api/announcements/:id` | Admin | Delete an announcement |

### Admin Analytics
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/admin/stats` | Admin | Dashboard stats, recent events, registrations, category breakdown |

---

## Deployment Guide

### Backend (Render / Railway)
1. Push this repository to GitHub (confirm `.env` is ignored).
2. Connect the repository to [Render](https://render.com) (using `render.yaml` or a Web Service with Root Directory `backend`).
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. Set environment variables in the host dashboard: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, and `CLIENT_URL=<your-deployed-frontend-url>`.

### Frontend (Vercel / Netlify)
1. Import the repository with Root Directory `frontend`.
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
2. Set `VITE_API_URL=https://<your-backend-url>/api`.
3. SPA routing rewrites are preconfigured via `frontend/vercel.json` (Vercel) and `frontend/public/_redirects` (Netlify).

---

## GitHub Preparation

```bash
# Check what will be committed (ensure no .env files appear!)
git status

# Stage and commit locally
git add .
git commit -m "Initial commit: CampusConnect full-stack MERN platform"

# Link your GitHub repo and push (when ready)
git remote add origin https://github.com/<your-username>/CampusConnect.git
git branch -M main
git push -u origin main
```

---

## License

Created for educational / college project demonstration. Customize branding and sample content before production use.
