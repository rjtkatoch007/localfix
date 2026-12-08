# Database design

Entities: users, categories, reports, report_images, votes, comments, status_history, notifications.

Relationships:
- User 1:N Reports
- Category 1:N Reports
- Report 1:N ReportImages, Votes, Comments, StatusHistory
- User 1:N Votes, Comments, Notifications
- User 1:N StatusHistory entries as actor

Important constraints:
- `users.email` unique.
- `votes(user_id, report_id)` unique.
- Foreign keys protect ownership/history references.
- `reports.status`, `reports.category_id`, `reports.created_at` indexed.
- `reports.location` is a PostGIS Point (SRID 4326) when extension is available.

Coordinates are stored as decimal latitude/longitude too, enabling fallback queries and simpler client serialization. Longitude is X and latitude is Y when creating a PostGIS point.
