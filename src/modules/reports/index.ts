import { lazy } from 'react';
import { ChartColumn } from 'lucide-react';
import type { ModuleDefinition } from '@/core/types/module';

export const reportsModule: ModuleDefinition = {
  id: 'reports',
  title: 'Reports',
  owner: 'Ayush',
  navItems: [{ to: '/reports', label: 'Reports', icon: ChartColumn }],
  routes: [{ path: 'reports', page: lazy(() => import('./pages/ReportsPage')), roles: ['ADMIN'] }],
};
