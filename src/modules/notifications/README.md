# Module: notifications

**Owner:** Priyanka · **Status:** stub · **Route:** `/notifications` (ADMIN only)

Notifications are created automatically by the backend (Kafka events) when an order is confirmed/cancelled or stock falls to the reorder level. The UI mostly **reads** them. No emails are sent: status stays `CREATED`.

## Screens to build

1. **Notification list**: newest first (sort by `createdAt` desc in the browser), type filter (`ORDER_CONFIRMED`, `ORDER_CANCELLED`, `LOW_STOCK`, other), recipient email search, client-side paging (`paginateArray`).
   - Acceptance: filter by type uses `GET /type?type=`; recipient search validates the email first (the backend returns 400 for an invalid email); empty and error states present.
2. **Notification detail** (modal or page): message, recipient, type, status badge, event id, created time.
3. **Add manual note** (modal): recipient (email), type (≤ 50), message (≤ 1000) with zod + server `fieldErrors`.
4. **Optional bell** in the top bar showing the count of recent notifications (ADMIN only). Coordinate with Gulshan: the top bar is in `core/layout`.

## Endpoints

| Method | Path                                  | Role  | Function                      |
| ------ | ------------------------------------- | ----- | ----------------------------- |
| GET    | `/api/notifications`                  | ADMIN | `getNotifications`            |
| GET    | `/api/notifications/{id}`             | ADMIN | `getNotification`             |
| GET    | `/api/notifications/type?type=`       | ADMIN | `getNotificationsByType`      |
| GET    | `/api/notifications/recipient?email=` | ADMIN | `getNotificationsByRecipient` |
| POST   | `/api/notifications`                  | ADMIN | `createNotification`          |

## Business rules / edge cases

- SALES_STAFF gets 403 (notifications contain customer emails): the nav link and route are ADMIN-only already; never call these APIs for staff.
- `status` values `SENT`, `RETRY_PENDING`, `FAILED` only matter if email is added later; show them with `StatusBadge` anyway.
- `type` can be any string for manual notes: show unknown types with `label()`.
- Notifications appear a moment after the order action (asynchronous). A "Refresh" button helps during demos.
- Field error keys: the manual-note form gets plain keys (`recipient`, `type`, `message`) that `applyFieldErrors` maps directly. The recipient search is a query parameter, so an invalid email comes back as a constraint violation keyed `getByRecipient.email` (`methodName.param`): that key matches no form field and `applyFieldErrors` returns false. The top-level `message` is then only the generic "Request validation failed" (the useful text is the `fieldErrors` value), so validate the email with zod first so this call is never made with a bad email.
