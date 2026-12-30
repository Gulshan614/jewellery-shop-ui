import { lazy } from 'react';
import { LayoutDashboard } from 'lucide-react';
import type { ModuleDefinition } from '@/core/types/module';

export const dashboardModule: ModuleDefinition = {
  id: 'dashboard',
  title: 'Dashboard',
  owner: 'Priyanka',
  navItems: [{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  routes: [{ path: 'dashboard', page: lazy(() => import('./pages/DashboardPage')) }],
};
