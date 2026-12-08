# LocalFix

A neighbourhood issue-reporting MVP built with React, Express, PostgreSQL/PostGIS, Sequelize, Redis, Socket.IO and BullMQ.

## Features
- JWT signup/login; resident/admin roles
- Create, list, filter, update and delete reports (owners/admins)
- Nearby report search (PostGIS; Haversine fallback when PostGIS is unavailable)
- Duplicate suggestions by category and proximity
- Voting with a database uniqueness constraint
- Comments and report status history
- Admin status updates
- Dashboard statistics cached in Redis (database fallback if Redis is down)
- Local image uploads; optional S3 storage adapter
- Socket.IO report update events; BullMQ notification queue when Redis is configured
- React dashboard, report form, map view (Leaflet), and admin controls
- Jest/Supertest API tests

## Requirements
- Node.js 20+
- PostgreSQL 14+ (PostGIS extension recommended)
- Redis 6+ (optional; app runs without it)

Docker is optional. `docker-compose.yml` starts PostgreSQL with PostGIS and Redis for convenience.

## Quick start (local)
1. Create a PostgreSQL database, e.g. `localfix`.
2. Enable PostGIS: `CREATE EXTENSION IF NOT EXISTS postgis;` (required by the schema migration; the nearby query also includes a Haversine fallback for runtime environments where the spatial function is unavailable).
3. Copy `backend/.env.example` to `backend/.env` and update credentials/JWT secret.
4. In a terminal:
   ```bash
   cd backend
   npm install
   npm run db:migrate
   npm run db:seed
   npm run dev
   ```
5. In another terminal:
   ```bash
   cd frontend
   npm install
   cp .env.example .env
   npm run dev
   ```
6. Open http://localhost:5173. API runs at http://localhost:3000.

Demo accounts seeded by `npm run db:seed`:
- Admin: `admin@localfix.dev` / `Admin123!`
- Resident: `resident@localfix.dev` / `Resident123!`

Change these credentials immediately outside local development.

## Docker (optional)
From the project root run `docker compose up -d`. This starts only PostGIS and Redis; run the backend/frontend using the local commands above.

## Environment
See `backend/.env.example` and `frontend/.env.example`. For S3, set `STORAGE_DRIVER=s3` and AWS variables. Local uploads are the default. Redis is optional; set `REDIS_URL` to enable caching and BullMQ.

## Main API routes
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/categories`
- `POST /api/reports`, `GET /api/reports`, `GET /api/reports/nearby`, `GET /api/reports/:id`
- `PATCH /api/reports/:id`, `DELETE /api/reports/:id`
- `POST /api/reports/:id/votes`, `DELETE /api/reports/:id/votes`
- `GET /api/reports/:id/comments`, `POST /api/reports/:id/comments`
- `PATCH /api/admin/reports/:id/status`, `GET /api/admin/stats`
- `GET /api/health`

All report list endpoints support `page`, `limit`, `status`, `categoryId`, and `q`. Nearby endpoint accepts `lat`, `lng`, and optional `radius` in metres.

## Testing
```bash
cd backend
npm test
```
Tests use a test database configured through `TEST_DATABASE_URL`. They do not run migrations automatically; create that database and run `npm run db:migrate` with `NODE_ENV=test` first. Basic syntax checks are also available with `npm run check`.

## Important MVP notes
- PostGIS is used for proximity search when the extension exists. Without it, a bounding-box + Haversine fallback is used.
- Redis is an optimization, not a dependency for core CRUD. If Redis is unavailable, the dashboard still reads from PostgreSQL.
- BullMQ notifications require Redis. Socket.IO events are best-effort and should not be treated as durable delivery.
- S3 uploads are optional; local uploads are suitable only for development/single-instance deployments.
- The included MVP is not a production municipal system. Add moderation workflows, CAPTCHA, audit retention policies, backups, monitoring, and formal privacy review before public deployment.
