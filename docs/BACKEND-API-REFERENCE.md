# Jewellery Shop Backend: API Reference

Backend: Spring Boot, `main` at commit `2fcc69d` (updated 28 Dec 2026: notifications, Swagger UI and cloud deployment setup added). All requests and responses are JSON unless noted.

**Live, always up-to-date docs:** while the backend runs, open **Swagger UI** at `http://<backend-host>:8080/swagger-ui.html` (see section 18). This document adds the business rules and screen map that Swagger doesn't show.

## 1. Basics

| Item | Value |
|---|---|
| Base URL | `http://<backend-host>:8080` |
| Auth | `Authorization: Bearer <accessToken>` on every request except login |
| Token life | 1 hour. After that, 401: log in again |
| Roles | `ADMIN`, `SALES_STAFF` |
| Dates | `LocalDateTime` = `2026-12-24T10:30:00`; `LocalDate` = `2026-12-24` |
| Money | Decimal numbers in INR, 2 decimals (e.g. `146775.00`) |
| CORS | The backend owner must add your UI origin (e.g. `http://localhost:3000`) to `CORS_ALLOWED_ORIGINS` |

Public endpoints (no token): `POST /api/auth/login`, `POST /api/personal-upi/status`, the payment webhooks, the static pages `/personal-upi.html`, `/gateway.html`, and the API documentation pages (`GET /swagger-ui.html`, `/swagger-ui/**`, `/v3/api-docs`). All other endpoints need a token.

### Error format (all errors)
```json
{
  "timestamp": "2026-12-24T05:00:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/api/customers",
  "fieldErrors": { "phone": "Phone number must be 10 digits" }
}
```
`fieldErrors` is filled only for validation errors. Show it next to the form fields.

| Code | Meaning | UI action |
|---|---|---|
| 400 | Invalid input or business rule broken (e.g. cancelling an order with a PAID invoice) | Show `message` / `fieldErrors` |
| 401 | Not logged in, wrong password, or token expired | Go to login |
| 403 | Role not allowed, or account deactivated | Hide the action or show "not allowed" |
| 404 | Id not found | Show "not found" |
| 405 / 415 | Wrong HTTP method or missing `Content-Type: application/json` | Fix the call |
| 409 | Duplicate (email, phone, second invoice), not enough stock, or a concurrent change | Show `message` |
| 500 | Server error | Show a generic error |

### Paged responses
Endpoints marked *paged* return:
```json
{ "content": [ ... ], "page": 0, "size": 20, "totalElements": 57, "totalPages": 3, "first": true, "last": false }
```
Query params: `page` (from 0), `size`. Exception: product search and stock movements use Spring's standard page format (`content`, `number`, `size`, `totalElements`, `totalPages`, ...).

## 2. Enums (exact values)

| Enum | Values |
|---|---|
| Role | `ADMIN`, `SALES_STAFF` |
| MetalType | `GOLD`, `SILVER`, `PLATINUM` |
| Purity | `K18`, `K22`, `K24`, `SILVER_925`, `PLATINUM_950` |
| MakingChargeType | `FIXED`, `PER_GRAM`, `PERCENTAGE` |
| OrderStatus | `PENDING`, `CONFIRMED`, `IN_PROGRESS`, `READY_FOR_BILLING`, `COMPLETED`, `DELIVERED`, `CANCELLED`, `REJECTED` |
| Order PaymentStatus | `UNPAID`, `PARTIALLY_PAID`, `PAID`, `REFUNDED` |
| InvoiceStatus | `GENERATED`, `PAID`, `CANCELLED` |
| PaymentMethod | `CASH`, `UPI`, `CARD`, `BANK_TRANSFER` |
| Payment status | `PENDING`, `COMPLETED`, `FAILED`, `CANCELLED`, `PARTIALLY_REFUNDED`, `REFUNDED` |
| DiscountType | `NONE`, `PERCENTAGE`, `FLAT` |
| AuditAction | `SALES_STAFF_CREATED`, `SALES_STAFF_UPDATED`, `SALES_STAFF_ACTIVATED`, `SALES_STAFF_DEACTIVATED`, `METAL_RATE_CREATED`, `METAL_RATE_DELETED`, `ORDER_CREATED`, `ORDER_STATUS_CHANGED`, `ORDER_PAYMENT_STATUS_CHANGED` |

