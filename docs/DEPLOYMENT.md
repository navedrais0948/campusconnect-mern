# Deployment Guide

## Architecture

- **Database:** MongoDB Atlas (free M0 cluster)
- **Backend:** Render Web Service (`rootDir: backend`)
- **Frontend:** Vercel (`rootDir: frontend`)

---

## 1. MongoDB Atlas Setup

1. Create a free M0 cluster in MongoDB Atlas.
2. Add a database user under **Database Access** (use a strong password without angle brackets `<` `>`).
3. Under **Network Access**, add `0.0.0.0/0` so Render's dynamic outbound IPs can reach your cluster.
4. Copy the connection string under **Connect → Drivers → Node.js** and include `/campusconnect` before `?`.

### Troubleshooting `querySrv ECONNREFUSED` Locally
Some Windows/ISP DNS setups fail SRV lookups in Node.js (`dns.getServers()` returning `['127.0.0.1']`).
- **Fix:** In Atlas, switch the driver version dropdown to **`2.2.12 or later`** to copy the standard `mongodb://` connection string (which lists all 3 shard hosts and bypasses SRV lookup). Remember to remove `<` and `>` around the password!

---

## 2. Backend Deployment (Render)

Using the repository blueprint (`render.yaml`) or manual Web Service settings:
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`

Required environment variables on Render:
- `NODE_ENV=production`
- `MONGODB_URI=<your-atlas-uri>`
- `JWT_SECRET=<strong-random-string-32+-chars>`
- `JWT_EXPIRES_IN=7d`
- `CLIENT_URL=https://<your-vercel-app>.vercel.app` (no trailing slash; comma-separate if multiple origins)

`PORT` is injected automatically by Render.

---

## 3. Frontend Deployment (Vercel)

- **Root Directory:** `frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:** `VITE_API_URL=https://<your-render-service>.onrender.com/api`

SPA client-side routing rewrites are preconfigured in `frontend/vercel.json` (Vercel) and `frontend/public/_redirects` (Netlify).

---

## 4. Post-Deployment Verification Checklist

- [ ] `GET https://<render-url>/api/health` returns `HTTP 200`, `status: "healthy"`, `database: "connected"`.
- [ ] Disallowed `Origin` header returns `HTTP 403`.
- [ ] Direct browser visit to `https://<vercel-url>/events` and `/admin/login` returns `HTTP 200` (SPA rewrite).
- [ ] CORS preflight from your Vercel domain succeeds (`204`).
- [ ] Admin account can sign in, create an event, and view it on the public Events page.
