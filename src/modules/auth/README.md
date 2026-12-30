# Module: auth (sign in / sign out)

**Owner:** Chinmayee · **Status:** built (worked example 1) · **Route:** `/login` (public)

This module is finished and is the reference for "a complete form". Read `pages/LoginPage.tsx` top to bottom before you build your first form.

## What it does

- Login form with client-side validation (zod) mirroring the backend rules: email required, valid, max 150; password required, max 72.
- Calls `POST /api/auth/login` through `api.ts`, then `useAuth().signIn(response)` stores the session (token, user, role, JWT `exp`) in `sessionStorage`.
- Redirects back to the page the user originally asked for (RequireAuth passes it in `location.state.from`), otherwise `/` → `/dashboard`.
- Error handling: server `fieldErrors` → shown under the inputs (`applyFieldErrors`); 401 → "Incorrect email or password"; 403 → "account deactivated"; anything else → the server message; backend down → "Cannot reach the server".
- Already signed in and opening `/login` → redirected away.

Sign out is in the top bar (`core/layout/AppLayout`) and calls `useAuth().signOut()`, which sends `POST /api/auth/logout` (token revoked, 204) and clears the session. The session also ends automatically when the JWT expires (1 hour) or when any call returns 401; the user is sent to `/login` with a "session expired" toast.

## Endpoints

| Method | Path               | Role      | Used in                                   |
| ------ | ------------------ | --------- | ----------------------------------------- |
| POST   | `/api/auth/login`  | public    | `api.ts` → `login()`                      |
| POST   | `/api/auth/logout` | signed in | `core/auth/AuthContext.tsx` → `signOut()` |

## Possible follow-ups (Chinmayee)

- "Remember me" is intentionally NOT implemented (token lives in `sessionStorage`, per-tab). Discuss with Gulshan before changing.
- A small "Change password" screen if the backend adds an endpoint (none today).
- Show the remaining session time in the top bar (optional).

## Dependencies

None. Everything else depends on this module (all pages need a session).