### Order status flow (only these moves are allowed)
```
PENDING            → CONFIRMED | REJECTED | CANCELLED
CONFIRMED          → IN_PROGRESS | CANCELLED
IN_PROGRESS        → READY_FOR_BILLING | CANCELLED
READY_FOR_BILLING  → COMPLETED | CANCELLED
COMPLETED          → DELIVERED
DELIVERED, CANCELLED, REJECTED → (final)
```
Confirming reserves stock and cancelling returns it. Cancelling an order cancels its unpaid invoice; if the invoice is PAID, the cancel is refused (400, "Refund the payment first"). Show buttons only for allowed next states.

Order payment status is updated automatically by payments. The UI should only display it.

## 3. Authentication: `/api/auth`

| Method | URL | Role | Body | Returns |
|---|---|---|---|---|
| POST | `/api/auth/login` | public | `{ "email", "password" }` | 200 LoginResponse |
| POST | `/api/auth/logout` | any logged-in | none (token in header) | 204; the token is revoked |

LoginResponse:
```json
{ "accessToken": "eyJ...", "tokenType": "Bearer", "userId": 1, "name": "Admin", "email": "admin@shop.local", "role": "ADMIN" }
```
Use `role` to decide which menus to show.

## 4. Sales staff (admin only): `/api/admin/sales_staff`

| Method | URL | Body | Returns |
|---|---|---|---|
| POST | `/api/admin/sales_staff` | `{ "name", "email", "password" }` (password 12–72 chars) | 201 SalesStaff |
| GET | `/api/admin/sales_staff?page=0&size=10&sortBy=id&direction=ASC` | none | paged SalesStaff |
| GET | `/api/admin/sales_staff/{id}` | none | SalesStaff |
| PUT | `/api/admin/sales_staff/{id}` | `{ "name", "email" }` | SalesStaff |
| PATCH | `/api/admin/sales_staff/{id}/status` | `{ "active": false }` | SalesStaff |

SalesStaff: `{ id, name, email, role, active }`

## 5. Gold / metal rates: `/api/metal-rates`

| Method | URL | Role | Body / params | Returns |
|---|---|---|---|---|
| POST | `/api/metal-rates` | ADMIN | `{ "metalType", "purity", "ratePerGram", "effectiveFrom"?, "remarks"? }` | 201 MetalRate |
| GET | `/api/metal-rates/current?metalType=GOLD&purity=K22` | any | | MetalRate |
| GET | `/api/metal-rates/current/all` | any | | MetalRate[] |
| GET | `/api/metal-rates/applicable?metalType=&purity=&at=2026-12-24T10:00:00` | any | | MetalRate |
| GET | `/api/metal-rates/history?metalType=&purity=&from=&to=&page=0&size=20` | any | all optional | `{ content, page, size, totalElements, ... }` |
| GET | `/api/metal-rates/{id}` | any | | MetalRate |
| POST | `/api/metal-rates/metal-value` | any | `{ "metalType", "purity", "netWeight", "at"? }` | MetalValue |
| DELETE | `/api/metal-rates/{id}` | ADMIN | only a future (scheduled) rate | 204 |

MetalRate: `{ id, metalType, purity, ratePerGram, currency, effectiveFrom, remarks, createdBy, createdAt }`
MetalValue: `{ metalType, purity, netWeight, rateId, ratePerGram, currency, rateEffectiveFrom, metalValue }`

## 6. Products: `/api/products`

