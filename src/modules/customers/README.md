# Module: customers

**Owner:** Karuppaiya · **Status:** stub · **Routes:** `/customers` now; add `/customers/new`, `/customers/:id`, `/customers/:id/edit`

## Screens to build

1. **Customer list**: `getCustomers()` returns a plain array (no server paging/search). Search by name / phone / email in the browser, then `paginateArray(filtered, page, 20)`. Columns: name, phone, email, active badge, created date. Toggle "show inactive".
2. **Customer detail**: contact info + their orders (`orders.getOrders({ customerId })`, paged) with links to order detail.
3. **Create / edit form** (ADMIN, SALES_STAFF): name ≤ 100, phone exactly 10 digits, email valid ≤ 150, address ≤ 255 — all required. Map server `fieldErrors`; show 409 (duplicate phone/email) next to the right field or as a toast.
4. **Activate / deactivate** (ADMIN only) with `ConfirmDialog`.
5. **CustomerPicker component** (exported for orders): type-ahead over active customers showing name + phone, plus a "New customer" shortcut that opens the create form in a modal and returns the new customer. Agree the props with Gulshan (orders) early.

Acceptance: SALES_STAFF can create/edit but does not see activate/deactivate; list stays responsive with a few hundred customers.

## Endpoints

| Method | Path                             | Role               | Function                   |
| ------ | -------------------------------- | ------------------ | -------------------------- |
| GET    | `/api/customers`                 | ADMIN, SALES_STAFF | `getCustomers`             |
| GET    | `/api/customers/{id}`            | ADMIN, SALES_STAFF | `getCustomer`              |
| POST   | `/api/customers`                 | ADMIN, SALES_STAFF | `createCustomer`           |
| PUT    | `/api/customers/{id}`            | ADMIN, SALES_STAFF | `updateCustomer`           |
| PATCH  | `/api/customers/{id}/deactivate` | ADMIN              | `deactivateCustomer` (204) |
| PATCH  | `/api/customers/{id}/activate`   | ADMIN              | `activateCustomer` (204)   |

## Dependencies

Uses orders (customer's orders). **Orders depends on you** (CustomerPicker): build list + form + picker first.

## Business rules / edge cases

- Phone and email are unique → 409 on duplicates.
- Activate/deactivate return 204 with no body: invalidate `customerKeys.all` to refetch.
- Deactivated customers should not appear in the order picker.
- Orders store only `customerId`: other modules show the name by fetching the customer (cache with `customerKeys.detail(id)`).
