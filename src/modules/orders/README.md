# Module: orders

**Owner:** Gulshan · **Status:** stub · **Routes:** `/orders` now; add `/orders/new`, `/orders/:id`

## Screens to build

1. **Order list**: paged (`getOrders`), filters status (`ORDER_STATUSES`) and customer, columns order number, customer name, status badge, payment status badge, total, created. Row → detail. Search by order number (`getOrderByNumber`).
2. **Order detail**: header (number, customer, created by/at), items table (SKU, name, qty, net weight, rate/g, metal value, making charge, line total), totals (subtotal, discount, tax % and amount, total) **exactly as the server returned them**, status + payment status badges.
   - **Status buttons**: only `ORDER_STATUS_TRANSITIONS[order.orderStatus]` (from `core/types/enums`). Cancel / Reject use a red `ConfirmDialog`.
   - "Create invoice" when status is CONFIRMED or READY_FOR_BILLING and no active invoice (billing module), "View invoice" otherwise; "Take payment" link (payments module).
3. **New order**: CustomerPicker (customers module) + ProductPicker (products module) with quantities, optional discount amount, then `createOrder`. After success navigate to the detail page and show the **server's** totals.

Acceptance: never compute prices in the browser; buttons match the transition table for every status; a 409 on confirm (not enough stock) and a 400 on cancel (paid invoice) show the server message; payment status is display-only.

## Endpoints

| Method | Path                                          | Role               | Function                                                                         |
| ------ | --------------------------------------------- | ------------------ | -------------------------------------------------------------------------------- |
| GET    | `/api/orders?customerId=&status=&page=&size=` | ADMIN, SALES_STAFF | `getOrders`                                                                      |
| GET    | `/api/orders/{id}`                            | ADMIN, SALES_STAFF | `getOrder`                                                                       |
| GET    | `/api/orders/number/{orderNumber}`            | ADMIN, SALES_STAFF | `getOrderByNumber`                                                               |
| POST   | `/api/orders`                                 | ADMIN, SALES_STAFF | `createOrder`                                                                    |
| PATCH  | `/api/orders/{id}/status`                     | ADMIN, SALES_STAFF | `updateOrderStatus`                                                              |
| PATCH  | `/api/orders/{id}/payment-status`             | ADMIN              | `overridePaymentStatus` (manual override, usually not needed; hide behind ADMIN) |

## Status flow

```
PENDING            → CONFIRMED | REJECTED | CANCELLED
CONFIRMED          → IN_PROGRESS | CANCELLED
IN_PROGRESS        → READY_FOR_BILLING | CANCELLED
READY_FOR_BILLING  → COMPLETED | CANCELLED
COMPLETED          → DELIVERED
DELIVERED, CANCELLED, REJECTED → final
```

## Dependencies

customers (CustomerPicker, names), products (ProductPicker), inventory (optional availability check), billing (create/view invoice), payments (take payment). Build list + detail first with ids; plug in the pickers when Karuppaiya and Satyam deliver them.

## Business rules / edge cases

- Send only `{ customerId, discountAmount?, items: [{ productId, quantity }] }`. 1–50 items, quantity 1–1000.
- New order form: build the item rows with `useFieldArray` named `items` (see ARCHITECTURE.md, "Field-array form"). The server reports row errors as `items[0].quantity`; `applyFieldErrors(error, setError, getValues())` maps them to `items.0.quantity` so they appear under the right row. A key like `items` (list size) lands on the array itself: show `errors.items?.message` (or `errors.items?.root?.message`) above the rows.
- Confirming reserves stock (409 if not enough). Cancelling returns stock and cancels an unpaid invoice; with a PAID invoice → 400 "Refund the payment first".
- After a status change invalidate `orderKeys.all` and `inventoryKeys.all` (stock changed) and `invoiceKeys.all` (cancel).
- A product's price uses the metal rate at creation time; the detail page shows `ratePerGram` per line.
