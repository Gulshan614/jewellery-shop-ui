# Module: reports

**Owner:** Ayush · **Status:** stub · **Route:** `/reports` (ADMIN only)

## Screens to build

1. **Daily sales**: date picker (default today, `todayLocalDate()`), summary cards: orders, subtotal, discount, tax, total, refunds (count + amount), net, cancelled.
2. **Sales range**: from / to (both required, default: first of month → today), totals cards + per-day table. A chart can be added later: no chart library is installed yet; pick one (e.g. Recharts) in a separate PR and check it has no native dependencies.
3. **Top products**: from / to / limit (default 10): rank, SKU, name, category, quantity, weight sold, revenue.
4. **Inventory report**: totals (products, units, low-stock count) + table with "low stock only" toggle.

Acceptance: invalid ranges (from > to) are blocked in the form; numbers formatted with `formatINR` / `formatWeight`; each section has loading / empty / error states.

## Endpoints

| Method | Path                                          | Role  | Function             |
| ------ | --------------------------------------------- | ----- | -------------------- |
| GET    | `/api/reports/daily-sales?date=`              | ADMIN | `getDailySales`      |
| GET    | `/api/reports/sales?from=&to=`                | ADMIN | `getSalesReport`     |
| GET    | `/api/reports/product-sales?from=&to=&limit=` | ADMIN | `getProductSales`    |
| GET    | `/api/reports/inventory?lowStockOnly=`        | ADMIN | `getInventoryReport` |

## Dependencies

None in the UI (the backend reads other modules' tables). Used by dashboard (daily sales) and inventory (report with names).

## Business rules / edge cases

- Dates are `LocalDate` strings (`2026-12-24`), both `from` and `to` required.
- `netAmount` = total − refunds; cancelled orders are counted separately.
