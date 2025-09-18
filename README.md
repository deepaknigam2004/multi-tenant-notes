# Multi-Tenant Notes (Next.js + MongoDB)

**Objective:** Multi-tenant SaaS Notes application (Acme & Globex tenants supported) with JWT auth, role-based access, subscription gating, and a minimal frontend. Prepared for deployment to Vercel.

## Multi-tenancy approach
This project uses the **shared schema with tenant ID** approach: all tenant-scoped collections (Users, Notes) include a `tenant` ObjectId field referencing the `Tenant` document. This is simple to manage, cost-effective, and ensures strict isolation by always filtering queries by `tenant`.

## Features
- JWT-based authentication
- Roles: `Admin` (invite users, upgrade subscription), `Member` (manage notes)
- Subscription gating: Free plan limited to 3 notes; Pro plan unlimited
- Pre-seeded test accounts (password: `password`)
- Health endpoint: `GET /health` → `{ "status": "ok" }`
- CORS headers enabled for API endpoints
- Frontend (login + notes UI) included

## Predefined test accounts (password = `password`)
- admin@acme.test (Admin, tenant: Acme)
- user@acme.test  (Member, tenant: Acme)
- admin@globex.test (Admin, tenant: Globex)
- user@globex.test  (Member, tenant: Globex)

## Quick local setup

1. Install dependencies:
   ```bash
   cd multi-tenant-notes
   npm install
   ```

2. Create `.env.local` (copy `.env.example`) and set:
   - `MONGODB_URI` (e.g. mongodb://localhost:27017/multi-tenant-notes)
   - `JWT_SECRET` (any secret string)

3. Seed the database with tenants & users:
   ```bash
   npm run seed
   ```

4. Run the app:
   ```bash
   npm run dev
   ```
   - Frontend: http://localhost:3000
   - Health: http://localhost:3000/health

## Deployment to Vercel
1. Push this repository to GitHub.
2. Create a Vercel project and point to the GitHub repo.
3. Set Environment Variables in Vercel dashboard:
   - `MONGODB_URI`
   - `JWT_SECRET`
4. Deploy. Vercel will build the Next.js app and publish it.

## Notes for evaluators / testers
- Endpoints are available both under `/api/*` and top-level paths (rewrites included) such as:
  - `POST /auth/login`
  - `GET /notes`, `POST /notes`, `GET /notes/:id`, `PUT /notes/:id`, `DELETE /notes/:id`
  - `POST /tenants/:slug/upgrade`
  - `POST /tenants/:slug/invite`
  - `GET /health`

## Troubleshooting
- If you see authentication errors, confirm `JWT_SECRET` matches between seed time and runtime.
- If `npm run seed` fails, make sure MongoDB is reachable via `MONGODB_URI`.
