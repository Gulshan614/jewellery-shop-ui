import { lazy } from 'react';
import type { ModuleDefinition } from '@/core/types/module';

export const authModule: ModuleDefinition = {
  id: 'auth',
  title: 'Sign in',
  owner: 'Chinmayee',
  navItems: [], // "Sign out" lives in the top bar (core/layout/AppLayout)
  routes: [],
  publicRoutes: [{ path: 'login', page: lazy(() => import('./pages/LoginPage')) }],
};
