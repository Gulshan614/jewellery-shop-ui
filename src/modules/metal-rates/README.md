# Module: metal-rates (gold & metal rates)

**Owner:** Ayush · **Status:** list page built (worked example 2) · **Route:** `/metal-rates` (everyone)

This page is the reference for "a list page with a query, a paged table, role gating and a create form in a modal". Copy its structure.

| File                              | Shows how to                                                                                          |
| --------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `api.ts`                          | query keys (`metalRateKeys`), typed API functions, `toPaged`                                          |
| `components/CurrentRateCards.tsx` | `useQuery` + loading / empty / error states                                                           |
| `components/RateHistoryTable.tsx` | paged query with filters, `keepPreviousData`, `<Table>`, `<Pagination>`                               |
| `components/AddRateModal.tsx`     | ADMIN form in `<Modal>`, zod with string inputs, `useApiMutation`, invalidation, server `fieldErrors` |
| `pages/MetalRatesPage.tsx`        | composing it all, `<AdminOnly>`                                                                       |

## Screens

1. **Rates page** (done): current rate cards, history table with metal/purity filters and paging, ADMIN "Add rate" modal.
2. **To build (Ayush):**
   - Delete a _scheduled_ (future) rate, ADMIN only: a delete icon on history rows whose `effectiveFrom` is in the future, with `ConfirmDialog`. Acceptance: button only on future rows and only for ADMIN; after delete the table refreshes; past rates never show the button.
   - Date range filter (`from` / `to`) on the history table.
   - Metal value calculator (any role): metal + purity + net weight (+ optional time) → `POST /api/metal-rates/metal-value`; show rate used and value.
   - Optional: small rate trend chart (needs a chart library, agree with Gulshan first).

## Endpoints

| Method | Path                                                                | Role  | Function              |
| ------ | ------------------------------------------------------------------- | ----- | --------------------- |
| GET    | `/api/metal-rates/current/all`                                      | any   | `getCurrentRates`     |
| GET    | `/api/metal-rates/current?metalType=&purity=`                       | any   | `getCurrentRate`      |
| GET    | `/api/metal-rates/applicable?metalType=&purity=&at=`                | any   | `getApplicableRate`   |
| GET    | `/api/metal-rates/history?metalType=&purity=&from=&to=&page=&size=` | any   | `getRateHistory`      |
| GET    | `/api/metal-rates/{id}`                                             | any   | `getRate`             |
| POST   | `/api/metal-rates`                                                  | ADMIN | `createMetalRate`     |
| POST   | `/api/metal-rates/metal-value`                                      | any   | `calculateMetalValue` |
| DELETE | `/api/metal-rates/{id}`                                             | ADMIN | `deleteScheduledRate` |

## Business rules / edge cases

- Purity must match the metal: GOLD → 18K/22K/24K, SILVER → Silver 925, PLATINUM → Platinum 950 (`PURITIES_BY_METAL`). Wrong pair → 400.
- `effectiveFrom` empty = now. More than 5 minutes in the past → 400 ("cannot be in the past"). A future time _schedules_ the rate.
- Same metal + purity + effectiveFrom already exists → 409.
- Rate > 0, max 10 digits + 2 decimals; remarks ≤ 255.
- History page size max 100. History response has no `first`/`last` (handled by `toPaged`).
- Order prices use the rate in force when the order is created: adding a rate does not change existing orders.

## Used by

Dashboard (current rates strip), orders (indirectly, server side).