| Method | URL | Role | Body / params | Returns |
|---|---|---|---|---|
| POST | `/api/products` | ADMIN | ProductRequest | 201 Product |
| GET | `/api/products/{id}` | ADMIN, STAFF | | Product |
| GET | `/api/products?keyword=&category=&metalType=&purity=&active=&page=0&size=20&sortBy=name&direction=ASC` | ADMIN, STAFF | all optional | Spring page of Product |
| PUT | `/api/products/{id}` | ADMIN | ProductRequest | Product |
| PATCH | `/api/products/{id}/status` | ADMIN | `{ "active": false }` | Product |

ProductRequest:
```json
{ "name": "Gold Chain 22K", "category": "Chain", "metalType": "GOLD", "purity": "K22",
  "grossWeight": 10.000, "stoneWeight": 0.500, "makingChargeType": "PER_GRAM", "makingChargeValue": 500.00 }
```
Product: `{ id, sku, name, category, metalType, purity, grossWeight, stoneWeight, netWeight, makingChargeType, makingChargeValue, active, createdAt, updatedAt }`. `sku` and `netWeight` are generated by the server.

## 7. Inventory: `/api/inventory`

| Method | URL | Role | Body | Returns |
|---|---|---|---|---|
| POST | `/api/inventory` | ADMIN | `{ "productId", "initialQuantity", "reorderLevel" }` | 201 Inventory |
| GET | `/api/inventory/{productId}` | ADMIN, STAFF | | Inventory |
| GET | `/api/inventory/low-stock` | ADMIN, STAFF | | Inventory[] |
| GET | `/api/inventory/{productId}/availability?quantity=3` | ADMIN, STAFF | | `{ productId, requestedQuantity, available }` |
| GET | `/api/inventory/{productId}/movements?page=0&size=20` | ADMIN, STAFF | | Spring page of StockMovement |
| POST | `/api/inventory/{productId}/stock-in` | ADMIN | `{ "quantity", "reason" }` | Inventory |
| POST | `/api/inventory/{productId}/adjust` | ADMIN | `{ "quantityChange": -2, "reason" }` | Inventory |
| PATCH | `/api/inventory/{productId}/reorder-level` | ADMIN | `{ "reorderLevel" }` | Inventory |

Inventory: `{ productId, availableQuantity, reorderLevel, lowStock, updatedAt }`
StockMovement: `{ id, productId, movementType, quantityChange, balanceAfter, referenceType, referenceId, reason, createdBy, createdAt }`

## 8. Customers: `/api/customers`

| Method | URL | Role | Body | Returns |
|---|---|---|---|---|
| POST | `/api/customers` | ADMIN, STAFF | Customer body | 201 Customer |
| GET | `/api/customers` | ADMIN, STAFF | | Customer[] |
| GET | `/api/customers/{id}` | ADMIN, STAFF | | Customer |
| PUT | `/api/customers/{id}` | ADMIN, STAFF | Customer body | Customer |
| PATCH | `/api/customers/{id}/deactivate` | ADMIN | | 204 |
| PATCH | `/api/customers/{id}/activate` | ADMIN | | 204 |

Customer body: `{ "name" (≤100), "phone" (exactly 10 digits), "email", "address" (≤255) }`. All fields are required. Phone and email must be unique (409).
Customer: `{ id, name, phone, email, address, createdAt, active }`

## 9. Orders: `/api/orders` (ADMIN and STAFF unless noted)

| Method | URL | Body / params | Returns |
|---|---|---|---|
| POST | `/api/orders` | CreateOrder | 201 Order (status PENDING) |
| GET | `/api/orders/{id}` | | Order |
| GET | `/api/orders/number/{orderNumber}` | | Order |
| GET | `/api/orders?customerId=&status=&page=0&size=20` | all optional | paged Order |
| PATCH | `/api/orders/{id}/status` | `{ "status": "CONFIRMED" }` | Order |
| PATCH | `/api/orders/{id}/payment-status` | ADMIN only: `{ "paymentStatus" }`. Manual override; normally not needed | Order |

