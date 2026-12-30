# Team plan

Nine backend developers build the UI for the modules they wrote. Gulshan is team lead: he owns `core/`, `app/`, docs, config and CI, reviews and merges every PR, and builds **orders** (he owns the order module in the backend).

## 1. Who builds what

| Person         | Module(s)                         | Screens                                                                                                                         | Main endpoints                                                   | Depends on                                          | Others depend on them for                                 |
| -------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------- | --------------------------------------------------------- |
| **Gulshan**    | core, app, docs, CI, `orders`     | shared components, layout, auth plumbing; order list, detail with status buttons, new order                                     | `/api/orders/*`                                                  | **customers + products pickers**, billing, payments | everyone (core); billing, payments, customers (orders)    |
| **Chinmayee**  | `auth`, `staff`, `audit`          | login/logout (done), staff list/create/edit/activate, audit log with filters                                                    | `/api/auth/*`, `/api/admin/sales_staff`, `/api/admin/audit-logs` | none                                                | everyone (login)                                          |
| **Ayush**      | `metal-rates`, `reports`          | rates page (done), delete scheduled rate, date filters, metal value calculator; daily / range / top-product / inventory reports | `/api/metal-rates/*`, `/api/reports/*`                           | none (reports after metal-rates is finished)        | dashboard (rates, daily sales), billing calculator, stock |
| **Satyam**     | `products`                        | list/search, detail (+ stock), create/edit, status, **ProductPicker**                                                           | `/api/products/*`, `/api/inventory/{id}`                         | inventory (stock on detail)                         | **orders** (ProductPicker), inventory (names)             |
| **Karuppaiya** | `customers`                       | list/search, detail (+ orders), create/edit, activate, **CustomerPicker**                                                       | `/api/customers/*`, `/api/orders?customerId=`                    | orders (customer's orders)                          | **orders** (CustomerPicker), billing/payments (names)     |
| **Rohit**      | `inventory`                       | stock overview (low stock), stock card with movements, stock in / adjust / reorder level, availability helper                   | `/api/inventory/*`                                               | products (names), reports (inventory report)        | products (stock on detail), orders, dashboard (low stock) |
| **Pavin**      | `billing`                         | invoice search, detail, create invoice, print, cancel, bill calculator                                                          | `/api/billing/*`                                                 | orders, payments (list on invoice)                  | **payments**, orders (create invoice button)              |
| **Rajan**      | `payments` (+ personal UPI later) | payments list, take payment, confirm/fail/cancel, refund, InvoicePayments; later the personal UPI QR                            | `/api/payments/*` (later `/api/personal-upi/*`)                  | billing, orders                                     | billing, orders (payments on detail)                      |
| **Priyanka**   | `dashboard`, `notifications`      | home dashboard, notification list/detail/manual note                                                                            | `/api/notifications/*` + reports, inventory, metal-rates         | reports, inventory, metal-rates                     | none                                                      |

Full screen lists and acceptance criteria: each module's `README.md`.

## 2. Phases and milestones

The durations below are **suggestions** for planning, not deadlines. Adjust them in the weekly check-in if people are blocked or have other work.

### Phase 0: skeleton (done, Gulshan)

- Toolchain without native binaries, architecture, core components, auth, routing from the registry, CI workflow, unit tests for the core helpers.
- Worked examples: `auth` (form) and `metal-rates` (list + paging + ADMIN modal).
- A stub, typed `api.ts`/`types.ts` and README for every module; docs.
- **Everyone this week:** clone, `npm install`, run against Docker backend, sign in, read ARCHITECTURE.md and both examples. Open a tiny first PR (e.g. fix a typo or add your page header) to practise the flow.

### Phase 1: read-only screens (list + detail), suggested ~1 week

Goal: every module shows real data. No create/edit yet.

- Products list/detail, customers list/detail, orders list/detail (customer shown by id is fine for now), invoice search/detail, payments list, stock overview/card, staff list, audit log, notifications list, dashboard cards.
- Ayush finishes the remaining metal-rates work first, then starts reports.
- Milestone: an ADMIN can click through every menu and see data; SALES_STAFF sees only what they may.

### Phase 2: create / edit / actions, suggested ~1–2 weeks

- Forms: product, customer, staff, metal-rate delete, manual notification, stock actions.
- Actions: order status buttons, create invoice, cancel invoice, take / confirm / fail / cancel payment, refund, activate/deactivate.
- **Pickers delivered at the start of Phase 2** by Satyam (ProductPicker) and Karuppaiya (CustomerPicker), so Gulshan can build "New order". Agree the props with Gulshan during Phase 1.
- Reports (Ayush): daily, range, top products, inventory report.
- Milestone: the full shop flow works by hand: customer → product + stock → order → confirm → invoice → payment → complete → deliver.

### Phase 3: integration, polish, testing, suggested ~1 week

- Cross-module wiring: new order with pickers; order detail ↔ invoice ↔ payments; dashboard quick actions; names instead of ids everywhere (one cached list + lookup map, see ARCHITECTURE.md section 8).
- Cache invalidation across modules (stock after order changes, invoice/order badges after payments).
- Polish: empty states, mobile widths, keyboard use, consistent labels.
- Testing: every person runs the end-to-end flow with both roles; the backend's Postman collection scenarios repeated in the UI; bug bash session.
- Milestone: demo script runs without errors or console warnings.

### Phase 4: demo and deploy, suggested a few days

- Production build with `VITE_API_BASE_URL` pointing at the deployed backend (Railway/Render); host the static `dist/` (e.g. Vercel/Netlify). Backend owner adds the UI URL to `CORS_ALLOWED_ORIGINS` (patterns such as `https://*.vercel.app` already work).
- **SPA rewrite needed:** the app uses browser routes (`/orders/12`), so the host must serve `index.html` for every path, otherwise a refresh or a shared link gives the host's 404. Vercel: `vercel.json` in the repo root already has the rewrite. Netlify: add `public/_redirects` with the line `/* /index.html 200`. Other hosts: configure "fallback to index.html".
- Demo data and a 5-minute demo script; README updated with the live URL.

### Later (after the demo)

- **Personal UPI QR** (`/api/personal-upi`, off by default in the backend): **Rajan**.

### Suggested order (to avoid blocking)

1. **customers** and **products** first (they feed orders); **metal-rates** is already usable.
2. **orders** (Gulshan) list/detail start in Phase 1 with plain ids; "New order" waits for the **CustomerPicker** and **ProductPicker**.
3. **billing** before **payments** (payments need invoices and their totals). Rajan can build the payments list and confirm/fail/cancel in Phase 1/2 while Pavin finishes invoice detail.
4. **reports** (Ayush) after the remaining **metal-rates** work.
5. **dashboard** last-ish (it reuses others' API functions; cards can be built as soon as those APIs exist, which they do already in each `api.ts`).
6. staff, audit, notifications, inventory are independent: any time.

If you are blocked, mock the missing piece with a simple input (e.g. a "customer id" number field) and replace it later; do not wait.

## 3. Responsibilities (RACI-style)

| Activity                                                                          | Responsible                 | Accountable | Consulted                           | Informed |
| --------------------------------------------------------------------------------- | --------------------------- | ----------- | ----------------------------------- | -------- |
| Module screens                                                                    | module owner                | Gulshan     | dependent module owners             | team     |
| `core/`, `app/`, config, CI, dependencies                                         | Gulshan                     | Gulshan     | whoever needs the change            | team     |
| Shared components between modules (pickers, CreateInvoiceButton, InvoicePayments) | providing module owner      | Gulshan     | consuming owner (agree props first) | team     |
| Review of a module's code                                                         | module owner (CODEOWNERS)   | Gulshan     | author                              | team     |
| PR approval and merge to `main`                                                   | Gulshan                     | Gulshan     | module owner, author                | team     |
| Backend API questions / changes                                                   | module owner (backend side) | Gulshan     | UI consumer                         | team     |

Gulshan approves and merges **all** PRs (1 approval + passing CI required). Nobody pushes to `main` directly. For Gulshan's own orders PRs, a teammate (Karuppaiya or Satyam, whose pickers it uses) does the peer review.

## 4. Weekly checklist

Every person, every week:

- [ ] Pull `main`, `npm install`, app runs against the Docker backend.
- [ ] Your board items for this phase are moving; blockers reported in the team chat on day one, not on Friday.
- [ ] At least one PR opened or updated; PRs stay small (one screen or one feature).
- [ ] Reviewed at least one teammate's PR (and every PR that touches your module).
- [ ] `npm run check` and `npm run format:check` pass locally before pushing.
- [ ] Tested your screens as ADMIN and as SALES_STAFF.
- [ ] Module README updated if screens, endpoints or rules changed.

Gulshan, every week:

- [ ] Review/merge queue empty by Friday; `main` builds and CI is green.
- [ ] Phase progress per person checked against this plan; rebalance if someone is blocked.
- [ ] Shared-component requests triaged into `core/ui`.
- [ ] Backend API changes communicated to the affected UI owner (and `docs/BACKEND-API-REFERENCE.md` refreshed).
