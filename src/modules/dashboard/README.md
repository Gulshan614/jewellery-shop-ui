# Module: dashboard

**Owner:** Priyanka · **Status:** stub · **Route:** `/dashboard` (everyone; it is the home page after login)

## Screens to build

1. **Dashboard home**
   - Today's sales cards (ADMIN only, wrap in `<AdminOnly>`): orders, total, refunds, net, cancelled (from `getDailySales(todayLocalDate())`).
   - Current rates strip (everyone): reuse the data from `getCurrentRates` (you may import `CurrentRateCards` from metal-rates or build a compact version).
   - Low-stock list (everyone): `getLowStock()`; each row links to `/inventory/:productId` (show product name: use `getInventoryReport(true)` for ADMIN, or look up names via products).
   - Quick actions: New order, Add customer, Take payment (links into other modules' routes).
   - Latest 5 notifications (ADMIN only) linking to `/notifications`.

**Acceptance criteria**

- SALES_STAFF sees no sales figures and makes no ADMIN-only calls (no 403s in the Network tab).
- Each card has its own loading / error state; one failing call does not blank the whole page.
- Works at phone width (cards stack).

## Endpoints (all owned by other modules, see `api.ts`)

| Method | Path                             | Role               |
| ------ | -------------------------------- | ------------------ |
| GET    | `/api/reports/daily-sales?date=` | ADMIN              |
| GET    | `/api/inventory/low-stock`       | ADMIN, SALES_STAFF |
| GET    | `/api/metal-rates/current/all`   | any                |
| GET    | `/api/notifications`             | ADMIN              |

## Dependencies

reports (Ayush), inventory (Rohit), metal-rates (Ayush), notifications (you). Use their query keys so the dashboard refreshes when they change data.

## Edge cases

- No rates yet / no sales today / no low stock → friendly empty states, not zeros everywhere.
- Money with `formatINR`, dates with `formatDate`.