CreateOrder:
```json
{ "customerId": 1, "discountAmount": 0.00, "items": [ { "productId": 1, "quantity": 2 } ] }
```
Send only the product and quantity. **The server calculates all prices** from the current gold rate, the making charge and 3% tax. `discountAmount` is optional. Maximum 50 items, quantity 1–1000.

Order:
```
{ id, orderNumber, customerId, orderStatus, paymentStatus,
  subtotalAmount, discountAmount, taxRatePercent, taxAmount, totalAmount,
  items: [ { id, productId, productSku, productName, quantity, netWeight,
             metalRateId, ratePerGram, metalValue, makingCharge, lineTotal } ],
  createdBy, createdAt, updatedBy, updatedAt }
```

## 10. Billing / invoices: `/api/billing`

| Method | URL | Role | Body / params | Returns |
|---|---|---|---|---|
| POST | `/api/billing/invoices` | ADMIN, STAFF | `{ "orderId": 1 }` | 201 Invoice |
| GET | `/api/billing/invoices/{id}` | ADMIN, STAFF | | Invoice |
| GET | `/api/billing/invoices/by-number/{invoiceNumber}` | ADMIN, STAFF | | Invoice |
| GET | `/api/billing/invoices?orderId=1` | ADMIN, STAFF | | Invoice[] |
| PATCH | `/api/billing/invoices/{id}/status` | ADMIN | `{ "status": "CANCELLED" }` | Invoice |
| GET | `/api/billing/invoices/{id}/print` | ADMIN, STAFF | | **HTML** page (show in an iframe or a new tab) |
| POST | `/api/billing/calculate` | ADMIN, STAFF | price preview (see below) | BillCalculation |

Invoice rules:
- The body is **only `orderId`**. Customer, items and amounts are copied from the order.
- The order must be `CONFIRMED` or `READY_FOR_BILLING`. Otherwise you get 400.
- There can be **one active invoice per order**. A second one returns 409.

Invoice:
```
{ id, invoiceNumber, customerId, orderId, status, createdAt,
  items: [ { productId, quantity, netWeight, ratePerGram, metalValue, makingCharge, lineTotal } ],
  subtotal, discount, taxableAmount, tax, grandTotal,
  customerName, customerPhone, customerEmail, customerAddress }
```
After a refund that leaves less than the full amount paid, a PAID invoice goes back to `GENERATED`.

`POST /api/billing/calculate` is a what-if calculator, not an invoice. The body is `{ items: [ { productId?, netWeight, ratePerGram, makingChargeType, makingChargeValue } ], discountType, discountValue }`. It returns `{ items: [ { productId, metalValue, makingCharge, lineTotal } ], subtotal, discount, taxableAmount, tax, grandTotal }`.

## 11. Payments: `/api/payments` (ADMIN and STAFF unless noted)

| Method | URL | Body | Returns |
|---|---|---|---|
| POST | `/api/payments` | `{ "orderId", "amount", "paymentMethod": "CASH", "externalReference"? }` | 201 Payment (status PENDING) |
| POST | `/api/payments/{id}/confirm` | | Payment (COMPLETED) |
| POST | `/api/payments/{id}/fail` | | Payment (FAILED) |
| POST | `/api/payments/{id}/cancel` | | Payment (CANCELLED) |
| POST | `/api/payments/{id}/refund` | ADMIN: `{ "amount", "reason" }` | Payment |
| GET | `/api/payments` | | Payment[] |
| GET | `/api/payments/pending` | | Payment[] |
| GET | `/api/payments/{id}` | | Payment |
| GET | `/api/payments/invoice/{invoiceId}` | | Payment[] |

Flow: the order must have an invoice. You **create** a payment (PENDING), then **confirm** it. Part payments are allowed. Overpayment is refused with 400. After confirm, the order and invoice payment status update automatically (`PARTIALLY_PAID` or `PAID`).

Payment: `{ id, test, invoiceId, amount, paymentMethod, status, refundedAmount, currency, createdBy, externalReference, refundReason, paymentDate, createdAt, updatedAt }`

