import { lazy } from 'react';
import { UserCog } from 'lucide-react';
import type { ModuleDefinition } from '@/core/types/module';

export const staffModule: ModuleDefinition = {
  id: 'staff',
  title: 'Sales staff',
  owner: 'Chinmayee',
  navItems: [{ to: '/staff', label: 'Sales staff', icon: UserCog }],
  routes: [{ path: 'staff', page: lazy(() => import('./pages/StaffPage')), roles: ['ADMIN'] }],
};
