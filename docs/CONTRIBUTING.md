# Contributing

## Branches

- `main` is protected: **never push to `main`**. All work goes through pull requests.
- Branch from an up-to-date `main`:
  ```sh
  git switch main
  git pull
  git switch -c feature/orders-detail-page
  ```
- Names:
  - `feature/<module>-<short-desc>`: new screens or behaviour, e.g. `feature/customers-list`, `feature/payments-refund-modal`
  - `fix/<module>-<short-desc>`: bug fixes, e.g. `fix/orders-cancel-button-role`
  - `chore/<short-desc>`: tooling, docs, dependencies (usually Gulshan)
- Keep branches short-lived (a few days). Rebase or merge `main` into your branch if it falls behind.

## Commit messages

- Imperative mood, short summary (≤ 72 characters), optional body explaining _why_:
  ```
  Add customer list with search and paging

  Search is client-side because GET /api/customers returns a plain array.
  ```
- One logical change per commit. Do not commit `.env.local`, secrets, `dist/` or `node_modules/` (they are git-ignored).
- Prefix with the module when it helps: `orders: show status buttons from the transition table`.

## Pull requests

1. Keep PRs **small**: one screen or one feature (aim for under ~400 changed lines).
2. Run `npm run check` (typecheck + lint + unit tests + build) and `npm run format:check` before pushing.
3. Open the PR against `main` and fill in the template: summary, module, screenshots (desktop + phone width; ADMIN and SALES_STAFF if they differ), checklist.
4. Reviews:
   - **CODEOWNERS** (`.github/CODEOWNERS`) automatically requests a review from the **module owner** of every module folder the PR touches. The module owner reviews their own area (does it fit the module, the API, the business rules?).
   - **Gulshan** is the default owner (core, app, config, docs, CI) and **approves and merges every PR**. Request him as reviewer on every PR.
   - Your own module: the module owner is you, so ask a teammate (ideally one whose module depends on yours) for the peer review.
5. **Branch protection on `main`** (set up by Gulshan once the repo is on GitHub): at least **1 approving review** and the **"UI check" workflow passing** (`.github/workflows/ui-check.yml`: `npm ci`, `npm run format:check`, `npm run check` on Node 20) are required before merging. Make "UI check / check" a **required status check**. Address comments with new commits (no force-push after review starts unless asked).
6. Touching `core/`, `app/`, config or `package.json`? Explain why in the PR; Gulshan must agree first.
7. Touching another person's module? CODEOWNERS adds them; wait for their review too.

## Definition of done

A screen or feature is done when:

- [ ] `npm run typecheck`, `npm run lint`, `npm run test` and `npm run build` pass (`npm run check`), and `npm run format:check` is clean. CI runs the same.
- [ ] It works against the real backend (Docker), not only with mocked data.
- [ ] It works for **ADMIN** and **SALES_STAFF** as applicable: ADMIN-only actions are hidden for staff, and staff never trigger a 403.
- [ ] Loading, empty and error states are handled (use `LoadingBlock`, `EmptyState`, `ErrorState`).
- [ ] Server validation errors appear under the right fields; other errors show the server message.
- [ ] Data refreshes after changes (correct query keys invalidated, including other modules affected).
- [ ] No errors or warnings in the browser console.
- [ ] Responsive check: usable at ~375 px wide and on a laptop screen.
- [ ] Destructive actions ask for confirmation (`ConfirmDialog`).
- [ ] Money/weights/dates use `core/utils/format`; enums are shown with `label()` / `StatusBadge`.
- [ ] The module `README.md` is updated if screens, endpoints or rules changed.

## Code style

- TypeScript strict; no `any`, no `@ts-ignore`, no disabled ESLint rules without a comment and review.
- Prettier formats on save (single quotes, semicolons, 110 columns). Run `npm run format` if needed.
- Function components and hooks only. Small components: split when a file passes ~200 lines.
- Data access only via your module's `api.ts`; server state only via TanStack Query; forms via react-hook-form + zod.
- Imports with the `@/` alias across folders; relative imports inside your module.
- Tailwind classes only, using the theme tokens (`brand`, `gold`, `stone`, `surface`).
- Comments explain _why_ (business rules, backend quirks), not what the code obviously does.
- Follow the rules in [ARCHITECTURE.md → What NOT to do](ARCHITECTURE.md#14-what-not-to-do).
