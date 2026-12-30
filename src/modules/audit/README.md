# Module: audit (audit log)

**Owner:** Chinmayee · **Status:** stub · **Route:** `/audit-logs` (ADMIN only)

## Screens to build

1. **Audit log**: paged table, newest first (default `sortBy=createdAt&direction=DESC`), columns time, actor, action (label), target (type + id), details (truncated, expand on click).
2. **Filters**: action (`AUDIT_ACTIONS`), actor user id, target id, from / to (date pickers converted to `LocalDateTime`, e.g. from `T00:00:00`, to `T23:59:59`). Filters reset the page to 0.

Acceptance: read-only; system entries show `actorEmail` like `system:<source>` as "System (<source>)"; empty and error states.

## Endpoints

| Method | Path                                                                                                    | Role  | Function       |
| ------ | ------------------------------------------------------------------------------------------------------- | ----- | -------------- |
| GET    | `/api/admin/audit-logs?action=&actorUserId=&targetId=&fromDate=&toDate=&page=&size=&sortBy=&direction=` | ADMIN | `getAuditLogs` |

## Dependencies

None. Entries are written by staff, metal-rate and order actions.

## Edge cases

- Large result sets: keep page size ≤ 50.
- Links from `targetType` + `targetId` to the related screen (e.g. ORDER → `/orders/:id`) are a nice extra.
