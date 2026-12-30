# Jewellery Shop UI

The team web frontend for the **Jewellery Shop Management System**. It talks to the Spring Boot backend (`jewellery-shop-management-system`) over its REST API and covers every backend module: sign in, gold rates, products, stock, customers, orders, invoices, payments, reports, notifications, staff and audit.

Each team member builds the screens for the backend module they wrote. The skeleton (architecture, shared components, auth, routing, two complete example modules and a stub for every other module) is ready, so everybody can start in their own folder straight away.

- **Stack:** React 19 + TypeScript, Vite 6, React Router 7, TanStack Query 5, react-hook-form + zod, Tailwind CSS 3, axios, react-hot-toast, lucide-react icons.
- **New to React?** Start with [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), then read the two worked examples: `src/modules/auth` and `src/modules/metal-rates`.

---

## Prerequisites

| Tool                                                              | Version                          | Why                                                |
| ----------------------------------------------------------------- | -------------------------------- | -------------------------------------------------- |
| [Node.js](https://nodejs.org/)                                    | **20 LTS or newer** (22/24 fine) | runs the dev server and build                      |
| npm                                                               | **10+** (comes with Node)        | installs packages                                  |
| [Git](https://git-scm.com/)                                       | any recent                       | version control                                    |
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) | any recent                       | runs the backend + MySQL + Kafka locally           |
| [VS Code](https://code.visualstudio.com/)                         | recommended                      | the repo ships recommended extensions and settings |

Check with `node -v`, `npm -v`, `git --version`, `docker --version`.

When you open the folder in VS Code, accept the prompt to install the recommended extensions (`.vscode/extensions.json`): **ESLint**, **Prettier**, **Tailwind CSS IntelliSense**. `.vscode/settings.json` turns on format-on-save with Prettier and ESLint fixes on save.

### Why this toolchain ("no native binaries")

This project deliberately uses only pure-JavaScript / WebAssembly tools, with no native Node add-ons (`*.node` files or helper `.exe`s such as native esbuild, Rollup, lightningcss or the Go-based TypeScript 7):

- **Vite 6** with `esbuild` and `rollup` replaced by their WebAssembly builds through `overrides` in `package.json` (`esbuild-wasm`, `@rollup/wasm-node`).
- **Tailwind CSS 3** (PostCSS plugin, pure JS) instead of Tailwind 4 (native engine).
- **TypeScript 5.9** (JavaScript compiler) and **ESLint 9** (no oxlint).
- **Vitest 4.1** for unit tests (pure JavaScript; it runs on the same WebAssembly Vite build).

So `npm install` downloads no platform-specific binaries, and the project behaves the same on every machine (Windows, macOS, Linux). Builds are a little slower than with native tools; that is the trade-off. **Do not upgrade** Vite to 7+, Tailwind to 4, TypeScript to 7 or add tools with native binaries without checking with Gulshan.

---

## Quick start

```sh
git clone https://github.com/Gulshan614/jewellery-shop-ui.git
cd jewellery-shop-ui
npm install
npm run dev
```

Optional: copy the example environment file (the defaults already work for local development). Pick the line for your shell:

```sh
cp .env.example .env.local                  # Git Bash, macOS, Linux
copy .env.example .env.local                # Windows cmd
Copy-Item .env.example .env.local           # Windows PowerShell
```

(`.env` works too; both `.env` and `.env.local` are git-ignored.)

Open http://localhost:5173. You will see the login page. To sign in, the backend must be running (next section).

## Running against the backend

1. Clone and start the backend (Spring Boot + MySQL + Kafka in Docker):
   ```sh
   git clone https://github.com/satyamsingh1401/jewellery-shop-management-system.git
   cd jewellery-shop-management-system
   docker compose up --build      # first start takes a few minutes
   ```
   The API is then on http://localhost:8080 and Swagger UI on http://localhost:8080/swagger-ui.html.
2. In this repo: `npm run dev`.
3. Sign in with the local test admin: **`admin@local.test`** / **`Local-Admin-Pass-2026`** (local Docker database only, never use it anywhere else).
4. For a SALES_STAFF account: as admin, create one on the **Sales staff** page (or in Swagger with `POST /api/admin/sales_staff`), then sign in with it in a second browser profile / private window. Test every screen with both roles.

**The session lives in one browser tab** (`sessionStorage`): refreshing keeps you signed in, but opening a link in a **new tab** (or a new window) asks you to sign in again. That is intentional.

## npm scripts

| Command                           | What it does                                                        |
| --------------------------------- | ------------------------------------------------------------------- |
| `npm run dev`                     | dev server with hot reload on http://localhost:5173                 |
| `npm run build`                   | type-check, then production build into `dist/`                      |
| `npm run preview`                 | serve the built `dist/` on http://localhost:4173 (to check a build) |
| `npm run typecheck`               | TypeScript check only (`tsc -b`)                                    |
| `npm run lint`                    | ESLint                                                              |
| `npm run format` / `format:check` | Prettier write / check                                              |
| `npm run test` / `test:watch`     | unit tests with Vitest (`src/**/*.test.ts`) once / in watch mode    |
| `npm run check`                   | typecheck + lint + test + build: **run before every PR**            |

**CI:** `.github/workflows/ui-check.yml` runs `npm ci`, `npm run format:check` and `npm run check` (Node 20) on every pull request to `main` and every push to `main`. It is a **required status check** for `main` (with 1 required approval), so nothing merges with a red build.

## Environment variables

Copy `.env.example` to `.env.local` (git-ignored). Only `VITE_*` variables reach the app, and they are visible in the browser bundle: never put secrets in them.

| Variable               | Default                 | Purpose                                                                                                                                                                       |
| ---------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_DEV_BACKEND_URL` | `http://localhost:8080` | where the dev-server proxy sends `/api` (e.g. a teammate's machine or a deployed backend)                                                                                     |
| `VITE_API_BASE_URL`    | empty                   | full backend URL for builds that call the backend directly (deployed UI). Leave empty in development. When set, the backend must list the UI origin in `CORS_ALLOWED_ORIGINS` |

## Project structure

```
src/
  app/            App entry: main.tsx, providers (QueryClient, auth, toasts), router generated from modules
  core/           Shared code owned by Gulshan; ask before changing
    api/          axios client (token, 401 handling), error parsing, toPaged()
    auth/         session, AuthProvider/useAuth, RequireAuth, RequireRole, Can, AdminOnly
    layout/       AppLayout (sidebar + top bar), PageHeader, 403/404 pages
    ui/           Button, Input, Select, Card, Table, Badge, Modal, ConfirmDialog, states, Pagination
    types/        backend enums + label(), common types, ModuleDefinition
    utils/        formatINR/date/weight, useApiMutation, useDebouncedValue, cn
  modules/
    registry.ts   the list of modules: router + sidebar are built from it
    <module>/     index.ts (routes + nav), api.ts, types.ts, pages/, components/, README.md
docs/             architecture, team plan, contributing, backend API reference
```

Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Team and module ownership

| Person         | Module folder(s)                             | Screens                                                                                       | Status                                   |
| -------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------- |
| **Gulshan**    | `core/`, `app/`, `orders`, docs, config & CI | shared code; order list, detail with status buttons, new order; reviews and merges all PRs    | skeleton done; orders stub               |
| **Chinmayee**  | `auth`, `staff`, `audit`                     | login/logout, sales-staff admin, audit log                                                    | `auth` done (example 1)                  |
| **Ayush**      | `metal-rates`, `reports`                     | gold rates: current, history, add, delete scheduled, metal value; sales and inventory reports | list page done (example 2); reports stub |
| **Satyam**     | `products`                                   | product list/search, detail, create/edit, status, ProductPicker                               | stub                                     |
| **Karuppaiya** | `customers`                                  | customer list, detail, create/edit, activate, CustomerPicker                                  | stub                                     |
| **Rohit**      | `inventory`                                  | stock overview, stock card with movements, stock in / adjust / reorder level                  | stub                                     |
| **Pavin**      | `billing`                                    | invoices, create invoice, print, cancel, bill calculator                                      | stub                                     |
| **Rajan**      | `payments`                                   | payments list, take payment, confirm/fail/cancel, refund; personal UPI QR later               | stub                                     |
| **Priyanka**   | `dashboard`, `notifications`                 | home dashboard, notification list                                                             | stub                                     |

The module owner reviews PRs that touch their folder (`.github/CODEOWNERS`); Gulshan approves and merges every PR.

Each module's `README.md` lists its screens, acceptance criteria, endpoints, dependencies and business rules. The plan and order of work are in [docs/TEAM-PLAN.md](docs/TEAM-PLAN.md).

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how the app is built and how to add a page
- [docs/TEAM-PLAN.md](docs/TEAM-PLAN.md): who builds what, phases and milestones
- [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md): branches, commits, PRs, definition of done
- [docs/BACKEND-API-REFERENCE.md](docs/BACKEND-API-REFERENCE.md): the API contract (endpoints, enums, rules)
- Live API docs: Swagger UI at http://localhost:8080/swagger-ui.html while the backend runs

## Troubleshooting

| Symptom                                                                                                                         | Cause / fix                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Toast "Cannot reach the server", terminal shows `http proxy error ... ECONNREFUSED`, or calls return 500/502 with an empty body | The backend is not running or not on `VITE_DEV_BACKEND_URL`. Start it with `docker compose up` and check http://localhost:8080/swagger-ui.html                                               |
| CORS error in the browser console                                                                                               | You set `VITE_API_BASE_URL`, so the browser calls the backend directly. Leave it empty in development (use the proxy), or ask the backend owner to add your origin to `CORS_ALLOWED_ORIGINS` |
| Sent back to the login page / "session expired"                                                                                 | The token expired (1 hour), was revoked by sign-out, or the backend was restarted with a new JWT key. Sign in again                                                                          |
| 403 / "You are not allowed"                                                                                                     | Your role cannot use that endpoint (e.g. SALES_STAFF on reports). Hide the action with `<AdminOnly>` / `roles`                                                                               |
| Login says "Incorrect email or password" with the right password                                                                | The local database was reset; the admin is recreated from `INITIAL_ADMIN_*` in the backend's `docker-compose.yml`                                                                            |
| Port 5173 is in use                                                                                                             | `npm run dev -- --port 5174`                                                                                                                                                                 |
| `npm install` fails on a native package                                                                                         | Someone added a dependency with native binaries. Remove it; see "Why this toolchain"                                                                                                         |
| Tailwind classes have no effect                                                                                                 | The class name is built dynamically (`'bg-' + color`). Write full class names so Tailwind can find them                                                                                      |
| VS Code shows type errors that `npm run typecheck` does not                                                                     | Use the workspace TypeScript version: Command Palette, "TypeScript: Select TypeScript Version", "Use Workspace Version"                                                                      |
