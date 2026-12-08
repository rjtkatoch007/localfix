# Architecture and system design

## Style
A modular monolith. Express modules separate auth, reports, categories and admin domains. Controllers coordinate HTTP, services hold business rules, Sequelize models persist relational data.

## Components
- React/Vite: resident and admin UI.
- Express REST API: validation, auth, authorization, rate limiting.
- PostgreSQL: source of truth and relational constraints.
- PostGIS: spatial proximity search; Haversine fallback exists for environments without PostGIS.
- Redis: optional dashboard cache and BullMQ queue backend.
- Socket.IO: best-effort live events for connected clients.
- Object storage: local filesystem in development, optional S3 adapter.

## Key decisions and trade-offs
- PostgreSQL rather than MongoDB: reports, users, votes, comments and history have relational integrity requirements; transactions and unique constraints protect invariants.
- Modular monolith rather than microservices: lower operational overhead for a capstone MVP; module boundaries leave room to extract services later.
- Redis is optional: cache failure must not prevent core reads/writes. Cached statistics have a five-minute TTL; mutation paths invalidate the stats namespace.
- Socket events are not durable: clients should refetch after reconnect. Persisted notifications and BullMQ jobs are the durable path when the worker is running.
- Local uploads are not suitable for multi-instance production. Use S3 or another shared object store before horizontal scaling.

## Data consistency
- Vote uniqueness enforced by database unique index `(user_id, report_id)`.
- Report creation and initial status-history insertion use a single transaction.
- Status update and history insertion use a single transaction.
- Status transitions are validated against an explicit state-transition map.
- Admin authorization is enforced in middleware, not only the UI.

## Scaling path
1. Add database query/index monitoring and tune query plans.
2. Add Redis cache only for measured hot reads; define invalidation/TTL.
3. Move image storage to S3 and use signed upload URLs for larger traffic.
4. Run BullMQ worker as a separate process; use durable outbox pattern if event delivery must be guaranteed.
5. Add read replicas only after database read load warrants them.
6. Extract notification or search modules only when independent scaling/team ownership justify microservices.

## Failure modes
- Redis unavailable: bypass cache; database remains source of truth.
- Queue unavailable: status update succeeds; notification may be delayed/lost in this MVP. Production improvement: transactional outbox and worker retry.
- Socket disconnected: client refetches on reconnect; Socket.IO event is not an audit record.
- Database unavailable: API startup fails rather than accepting requests it cannot persist; use managed DB backups and recovery drills.
- S3 unavailable: upload fails and report is not created if image storage is part of request; add cleanup for orphaned local temp files and retry-safe upload flow.
