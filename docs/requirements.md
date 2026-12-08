# Product requirements — LocalFix

## Problem
Residents lack a simple, transparent way to report neighbourhood infrastructure issues, discover existing reports, and follow resolution progress.

## Personas
- Resident: creates reports, supports existing issues, comments, follows status.
- Administrator: reviews reports, changes status, monitors dashboard statistics.

## MVP functional requirements
1. Users can register and sign in.
2. Residents can submit a report with category, description, coordinates, optional address and up to four images.
3. Public users can browse, search, filter and view reports.
4. Residents can vote once per report and comment.
5. Owners and admins can edit/delete reports subject to status rules.
6. Admins can transition report status and status history is retained.
7. Nearby reports can be discovered using coordinates and radius.
8. Admin dashboard displays report totals and status breakdown.

## Non-functional requirements
- Passwords are hashed; protected endpoints require JWT.
- Admin actions are server-authorized.
- Pagination limits responses to at most 50 records.
- Image uploads are restricted by MIME type and size.
- Core report operations work without Redis.
- API returns consistent JSON errors.

## Out of scope for MVP
Municipal authority integration, payments, mobile native apps, AI image classification, public identity verification, SLA guarantees and automated dispatch.
