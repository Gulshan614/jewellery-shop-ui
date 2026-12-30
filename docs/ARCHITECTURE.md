# Architecture

A guide for Java developers new to React. If you know Spring Boot, many ideas map directly; comparisons are given where they help.

## 1. Big picture

```
Browser
  └─ React app (this repo)
       page component  ──calls──▶  module api.ts  ──uses──▶  core/api/client.ts (axios)
            ▲                                                         │  adds "Authorization: Bearer <token>"
            │ data / loading / error via TanStack Query               ▼
            └──────────────────────────────────────────────  /api/...  ──▶  Vite proxy (dev)  ──▶  Spring Boot :8080
```

| React side                     | Spring analogy                                      |
| ------------------------------ | --------------------------------------------------- |
| `modules/<x>/`                 | a backend module package (`controller/dto/service`) |
| page component (`pages/*.tsx`) | controller + view                                   |
| `api.ts`                       | a Feign client / `RestTemplate` wrapper             |
| `types.ts`                     | DTO records                                         |
| TanStack Query cache           | a read-through cache in front of the service        |
| `core/`                        | the `common` package                                |
| `modules/registry.ts`          | component scanning, made explicit                   |

## 2. Folder structure and layers

```
src/
  app/          wiring only: main.tsx (entry), App.tsx, providers.tsx, router.tsx
  core/         shared, module-independent code (owner: Gulshan)
    api/        client.ts, errors.ts, paging.ts
    auth/       session.ts, AuthContext.tsx, guards.tsx
    layout/     AppLayout, PageHeader, StatusPages (403/404)
    ui/         generic components (no business logic)
    types/      enums.ts, common.ts, module.ts
    utils/      format.ts, useApiMutation.ts, useDebouncedValue.ts, cn.ts
  modules/
    registry.ts
    <module>/
      index.ts        ModuleDefinition: id, title, owner, navItems, routes
      api.ts          query keys + one function per endpoint
      types.ts        DTOs for this module
      pages/          one component per route (default export)
      components/     pieces used by the pages (and exported pickers for other modules)
      README.md       owner, screens, endpoints, rules
```

**Dependency rules**

- `core` never imports from `modules`.
- A module may import another module's `api.ts`, `types.ts` and explicitly shared components (e.g. `CustomerPicker`). Never reach into another module's `pages/`.
- Only `api.ts` files import `apiClient`. Pages and components never import `axios` (ESLint blocks it).

## 3. Routing and the module registry

Every module exports a `ModuleDefinition` from its `index.ts`:

```ts
export const ordersModule: ModuleDefinition = {
  id: 'orders',
  title: 'Orders',
  owner: 'Gulshan',
  navItems: [{ to: '/orders', label: 'Orders', icon: ShoppingBag }],
  routes: [
    { path: 'orders', page: lazy(() => import('./pages/OrdersPage')) },
    { path: 'orders/new', page: lazy(() => import('./pages/NewOrderPage')) },
    { path: 'orders/:id', page: lazy(() => import('./pages/OrderDetailPage')) },
  ],
};

// An ADMIN-only page (reports): `roles` on the route only. The nav item inherits it.
export const reportsModule: ModuleDefinition = {
  id: 'reports',
  title: 'Reports',
  owner: 'Ayush',
  navItems: [{ to: '/reports', label: 'Reports', icon: ChartColumn }],
  routes: [{ path: 'reports', page: lazy(() => import('./pages/ReportsPage')), roles: ['ADMIN'] }],
};
```

Routes are **pages** (something the user navigates to). API endpoints such as `PATCH /api/orders/{id}/payment-status` are not routes: they are functions in `api.ts`, called from a button on a page.

`src/modules/registry.ts` lists all modules. `src/app/router.tsx` turns every `ModuleRoute` into a React Router `RouteObject`:

- inside `RequireAuth` (must be signed in, otherwise redirect to `/login`),
- inside `AppLayout` (sidebar + top bar),
- wrapped in `RequireRole` when `roles` is set (others see a "Not allowed" page),
- lazily loaded (each page is its own JS file; `Suspense` shows a spinner meanwhile).

The sidebar shows every `navItem` the user's role allows, in registry order. A nav item without its own `roles` takes the `roles` of the route it links to (`to` = `'/' + path`), so an ADMIN-only page is declared once, on the route. Set `roles` on a nav item only to hide the link from more roles than the route does. `publicRoutes` (only `/login`) skip auth and layout. `/` redirects to `/dashboard`; unknown paths show a 404 page.