## 12. UPI QR at the counter: `/api/personal-upi` (ADMIN)

Switched off unless the backend sets `payment.personal-upi.enabled=true`. When it is off, these URLs return 404.

| Method | URL | Body | Returns |
|---|---|---|---|
| GET / POST | `/api/personal-upi/receiver` | POST `{ "upi": "shop@okbank" }` | `{ upi }` |
| POST | `/api/personal-upi/start` | `{ "orderId", "requestId": "<uuid>" }` | `{ paymentId, invoiceId, token }` |
| GET | `/api/personal-upi/balance/{invoiceId}` | | balance due |
| GET | `/api/personal-upi/{paymentId}` | | `{ paymentId, invoiceId, token }` |
| POST | `/api/personal-upi/status` | **public**: `{ "token" }` | `{ amount, status, receiver }` |
| POST | `/api/personal-upi/verify` | `{ "token", "reference": "<12 digits>", "amount", "creditChecked": true }` | `{ amount, status, receiver }` |
| POST | `/api/personal-upi/cancel` | `{ "token", "noCreditChecked": true }` | 200 |

The ready-made QR page is `/personal-upi.html`. The UI can open it instead of building its own. The admin confirms a payment manually with the bank reference.

## 13. Online payment gateway: `/api/payment-gateway/sandbox` (off by default)

`POST /sessions` `{ requestId (uuid), orderId, amount (1–100000), invoiceId? }`, `GET /sessions/{id}`, `POST /sessions/{id}/reconcile`, `GET /sessions/unresolved` (ADMIN), and the payment desk at `/desk/search`, `/desk/quote`, `/desk/history/{invoiceId}`, `/desk/orders/{orderId}/bill`. It is switched off until a merchant account is set up, so **skip it in the UI for now**.

## 14. Reports (ADMIN): `/api/reports`

| Method | URL | Returns |
|---|---|---|
| GET | `/api/reports/daily-sales?date=2026-12-24` | `{ date, summary }` |
| GET | `/api/reports/sales?from=2026-12-01&to=2026-12-24` | `{ from, to, totals, days: [ { date, summary } ] }` |
| GET | `/api/reports/product-sales?from=&to=&limit=10` | `{ from, to, limit, products: [ { rank, productId, sku, name, category, quantitySold, weightSold, revenue } ] }` |
| GET | `/api/reports/inventory?lowStockOnly=false` | `{ totalProducts, totalUnits, lowStockCount, items: [ { productId, sku, name, category, availableQuantity, reorderLevel, lowStock } ] }` |

summary: `{ orderCount, subtotalAmount, discountAmount, taxAmount, totalAmount, refundedCount, refundedAmount, netAmount, cancelledCount }`

## 15. Audit log (ADMIN): `/api/admin/audit-logs`

`GET /api/admin/audit-logs?action=&actorUserId=&targetId=&fromDate=&toDate=&page=0&size=10&sortBy=createdAt&direction=DESC` returns paged `{ id, actorUserId, actorEmail, action, targetType, targetId, details, createdAt }`. Changes made by the system show `actorEmail` = `system:<source>`.

## 16. Notifications (ADMIN): `/api/notifications`

Notifications are created **automatically by the backend through Kafka events**. The UI only reads them:
- `ORDER_CONFIRMED` / `ORDER_CANCELLED`: when an order is confirmed or cancelled; the recipient is the customer's email.
- `LOW_STOCK`: when a product's stock falls to or below its reorder level; the recipient is the shop's stock email (backend setting).

| Method | URL | Body / params | Returns |
|---|---|---|---|
| GET | `/api/notifications` | | Notification[] |
| GET | `/api/notifications/{id}` | | Notification |
| GET | `/api/notifications/recipient?email=anita@example.com` | `email` (required, valid email) | Notification[] |
| GET | `/api/notifications/type?type=LOW_STOCK` | `type` (required) | Notification[] |
| POST | `/api/notifications` | `{ "recipient" (email), "type" (≤50), "message" (≤1000) }` | 201 Notification (manual note) |

