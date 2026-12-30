# Module: payments

**Owner:** Rajan · **Status:** stub · **Routes:** `/payments` now; add `/payments/new?orderId=` and `/payments/:id` as needed

## Screens to build

1. **Payments list**: tabs "Pending" (`getPendingPayments`) and "All" (`getPayments`), plain arrays → filter by status/method in the browser and `paginateArray`. Columns: id, invoice, amount, refunded, method, status badge, reference, date, created by.
2. **Take payment** (form, from order or invoice detail): amount, method (`PAYMENT_METHODS`), external reference (≤ 100; ask for it for UPI / CARD / BANK_TRANSFER). Creates a PENDING payment.
   - **Amount prefill (UI convenience only):** use the same rule the backend uses to reject overpayment (`PaymentService`, `RESERVED_STATUSES`):
     `outstanding = invoice.grandTotal − Σ (amount − refundedAmount)` over this invoice's payments whose status is **PENDING, COMPLETED or PARTIALLY_REFUNDED**.
     Pending payments count too, so two people cannot collect the same rupee twice. FAILED / CANCELLED / REFUNDED payments do not count.
   - Or simply leave the amount empty and show the server's 400 message ("Payment exceeds the outstanding invoice amount: …", which contains the allowed amount).
   - The server is the authority: never trust a client-side balance, always let `createPayment` validate.
   - Only offer "Take payment" when the invoice is **GENERATED** and the order is open for collection (see rules below); otherwise hide or disable the button and explain why.
3. **Confirm / fail / cancel** buttons on PENDING payments (with ConfirmDialog for fail/cancel). Confirm is the step that actually counts the money.
4. **InvoicePayments component** (exported for billing and orders): payments of one invoice + paid / balance summary.
5. **Refund** (ADMIN only): amount (≤ amount − refundedAmount) and reason (required).

Acceptance: overpayment (400) shows the server message; after confirm/refund the order and invoice badges update (invalidate `paymentKeys.all`, `orderKeys.all`, `invoiceKeys.all`); SALES_STAFF never sees Refund.

## Endpoints

| Method | Path                                | Role               | Function                |
| ------ | ----------------------------------- | ------------------ | ----------------------- |
| POST   | `/api/payments`                     | ADMIN, SALES_STAFF | `createPayment`         |
| POST   | `/api/payments/{id}/confirm`        | ADMIN, SALES_STAFF | `confirmPayment`        |
| POST   | `/api/payments/{id}/fail`           | ADMIN, SALES_STAFF | `failPayment`           |
| POST   | `/api/payments/{id}/cancel`         | ADMIN, SALES_STAFF | `cancelPayment`         |
| POST   | `/api/payments/{id}/refund`         | ADMIN              | `refundPayment`         |
| GET    | `/api/payments`                     | ADMIN, SALES_STAFF | `getPayments`           |
| GET    | `/api/payments/pending`             | ADMIN, SALES_STAFF | `getPendingPayments`    |
| GET    | `/api/payments/{id}`                | ADMIN, SALES_STAFF | `getPayment`            |
| GET    | `/api/payments/invoice/{invoiceId}` | ADMIN, SALES_STAFF | `getPaymentsForInvoice` |

## Dependencies

billing (invoice must exist; grand total for balance), orders (create uses `orderId`). Build after Pavin's invoice detail is usable.

## Business rules / edge cases

- The order must have an active invoice before a payment can be created, and that invoice must be **GENERATED**. A PAID or CANCELLED invoice → 400 ("Payments are accepted only for GENERATED invoices; …").
- The order must be open for collection: an order that is **CANCELLED** or **REJECTED**, or whose payment status is **REFUNDED**, → 400 "This order is closed for collections" (`OrderPaymentStatusAdapter.closedForCollection`).
- Part payments are allowed; the order/invoice move to PARTIALLY_PAID then PAID automatically after **confirm**.
- Overpayment → 400 (see the outstanding rule above; pending payments are included). Amount ≥ 0.01 with 2 decimals.
- Refund → PARTIALLY_REFUNDED or REFUNDED; a PAID invoice drops back to GENERATED if it becomes under-paid.
- Skip the UPI QR (`/api/personal-upi`, off by default) and the online gateway (off) for now.
