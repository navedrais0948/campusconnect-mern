# Testing Guide

## Backend Automated Tests (Node Built-in `node:test`)

Zero extra testing dependencies are required on the backend.

```bash
# Run all backend unit tests (100% offline, safe anytime)
npm run test:unit --prefix backend

# Run full backend test suite (integration tests auto-skip unless TEST_API_URL & TEST_ADMIN_* are set)
npm run test:backend
```

### Opt-in Live API Integration Tests
Integration suites never run against your production database automatically. To execute them against a dedicated local/staging server:

```powershell
$env:TEST_API_URL="http://localhost:5000/api"
$env:TEST_ADMIN_EMAIL="your-test-admin@example.edu"
$env:TEST_ADMIN_PASSWORD="your-test-password"
npm run test:backend
```

---

## Frontend Automated Tests (Vitest + React Testing Library)

```bash
# Run frontend unit & component tests once
npm run test:frontend

# Watch mode during development
npm run test --prefix frontend -- --watch
```

Covered suites:
- `formatters.test.js` — date formatting, badge class maps, API error & field-error extraction.
- `exports.test.js` — RFC-5545 `.ics` calendar generation and CSV escaping / formula-injection protection.
- `components.test.jsx` — `EventCard`, `ConfirmModal` (Escape key + confirm), and `Pagination`.
- `ProtectedRoute.test.jsx` — loading state, unauthenticated redirect, role mismatch guard, allowed render.

---

## Manual College Demo Checklist

1. Wake the Render backend by visiting `/api/health` (~30–60s on free tier).
2. Confirm the Footer displays **API Online**.
3. Log in as **Admin** → verify Admin Dashboard stats, nearly-full capacity alerts, create/clone an event, toggle announcement pin, open Manage Students & student registration modal, and export CSV.
4. Register as a **Student** → browse/filter/paginate events, open Event Details, download `.ics`, copy share link, register, verify duplicate sign-up is blocked, view My Registrations, cancel a seat, and test Change Password on Profile.
5. Check mobile responsiveness (`390px` width) on Events, Manage Events cards, and Event Registrations roster cards.
