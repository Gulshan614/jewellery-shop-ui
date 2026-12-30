import { Suspense } from 'react';
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom';
import { RequireAuth, RequireRole } from '@/core/auth';
import { AppLayout } from '@/core/layout/AppLayout';
import { NotFoundPage } from '@/core/layout/StatusPages';
import type { ModuleRoute, NavItem } from '@/core/types/module';
import { LoadingBlock } from '@/core/ui';
import { modules } from '@/modules/registry';

/**
 * The route table is GENERATED from src/modules/registry.ts. You should not need to edit this
 * file: add routes in your module's index.ts instead.
 */

function toRouteObject({ path, page: Page, roles }: ModuleRoute): RouteObject {
  return {
    path,
    element: (
      <RequireRole roles={roles}>
        <Page />
      </RequireRole>
    ),
  };
}

/**
 * A nav item without its own `roles` inherits the roles of the route it links to, so an
 * ADMIN-only page needs `roles` only once (on the route) and its sidebar link hides itself.
 */
const navItems: NavItem[] = modules.flatMap((module) =>
  module.navItems.map((item) => ({
    ...item,
    roles: item.roles ?? module.routes.find((route) => `/${route.path}` === item.to)?.roles,
  })),
);
const protectedRoutes = modules.flatMap((module) => module.routes.map(toRouteObject));
const publicRoutes = modules.flatMap((module) =>
  (module.publicRoutes ?? []).map(({ path, page: Page }) => ({
    path,
    element: (
      <Suspense fallback={<LoadingBlock />}>
        <Page />
      </Suspense>
    ),
  })),
);

export const router = createBrowserRouter([
  ...publicRoutes,
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout navItems={navItems} />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          ...protectedRoutes,
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
