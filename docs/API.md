# CampusConnect REST API Reference

Base URL (local): `http://localhost:5000/api`
Base URL (production): `https://campusconnect-mern-5qwf.onrender.com/api`

All protected routes require:
```http
Authorization: Bearer <jwt_token>
```

Standard error response shape:
```json
{
  "success": false,
  "message": "Human-readable error description",
  "errors": [{ "field": "email", "message": "Please enter a valid email address." }]
}
```

---

## Health

### `GET /api/health`
Returns `200` when MongoDB is connected, `503` when disconnected.
```json
{
  "success": true,
  "service": "CampusConnect API",
  "status": "healthy",
  "database": "connected",
  "authConfigured": true,
  "environment": "production",
  "timestamp": "2026-12-28T12:00:00.000Z"
}
```

---

## Authentication (`/api/auth`)

| Method | Path | Access | Notes |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Rate limited; always assigns `role: "student"` |
| `POST` | `/auth/login` | Public | Student login only (`403` for admin accounts) |
| `POST` | `/auth/admin/login` | Public | Admin login only (`403` for student accounts) |
| `GET` | `/auth/me` | Private | Current user profile + student registration counts |
| `PUT` | `/auth/profile` | Private | Update `name`, `studentId`, `department`, `year`, `phone`, `bio` |
| `PUT` | `/auth/password` | Private | Change password (requires `currentPassword` & `newPassword`) |

---

## Events (`/api/events`)

| Method | Path | Access | Query / Body |
| --- | --- | --- | --- |
| `GET` | `/events` | Public\* | `search`, `category`, `status`, `upcoming`, `featured`, `sort`, `page`, `limit` |
| `GET` | `/events/:id` | Public\* | Includes `registrationCount`, `seatsLeft`, `isFull`, `isRegistered` |
| `POST` | `/events` | Admin | Create event (`201`) |
| `PUT` | `/events/:id` | Admin | Update event (prevents lowering `capacity` below active count) |
| `DELETE` | `/events/:id` | Admin | Deletes event and cascades registration removal |
| `GET` | `/events/:id/registrations` | Admin | Optional `status=registered\|cancelled` |

*\*Includes `isRegistered` and `userRegistrationId` when a valid Bearer token is sent.*

---

## Registrations (`/api/registrations`)

| Method | Path | Access | Notes |
| --- | --- | --- | --- |
| `GET` | `/registrations/my` | Student | Optional `status=registered\|cancelled` |
| `POST` | `/registrations/:eventId` | Student | Prevents duplicates (`409`), enforces capacity & deadline; re-activates cancelled record |
| `DELETE` | `/registrations/:registrationId` | Owner / Admin | Marks registration `cancelled` |

---

## Announcements (`/api/announcements`)

| Method | Path | Access | Query / Notes |
| --- | --- | --- | --- |
| `GET` | `/announcements` | Public | `category`, `search`, `event` (filter by linked event ID), `limit` |
| `GET` | `/announcements/:id` | Public | Single announcement with creator and linked event |
| `POST` | `/announcements` | Admin | Publish notice (`201`) |
| `PUT` | `/announcements/:id` | Admin | Edit notice / toggle `pinned` |
| `DELETE` | `/announcements/:id` | Admin | Delete notice |

---

## Admin (`/api/admin`)

| Method | Path | Access | Notes |
| --- | --- | --- | --- |
| `GET` | `/admin/stats` | Admin | Totals, `recentEvents`, `recentRegistrations`, `categoryBreakdown`, `nearlyFullEvents` (≥80% full) |
| `GET` | `/admin/students` | Admin | Student directory with `search`, `department`, `year`, `page`, `limit`, active registration count |
| `GET` | `/admin/students/:id/registrations` | Admin | Full event registration history for a single student |

---

## Common HTTP Status Codes

- `200` / `201`: Success / Created
- `400`: Validation error or invalid MongoDB ObjectId
- `401`: Missing, invalid, or expired JWT
- `403`: Insufficient role, wrong login portal, or disallowed CORS origin
- `404`: Resource or API route not found
- `409`: Duplicate email or duplicate active event registration
- `429`: Authentication rate limit exceeded (30 requests / 15 min)
- `503`: Database unavailable / disconnected