Notification: `{ id, eventId, recipient, type, message, status, attemptCount, lastError, nextAttemptAt, sentAt, createdAt }`

| Field | Values |
|---|---|
| type | `ORDER_CONFIRMED`, `ORDER_CANCELLED`, `LOW_STOCK`, or any type given in a manual POST |
| status | `CREATED`, `RETRY_PENDING`, `SENT`, `FAILED` |

**No emails are sent.** Email sending is switched off and is not planned for now, so notifications stay `CREATED` and are shown in the UI only. Build the UI as an in-app notification list. (`SENT`, `RETRY_PENDING` and `FAILED` are only used if email sending is added in the future.) Only ADMIN can open these endpoints, because they contain customer emails (SALES_STAFF gets 403).

UI idea: an admin "Notifications" page or a bell icon showing `GET /api/notifications`, newest first, with a filter by type.

## 17. Screen-by-screen quick map

| Screen | Calls |
|---|---|
| Login | `POST /api/auth/login`; store the token and role |
| Dashboard (admin) | `/api/reports/daily-sales`, `/api/inventory/low-stock`, `/api/metal-rates/current/all` |
| Gold rates | `/api/metal-rates` (POST, current, history) |
| Products | `/api/products` (search, create, update, status) and `/api/inventory/{id}` |
| Stock | `/api/inventory/*` |
| Customers | `/api/customers` |
| New order | customers list, products search, then `POST /api/orders`, then show the server totals |
| Order detail | `GET /api/orders/{id}`, status buttons via `PATCH /status`, "Create invoice" via `POST /api/billing/invoices` |
| Invoice | `GET /api/billing/invoices/{id}`, print via `/print` |
| Take payment | `POST /api/payments`, then `/confirm`; list via `/api/payments/invoice/{invoiceId}` |
| Refund (admin) | `POST /api/payments/{id}/refund` |
| Reports | `/api/reports/*` |
| Staff admin | `/api/admin/sales_staff` |
| Audit | `/api/admin/audit-logs` |
| Notifications (admin) | `GET /api/notifications`, filter via `/type?type=` or `/recipient?email=` |

## 18. Swagger UI and other references

**Swagger UI** (live while the backend runs):
- Page: `http://<backend-host>:8080/swagger-ui.html`
- Raw OpenAPI JSON: `http://<backend-host>:8080/v3/api-docs` (import into Postman, or generate API client code from it)
- To try secured APIs: run `POST /api/auth/login` → copy `accessToken` → click **Authorize** → paste → **Authorize**. Then use **Try it out → Execute** on any endpoint.
- **Schemas** (bottom of the page) list every request/response model with field types, required fields and enum values.
- Swagger calls the **real backend**: data created there is saved in the database. Use test data only.
- The backend owner can switch Swagger off in production with `SWAGGER_ENABLED=false`.

**Also shared with the UI team:**
- `jewellery-api.json`: a saved copy of the OpenAPI spec, for when the backend isn't running.
- `Jewellery-Backend-Demo.postman_collection.json`: 38 ready requests covering the full flow (login → product → order → invoice → payments → cancel → low stock → reports). Set `baseUrl`, `adminEmail` and `adminPassword`, then **Run collection**.
- Test logins are sent separately: one ADMIN and one SALES_STAFF account.

## 19. Coming soon
- **Run the backend yourself now:** the deployment setup is merged (PR #26). With Docker Desktop installed, run `docker compose up --build` in the project folder to start the backend, MySQL and Kafka together; Swagger is then at `http://localhost:8080/swagger-ui.html` (local login in the README).
- **Online backend URL:** coming after deployment to Railway/Render. Swagger and the APIs will then be reachable at a public `https://` address. `CORS_ALLOWED_ORIGINS` already accepts patterns such as `https://*.vercel.app` (all Vercel preview URLs), so just send your UI's URL.
- **Online payment gateway:** switched off until a merchant account is set up (section 13).
