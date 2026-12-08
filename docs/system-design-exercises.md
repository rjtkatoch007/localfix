# System design exercises for evaluation

1. **100 simultaneous votes:** Explain why a unique database constraint is required even if the UI disables the vote button. Demonstrate duplicate-key handling.
2. **Two admins update one report:** Explain status transition validation and how to add optimistic locking/version columns to prevent lost updates.
3. **Redis outage:** Stop Redis and verify the statistics endpoint falls back to PostgreSQL.
4. **Notification fan-out:** Explain why queue work should not block the HTTP response and why a transactional outbox is the next reliability step.
5. **10x report volume:** Discuss pagination, indexes, spatial index, query plans, caching, object storage and monitoring.
6. **Duplicate reports:** Explain radius/category candidate matching, false positives, user confirmation and later text similarity.
