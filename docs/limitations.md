# Known limitations and mitigations

| Limitation | Current approach | Next improvement |
|---|---|---|
| Duplicate detection can produce false positives | Same category within 500m | Add text similarity and user confirmation; never auto-merge |
| GPS can be inaccurate | User can supply/edit coordinates | Add map pin placement and accuracy radius |
| Reports may be fraudulent | Authenticated users and admin moderation | Email verification, CAPTCHA, abuse scoring and audit review |
| Queue notification can be lost if Redis is down | Queue is best-effort; report status persists | Transactional outbox table and retry worker |
| Socket events are transient | Client refetches after reconnect | Persist per-user event cursor / notification feed |
| Local file storage is single-instance only | Local uploads for development | S3/shared object storage and signed URLs |
| Dashboard cache can be stale for up to TTL | Five-minute TTL and invalidation on report mutations | Versioned cache keys and metrics |
| Nearby fallback loads bounding-box candidates | Haversine final distance filter | Require PostGIS and spatial index in production |
| No formal SLA or municipal integration | Product is a community reporting tool | Partner with local authorities and define verified workflows |
| No automated image moderation | MIME/size validation only | Malware scanning and content moderation |

## Production hardening checklist
HTTPS, secrets manager, email verification, refresh-token/session strategy, CSRF strategy if cookie auth is adopted, audit logs, backups, restore tests, structured logging, metrics/tracing, alerting, rate limits per account/IP, upload malware scanning, data retention policy, privacy review, dependency scanning and load tests.
