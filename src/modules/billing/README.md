# Module: billing (invoices)

**Owner:** Pavin · **Status:** stub · **Routes:** `/invoices` now; add `/invoices/:id`, `/billing/calculator`

## Screens to build

1. **Invoices page**: there is no "list all invoices" endpoint. Offer (a) search by invoice number (`getInvoiceByNumber`) and (b) invoices of an order (`getInvoicesForOrder(orderId)`, e.g. from an order number search).
2. **Invoice detail**: invoice number, status badge, customer block (name/phone/email/address copied onto the invoice), items, subtotal / discount / taxable / tax / grand total, payments of this invoice (payments module) with balance due.
3. **Create invoice** action: a button component `CreateInvoiceButton({ orderId })` exported for the order detail page. Calls `createInvoice(orderId)`; on success navigate to the invoice.
4. **Print**: `getInvoicePrintUrl(id)` fetches the HTML with the token and returns a Blob URL; show it in an `<iframe>` with a "Print" button (`iframe.contentWindow.print()`) or open it in a new tab. Revoke the URL on unmount. (A plain link to `/print` does not work: it cannot send the Bearer token.)
5. **Cancel invoice** (ADMIN): `updateInvoiceStatus(id, 'CANCELLED')` with confirmation; hidden when PAID.
6. **Bill calculator** (what-if): rows of net weight, rate/g (prefill from current rates), making charge type/value; discount type (`DISCOUNT_TYPES`) and value; shows server results from `calculateBill`.

Acceptance: invoice totals shown exactly as returned; 400 (order not in CONFIRMED / READY_FOR_BILLING) and 409 (already has an active invoice) show clear messages; print preview works for both roles.

## Endpoints

| Method | Path                                              | Role               | Function                    |
| ------ | ------------------------------------------------- | ------------------ | --------------------------- |
| POST   | `/api/billing/invoices`                           | ADMIN, SALES_STAFF | `createInvoice`             |
| GET    | `/api/billing/invoices/{id}`                      | ADMIN, SALES_STAFF | `getInvoice`                |
| GET    | `/api/billing/invoices/by-number/{invoiceNumber}` | ADMIN, SALES_STAFF | `getInvoiceByNumber`        |
| GET    | `/api/billing/invoices?orderId=`                  | ADMIN, SALES_STAFF | `getInvoicesForOrder`       |
| PATCH  | `/api/billing/invoices/{id}/status`               | ADMIN              | `updateInvoiceStatus`       |
| GET    | `/api/billing/invoices/{id}/print`                | ADMIN, SALES_STAFF | `getInvoicePrintUrl` (HTML) |
| POST   | `/api/billing/calculate`                          | ADMIN, SALES_STAFF | `calculateBill`             |

## Dependencies

orders (order must exist and be CONFIRMED / READY_FOR_BILLING), payments (payments list + balance on the invoice). **Payments depends on you**: deliver invoice detail early.

## Business rules / edge cases

- Body of create is only `{ orderId }`; customer, items and amounts are copied from the order.
- One active invoice per order → 409 on a second.
- A PAID invoice cannot be cancelled (refund first). After a partial refund a PAID invoice returns to GENERATED.
- Cancelling the order cancels its unpaid invoice automatically: invalidate `invoiceKeys.all` after order status changes.
- Bill calculator form: rows via `useFieldArray` named `items` (see ARCHITECTURE.md, "Field-array form"). The server reports row errors as `items[0].netWeight`; `applyFieldErrors(error, setError, getValues())` maps them to `items.0.netWeight`. If it returns false, show the error message (e.g. via `useApiMutation`'s toast).
- Print errors (403 / 404) arrive as a Blob; `core/api/client.ts` turns them back into the normal error JSON, so `getErrorMessage(error)` shows the server's message.
