import type { ComponentType } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { Role } from './enums';

/** One link in the sidebar. */
export interface NavItem {
  /** Absolute path, e.g. '/metal-rates'. */
  to: string;
  label: string;
  icon: LucideIcon;
  /**
   * Who sees the link. Omit = the roles of the module route with the same path (`to` = '/' + path),
   * or every signed-in user if that route has none. Set it only to show the link to fewer roles.
   */
  roles?: readonly Role[];
}

/**
 * One page of a module. The app router turns each of these into a React Router `RouteObject`,
 * wrapping the page in the role check, the layout and a loading fallback.
 */
export interface ModuleRoute {
  /** Path without a leading slash, e.g. 'orders' or 'orders/:id'. */
  path: string;
  /** Page component. Use React.lazy(() => import('./pages/X')) so each page is its own JS chunk. */
  page: ComponentType;
  /** Who may open the page. Omit = every signed-in user. Others see a "not allowed" page. */
  roles?: readonly Role[];
}

/** What every module exports from its index.ts and registers in src/modules/registry.ts. */
export interface ModuleDefinition {
  /** Folder name, e.g. 'metal-rates'. */
  id: string;
  title: string;
  /** Team member responsible for the module. */
  owner: string;
  /** Sidebar links, in display order. */
  navItems: NavItem[];
  /** Pages shown inside the app layout; the user must be signed in. */
  routes: ModuleRoute[];
  /** Pages shown without the layout and without sign-in (only the login page today). */
  publicRoutes?: ModuleRoute[];
}