Read route params with `useParams()`, query strings with `useSearchParams()`, navigate with `useNavigate()` or `<Link to="/orders/12">`.

## 4. Auth and roles

- **Login** (`modules/auth`): `POST /api/auth/login` → `useAuth().signIn(response)`. The session (token, user id, name, email, role, expiry from the JWT `exp` claim) is kept in `sessionStorage`: per tab, survives refresh, cleared when the tab closes. Opening a link in a **new tab** asks for login again.
- **Every request** gets `Authorization: Bearer <token>` from `core/api/client.ts`.
- **Session end**:
  - `401` from any endpoint except login/logout, but **only if the request carried the current session's token**. A slow request sent with an older token (before a re-login) cannot sign out the new session.
  - JWT expiry (timer, and a check when the tab becomes visible again).
  - "Sign out" (`POST /api/auth/logout`, revokes the token). If the token had already expired the call is skipped; either way it is a silent sign-out, never a "session expired" toast.
  - The query cache is cleared and `RequireAuth` sends the user to `/login`.
- **Return page after login**: after an **expiry** only the **same user** is sent back to the page they were on (anyone else starts at the dashboard, so they never land on the previous user's page). After an explicit **sign-out** there is no return page. A deep link opened with no session in the tab returns whoever signs in.
- **Roles** (`ADMIN`, `SALES_STAFF`):
  - whole page: `roles: ['ADMIN']` on the route (the nav item inherits it, see section 3);
  - part of a page: `<AdminOnly>…</AdminOnly>` or `<Can roles={['ADMIN']}>…</Can>`;
  - in logic: `const isAdmin = useHasRole('ADMIN')`.
- The backend enforces roles anyway (403). Hiding is for usability, not security: never call an ADMIN-only endpoint for SALES_STAFF.

## 5. Server state with TanStack Query

Do not store backend data in `useState`. Use TanStack Query: it fetches, caches, deduplicates, retries and refetches for you.

### Reading (queries)

```tsx
const { data, isPending, isError, error, refetch } = useQuery({
  queryKey: orderKeys.detail(id),
  queryFn: () => getOrder(id),
});
if (isPending) return <LoadingBlock />;
if (isError) return <ErrorState error={error} onRetry={() => refetch()} />;
return <OrderView order={data} />;
```

For paged lists add `placeholderData: keepPreviousData` so the old page stays visible while the next loads (see `RateHistoryTable.tsx`). For dependent queries use `enabled: !!orderId`.

### Query key convention

Each module's `api.ts` exports a key factory. Every key starts with the module name, so one prefix refreshes the whole module:

```ts
export const orderKeys = {
  all: ['orders'] as const,
  list: (params: OrderSearchParams) => [...orderKeys.all, 'list', params] as const,
  detail: (id: number) => [...orderKeys.all, 'detail', id] as const,
};
```

Put **all** inputs of the request (filters, page, size) into the key: when they change, the query refetches automatically.

### Writing (mutations)

Use `useApiMutation` (core/utils) for every POST/PUT/PATCH/DELETE. It shows a success toast, shows the backend's error message as a toast, and invalidates the keys you list:

```tsx
const confirm = useApiMutation((id: number) => updateOrderStatus(id, 'CONFIRMED'), {
  successMessage: 'Order confirmed',
  invalidate: [orderKeys.all, inventoryKeys.all, invoiceKeys.all], // everything that may have changed
});
<Button loading={confirm.isPending} onClick={() => confirm.mutate(order.id)}>
  Confirm
</Button>;
```

Cross-module effects matter: confirming an order changes stock; cancelling changes stock and invoices; confirming a payment changes the order and the invoice. Invalidate those modules' keys too.

Defaults (in `app/providers.tsx`): data is fresh for 30 s, no refetch on window focus, 4xx errors are not retried, mutations never retry.

## 6. Forms: react-hook-form + zod + server errors

Pattern (see `LoginPage.tsx` and `AddRateModal.tsx`):

1. A **zod schema** describes the rules (like Bean Validation annotations). Mirror the backend constraints from the DTO / API reference; the server remains the authority.
2. `useForm({ resolver: zodResolver(schema), defaultValues })` manages state and errors.
3. Inputs: `<Input label="Name" error={errors.name?.message} {...register('name')} />`.
4. Numbers: HTML inputs give strings. Use `z.coerce.number<string>()` and type the form as `useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>` (see `AddRateModal.tsx`).
5. Submit through `useApiMutation`; in `onError` call `applyFieldErrors(error, setError, getValues())` so the backend's `fieldErrors` show under the matching fields. **Name form fields exactly like the request DTO fields** so this works.
   - The third argument is the list of the form's fields: `getValues()` (its top-level keys; give every field a default value) or an explicit list such as `['email', 'password']`.
   - It returns `true` only if at least one key matched a form field. If it returns `false`, the user would see nothing under the inputs, so show `message`: either keep `useApiMutation`'s default error toast (as `AddRateModal` does) or set an inline error (as `LoginPage` does).
   - **Nested keys**: for list fields the backend sends `items[0].quantity`; `applyFieldErrors` converts that to react-hook-form's `items.0.quantity` (field arrays, see section 13). Constraint violations on query/path parameters arrive as `methodName.param` (e.g. `getByRecipient.email`): they match no form field, so the function returns `false` and you show the message.
6. Reset the form on success (`reset()`), close the modal, invalidate queries.

## 7. Errors and toasts

- Backend errors look like `{ timestamp, status, error, message, path, fieldErrors }`. `parseApiError(error)` turns anything thrown into `{ status, message, fieldErrors }`; `getErrorMessage(error)` gives just the message. Network failures become "Cannot reach the server…".
- Queries: render `<ErrorState error={error} onRetry={refetch} />` in place of the content.
- Mutations: `useApiMutation` toasts automatically (`errorToast: false` to handle it yourself, e.g. inline in a form).
- 401 is global (sign-out + one toast). 403: hide the action instead. 404 on detail pages: show a "not found" `ErrorState`. 409: show `message`, it explains the conflict (duplicate, not enough stock).
- Toasts: `import toast from 'react-hot-toast'`, `toast.success('Saved')`, `toast.error('…')`. Use them for results of actions, not for validation errors.

## 8. Paging: one shape everywhere

The backend returns lists in four shapes (see the comment in `core/api/paging.ts`). For **server-paged** endpoints (orders, products, stock movements, metal-rate history, audit log, ...) `api.ts` returns `Paged<T>`:

```ts
const { data } = await apiClient.get('/api/orders', { params });
return toPaged<Order>(data);
```

`Paged<T>` = `{ content, page, size, totalElements, totalPages, first, last }`, page is zero-based. `<Pagination data={paged} onPageChange={setPage} />` renders the controls.

Some endpoints return a **plain array** (customers, payments, notifications, low stock, invoices by order). Their `api.ts` function returns `T[]`; the **page** filters/sorts the array and pages it in the browser with `paginateArray`:

```tsx
const [page, setPage] = useState(0);
const { data: customers = [] } = useQuery({ queryKey: customerKeys.list(), queryFn: getCustomers });
const filtered = customers.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));
const paged = paginateArray(filtered, page, 20);
// <Table rows={paged.content} ... />  <Pagination data={paged} onPageChange={setPage} />
```

### Customer (or product) names in lists

Orders, invoices and payments carry only `customerId`. Never fetch one customer per table row. Fetch the whole list once (it is cached and shared by every page that uses the same query key) and build a lookup map:

```tsx
const { data: customers = [] } = useQuery({ queryKey: customerKeys.list(), queryFn: getCustomers });
const customerName = useMemo(() => new Map(customers.map((c) => [c.id, c.name])), [customers]);
// in a column: customerName.get(order.customerId) ?? `#${order.customerId}`
```

## 9. Formatting and enums

- Money: `formatINR(146775)` → `₹1,46,775.00`. Weights: `formatWeight(9.5)` → `9.500 g`. Dates: `formatDate`, `formatDateTime`. Sending dates: `toLocalDateTime(input)`, `todayLocalDate()`.
- Never calculate prices, tax or totals in the browser: show what the server returns. Never trust a client-side balance; the server validates (see section 14).
- Enums live only in `core/types/enums.ts` (values copied from the API reference). Display with `label(value)`, build selects with `enumOptions(ORDER_STATUSES)`, status colours with `<StatusBadge status={…} />`. Order status buttons come from `ORDER_STATUS_TRANSITIONS`.

## 10. Styling rules

- Tailwind utility classes only; no CSS files per component, no inline `style`.
- Use the theme tokens: `brand-*` (maroon: primary actions, active nav), `gold-*` (sparing highlights), `stone-*` (text, borders, neutral), `surface` (page background), plus `red`/`emerald`/`amber`/`sky` for status.
- Reuse `core/ui` components before writing new markup. If you need a generic component that does not exist, propose it to Gulshan for `core/ui` instead of copying it into several modules.
- Write full class names (`'bg-red-50'`, never `'bg-' + color`) so Tailwind keeps them.
- Every page must work at phone width (≈375 px): use `sm:`/`md:`/`lg:` prefixes, tables scroll horizontally.

## 11. Naming conventions

| Thing                 | Convention                                          | Example                                         |
| --------------------- | --------------------------------------------------- | ----------------------------------------------- |
| Component file / name | PascalCase, one component per file                  | `OrderDetailPage.tsx`, `CustomerPicker.tsx`     |
| Page component        | `<Thing>Page`, default export                       | `export default function OrdersPage()`          |
| Other components      | named export                                        | `export function OrderItemsTable()`             |
| Hooks                 | `useX`                                              | `useOrderActions`                               |
| API functions         | verb + noun                                         | `getOrders`, `createOrder`, `updateOrderStatus` |
| Query keys            | `<module>Keys`                                      | `orderKeys.detail(id)`                          |
| Types                 | PascalCase, same name as backend DTO where possible | `Order`, `CreateOrderRequest`                   |
| Constants             | UPPER_SNAKE_CASE                                    | `PAGE_SIZE`                                     |
| Routes                | kebab-case, plural nouns                            | `/metal-rates`, `/orders/:id`                   |
| Imports               | `@/` alias for `src`                                | `import { Button } from '@/core/ui'`            |

## 12. How to add a new page in your module (step by step)

Example: order detail page for `/orders/:id`.

1. **Types**: make sure the DTOs exist in `modules/orders/types.ts` (they do for every module; adjust if Swagger shows differences).
2. **API**: check `modules/orders/api.ts` has the function (`getOrder`) and a query key (`orderKeys.detail`).
3. **Page**: create `modules/orders/pages/OrderDetailPage.tsx`:
   ```tsx
   export default function OrderDetailPage() {
     const id = Number(useParams().id); // NaN for /orders/abc
     const validId = Number.isInteger(id) && id > 0;
     const { data, isPending, isError, error, refetch } = useQuery({
       queryKey: orderKeys.detail(id),
       queryFn: () => getOrder(id),
       enabled: validId, // never call /api/orders/NaN
     });
     if (!validId) return <NotFoundPage />;
     if (isPending) return <LoadingBlock />;
     if (isError) return <ErrorState error={error} onRetry={() => refetch()} />;
     return (
       <>
         <PageHeader
           title={`Order ${data.orderNumber}`}
           actions={<StatusBadge status={data.orderStatus} />}
         />
         {/* sections, tables, action buttons */}
       </>
     );
   }
   ```
4. **Route**: add it in `modules/orders/index.ts`: `{ path: 'orders/:id', page: lazy(() => import('./pages/OrderDetailPage')) }` (+ `roles` if ADMIN-only). Add a `navItem` only for top-level pages.
5. **Link to it** from the list: ``onRowClick={(o) => navigate(`/orders/${o.id}`)}``.
6. **States**: loading, empty, error, and both roles. Check the browser console is clean.
7. Run `npm run check`, take screenshots, open a PR (see CONTRIBUTING.md).

## 13. Worked snippets for the hardest screens

"New order" (orders) and the bill calculator (billing) are the most complex screens: a detail page with actions, and a form with a variable number of rows. These snippets show the shape; adapt names to your DTOs.

### Detail page with an action button

```tsx
export default function OrderDetailPage() {
  const id = Number(useParams().id);
  const validId = Number.isInteger(id) && id > 0;
  const order = useQuery({ queryKey: orderKeys.detail(id), queryFn: () => getOrder(id), enabled: validId });
  const [nextStatus, setNextStatus] = useState<OrderStatus | null>(null);

  const changeStatus = useApiMutation((status: OrderStatus) => updateOrderStatus(id, status), {
    successMessage: (o) => `Order is now ${label(o.orderStatus)}`,
    invalidate: [orderKeys.all, inventoryKeys.all, invoiceKeys.all], // stock and invoices change too
    onSuccess: () => setNextStatus(null),
  });

  if (!validId) return <NotFoundPage />;
  if (order.isPending) return <LoadingBlock />;
  if (order.isError) return <ErrorState error={order.error} onRetry={() => order.refetch()} />;
  const o = order.data;

  return (
    <>
      <PageHeader title={`Order ${o.orderNumber}`} actions={<StatusBadge status={o.orderStatus} />} />
      <div className="flex flex-wrap gap-2">
        {ORDER_STATUS_TRANSITIONS[o.orderStatus].map((status) => (
          <Button key={status} variant="secondary" onClick={() => setNextStatus(status)}>
            {label(status)}
          </Button>
        ))}
      </div>
      {/* items table and server totals: formatINR(o.totalAmount) etc., never recalculated */}
      <ConfirmDialog
        open={nextStatus !== null}
        title={`Change status to ${nextStatus ? label(nextStatus) : ''}?`}
        message="Stock and invoices are updated by the server."
        danger={nextStatus === 'CANCELLED' || nextStatus === 'REJECTED'}
        loading={changeStatus.isPending}
        onConfirm={() => nextStatus && changeStatus.mutate(nextStatus)}
        onCancel={() => setNextStatus(null)}
      />
    </>
  );
}
```

### Form with rows: `useFieldArray`

```tsx
const schema = z.object({
  customerId: z.coerce.number<string>().int().positive('Pick a customer'),
  discountAmount: z.coerce.number<string>().min(0).optional(),
  items: z
    .array(
      z.object({
        productId: z.coerce.number<string>().int().positive('Pick a product'),
        quantity: z.coerce.number<string>().int().min(1).max(1000),
      }),
    )
    .min(1, 'Add at least one item')
    .max(50, 'At most 50 items'),
});
type FormInput = z.input<typeof schema>;
type FormOutput = z.output<typeof schema>;

function NewOrderForm() {
  const navigate = useNavigate();
  const {
    register,
    control,
    handleSubmit,
    setError,
    getValues,
    formState: { errors },
  } = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(schema),
    defaultValues: { customerId: '', discountAmount: '', items: [{ productId: '', quantity: '1' }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  const create = useApiMutation(createOrder, {
    successMessage: (o) => `Order ${o.orderNumber} created`,
    invalidate: [orderKeys.all],
    onSuccess: (o) => navigate(`/orders/${o.id}`),
    // Server keys like items[0].quantity are mapped to items.0.quantity.
    onError: (error) => applyFieldErrors(error, setError, getValues()),
  });

  return (
    <form onSubmit={handleSubmit((v) => create.mutate(v))} noValidate className="space-y-4">
      {/* CustomerPicker writes customerId (Controller or setValue) */}
      {fields.map((field, index) => (
        // key MUST be field.id (not index), or rows mix up when one is removed
        <div key={field.id} className="flex gap-2">
          {/* ProductPicker writes items.${index}.productId */}
          <Input
            label="Quantity"
            type="number"
            error={errors.items?.[index]?.quantity?.message}
            {...register(`items.${index}.quantity`)}
          />
          <Button variant="ghost" onClick={() => remove(index)} disabled={fields.length === 1}>
            Remove
          </Button>
        </div>
      ))}
      {errors.items?.message && <p className="text-sm text-red-600">{errors.items.message}</p>}
      <Button variant="secondary" onClick={() => append({ productId: '', quantity: '1' })}>
        Add item
      </Button>
      <Button type="submit" loading={create.isPending}>
        Create order
      </Button>
    </form>
  );
}
```

After success show the **server's** totals on the detail page; the form itself never computes prices. The bill calculator uses the same pattern with `items: [{ netWeight, ratePerGram, makingChargeType, makingChargeValue }]` and shows the `calculateBill` response.

## 14. What NOT to do

- **Don't:** Call `axios`/`fetch` from pages or components. **Do:** add a function to your `api.ts`.
- **Don't:** Hardcode `http://localhost:8080` or any URL. **Do:** paths start with `/api`; the base URL comes from env/proxy.
- **Don't:** Re-declare enums or status lists in a module. **Do:** import from `core/types/enums.ts`.
- **Don't:** Calculate prices, tax or totals that the server returns, or trust a client-side balance. **Do:** show server values. A client-side figure (e.g. prefilling the outstanding amount on "Take payment") is only a convenience: the server validates every request and its error message wins.
- **Don't:** Keep server data in `useState` / `useEffect` fetching. **Do:** `useQuery`.
- **Don't:** Store the token yourself or read `sessionStorage` directly. **Do:** `useAuth()`.
- **Don't:** Edit another person's module or `core/` without talking to the owner. **Do:** ask in the team chat / PR.
- **Don't:** Show raw enum values (`READY_FOR_BILLING`). **Do:** `label()` / `StatusBadge`.
- **Don't:** Add dependencies with native binaries, or any dependency without asking Gulshan.
- **Don't:** use `any`, `// @ts-ignore`, or disable ESLint rules to make an error go away.
