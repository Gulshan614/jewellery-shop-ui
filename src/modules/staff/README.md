# Module: staff (sales staff administration)

**Owner:** Chinmayee · **Status:** stub · **Route:** `/staff` (ADMIN only)

## Screens to build

1. **Staff list**: paged (`getSalesStaff`), sort by id / name / email (`sortBy`, `direction`), columns name, email, role, active badge.
2. **Create staff** (modal): name ≤ 100, email valid ≤ 150, password 12–72 characters (with a show/hide toggle). 409 duplicate email → show on the email field.
3. **Edit staff** (modal): name and email only (no password change endpoint).
4. **Activate / deactivate** with `ConfirmDialog`. A deactivated user gets 403 at login.

Acceptance: only ADMIN can open the page (route already gated); list refreshes after every change (`invalidate: [staffKeys.all]`); server `fieldErrors` appear under fields.

## Endpoints

| Method | Path                                                    | Role  | Function              |
| ------ | ------------------------------------------------------- | ----- | --------------------- |
| POST   | `/api/admin/sales_staff`                                | ADMIN | `createSalesStaff`    |
| GET    | `/api/admin/sales_staff?page=&size=&sortBy=&direction=` | ADMIN | `getSalesStaff`       |
| GET    | `/api/admin/sales_staff/{id}`                           | ADMIN | `getSalesStaffMember` |
| PUT    | `/api/admin/sales_staff/{id}`                           | ADMIN | `updateSalesStaff`    |
| PATCH  | `/api/admin/sales_staff/{id}/status`                    | ADMIN | `setSalesStaffActive` |

## Dependencies

None. Changes appear in the audit log (SALES_STAFF_CREATED / UPDATED / ACTIVATED / DEACTIVATED).

## Edge cases

- Note the underscore in the URL: `/api/admin/sales_staff`.
- Never log or keep the password in state after submit (reset the form).
