# CampusConnect Architecture

## System Overview

CampusConnect is a decoupled MERN (MongoDB, Express.js, React.js, Node.js) web application deployed across three managed services:

```mermaid
flowchart LR
  Browser["Student / Admin Browser"] -->|"HTTPS SPA"| Vercel["Vercel (React + Vite)"]
  Browser -->|"REST JSON + Bearer JWT"| Render["Render (Express 5 API)"]
  Render -->|"Mongoose 9 TLS"| Atlas["MongoDB Atlas"]
```

## Request Lifecycle (Backend)

1. **`attachRequestId`** assigns or propagates `X-Request-Id` for log correlation.
2. **`app.set('trust proxy', 1)`** enables accurate client IP detection behind Render's reverse proxy.
3. **`helmet()`** sets defensive HTTP security headers.
4. **`cors(...)`** allowlists origins from `CLIENT_URL` and rejects unknown origins with `ApiError(403, ...)`.
5. **`morgan`** logs HTTP requests and **`express.json({ limit: '1mb' })`** parses JSON payloads.
6. Route-level guards run **`ensureDbConnected`** (`503` if disconnected), **`protect` / `optionalAuth`** (JWT verification), **`requireRole(...)`** (RBAC), and **`validateRequest`** (`express-validator`).
7. Controllers execute Mongoose queries inside **`asyncHandler`**, forwarding operational/unexpected errors to **`errorHandler`**.

## Data Model (Entity Relationship)

```mermaid
erDiagram
  USER ||--o{ EVENT : "creates (admin)"
  USER ||--o{ REGISTRATION : "submits (student)"
  USER ||--o{ ANNOUNCEMENT : "publishes (admin)"
  EVENT ||--o{ REGISTRATION : "has"
  EVENT ||--o{ ANNOUNCEMENT : "linked to (optional)"

  USER {
    ObjectId _id
    string name
    string email UK
    string password
    enum role "student | admin"
    string studentId
    string department
    enum year
    string phone
    string bio
  }
  EVENT {
    ObjectId _id
    string title
    string description
    enum category
    date date
    string startTime
    string endTime
    string venue
    string organizer
    number capacity
    date registrationDeadline
    string imageUrl
    enum status
    boolean featured
    ObjectId createdBy FK
  }
  REGISTRATION {
    ObjectId _id
    ObjectId event FK "unique w/ student"
    ObjectId student FK "unique w/ event"
    enum status "registered | cancelled"
    date registeredAt
    date cancelledAt
  }
  ANNOUNCEMENT {
    ObjectId _id
    string title
    string content
    enum category
    boolean pinned
    ObjectId event FK
    ObjectId createdBy FK
  }
```

## Key Design Decisions

- **Duplicate registration prevention:** Enforced both in `registrationController.js` (`409 Conflict`) and at the MongoDB layer via a compound unique index `{ event: 1, student: 1 }`. Cancelled registrations flip back to `registered` on re-registration instead of leaving orphaned duplicates.
- **Role safety:** Public registration hardcodes `role: 'student'`; admin login rejects students with `403` and student login rejects admins with `403`.
- **Resilient frontend:** React `ErrorBoundary`, `OfflineBanner`, graceful image `onError` gradient fallbacks, and session-expiry notifications keep the UI usable under real-world failures.
