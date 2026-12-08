# API reference

Base URL: `/api`

## Authentication
- `POST /auth/register` — `{name,email,password}`
- `POST /auth/login` — `{email,password}`
- `GET /auth/me` — Bearer token required

## Reports
- `GET /reports?page=1&limit=10&status=OPEN&categoryId=<uuid>&q=pothole`
- `GET /reports/nearby?lat=28.61&lng=77.20&radius=2000`
- `GET /reports/:id`
- `POST /reports` — authenticated multipart form: title, description, categoryId, latitude, longitude, optional address and images (max 4)
- `PATCH /reports/:id` — owner/admin
- `DELETE /reports/:id` — owner/admin
- `POST /reports/:id/votes` — authenticated, one vote per user
- `DELETE /reports/:id/votes` — authenticated
- `GET /reports/:id/comments`
- `POST /reports/:id/comments` — `{content}` authenticated

## Categories
- `GET /categories`

## Admin (admin role required)
- `GET /admin/stats`
- `GET /admin/users`
- `PATCH /admin/reports/:id/status` — `{status,note}`

Valid statuses: OPEN, UNDER_REVIEW, IN_PROGRESS, RESOLVED, REOPENED. Allowed transitions are enforced in `report.service.js`.
