# Module: inventory (stock)

**Owner:** Rohit · **Status:** stub · **Routes:** `/inventory` now; add `/inventory/:productId`

## Screens to build

1. **Stock overview**: low-stock list (`getLowStock`) as the default tab; ADMIN also gets the full inventory report (`reports.getInventoryReport`) with product names. SALES_STAFF sees low stock only (the report is ADMIN-only).
2. **Stock card** for one product: available quantity, reorder level, low-stock badge, movement history (Spring page → `toPaged`) with type, change (+/-), balance after, reference (order number), reason, user, time.
3. **ADMIN actions** (modals): start tracking (`createInventory`), stock in (quantity ≥ 1, reason), adjust (non-zero ± change, reason), change reorder level (≥ 0).
4. **Availability helper** for orders: `checkAvailability(productId, qty)` used by the new-order screen to warn early.

Acceptance: every action refreshes the stock card and the low-stock list (`invalidate: [inventoryKeys.all]`); errors (409 not enough stock, 404 not tracked) show the server message.

## Endpoints

| Method | Path                                                | Role               | Function             |
| ------ | --------------------------------------------------- | ------------------ | -------------------- |
| GET    | `/api/inventory/{productId}`                        | ADMIN, SALES_STAFF | `getInventory`       |
| GET    | `/api/inventory/low-stock`                          | ADMIN, SALES_STAFF | `getLowStock`        |
| GET    | `/api/inventory/{productId}/availability?quantity=` | ADMIN, SALES_STAFF | `checkAvailability`  |
| GET    | `/api/inventory/{productId}/movements?page=&size=`  | ADMIN, SALES_STAFF | `getMovements`       |
| POST   | `/api/inventory`                                    | ADMIN              | `createInventory`    |
| POST   | `/api/inventory/{productId}/stock-in`               | ADMIN              | `stockIn`            |
| POST   | `/api/inventory/{productId}/adjust`                 | ADMIN              | `adjustStock`        |
| PATCH  | `/api/inventory/{productId}/reorder-level`          | ADMIN              | `updateReorderLevel` |

## Dependencies

products (names, SKU), reports (inventory report). Used by products (detail), orders (availability) and dashboard (low stock).

## Business rules / edge cases

- Stock is reserved when an order is **confirmed** (movement `SALE`) and returned when it is **cancelled** (`RETURN`), automatically. Never adjust stock from the order screens.
- Inventory responses contain only `productId`: join names from products or the inventory report.
- Max 100,000 units per movement. Adjust below zero → 409 (insufficient stock).
- Creating inventory twice for a product → 409.
- `lowStock` is true when available ≤ reorder level; a LOW_STOCK notification is created by the backend.
