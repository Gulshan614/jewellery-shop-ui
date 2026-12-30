import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import type { Role } from '@/core/types/enums';
import { ForbiddenPage } from '@/core/layout/StatusPages';
import { useAuth } from './AuthContext';
import { sessionStore } from './session';

/**
 * What RequireAuth passes to the login page so it can return the user to the page they wanted.
 * `forUserId` is set after a session expired: only that same user is sent back there, so the
 * next person signing in at this desk never lands on the previous user's page.
 */
export interface LoginRedirectState {
  from: string;
  forUserId?: number;
}

/** Route guard: renders child routes only for signed-in users, otherwise goes to /login. */
export function RequireAuth() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    const ended = sessionStore.getLastEnded();
    // Explicit sign-out: no return page. Expiry: return page for the same user only.
    // No session in this tab yet (deep link / bookmark): return page for whoever signs in.
    const state: LoginRedirectState | null =
      ended?.reason === 'logout'
        ? null
        : { from: location.pathname + location.search, forUserId: ended?.userId };
    return <Navigate to="/login" replace state={state} />;
  }
  return <Outlet />;
}

/**
 * Route guard by role. Used automatically for ModuleRoute.roles; you rarely need it directly.
 * The backend enforces roles too (403); this only keeps users away from pages they cannot use.
 */
export function RequireRole({ roles, children }: { roles?: readonly Role[]; children: ReactNode }) {
  const { hasRole } = useAuth();
  if (roles && roles.length > 0 && !hasRole(...roles)) {
    return <ForbiddenPage />;
  }
  return <>{children}</>;
}

/**
 * Shows children only for the given roles, e.g. hide an "Add rate" button from SALES_STAFF:
 *   <Can roles={['ADMIN']}><Button>Add rate</Button></Can>
 */
export function Can({
  roles,
  children,
  fallback = null,
}: {
  roles: readonly Role[];
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const { hasRole } = useAuth();
  return <>{hasRole(...roles) ? children : fallback}</>;
}

/** Shortcut for <Can roles={['ADMIN']}>. */
export function AdminOnly({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <Can roles={['ADMIN']} fallback={fallback}>
      {children}
    </Can>
  );
}
