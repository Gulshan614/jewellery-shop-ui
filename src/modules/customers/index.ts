import { lazy } from 'react';
import { Users } from 'lucide-react';
import type { ModuleDefinition } from '@/core/types/module';

export const customersModule: ModuleDefinition = {
  id: 'customers',
  title: 'Customers',
  owner: 'Karuppaiya',
  navItems: [{ to: '/customers', label: 'Customers', icon: Users }],
  routes: [
    { path: 'customers', page: lazy(() => import('./pages/CustomersPage')) },
    // Planned: 'customers/new', 'customers/:id', 'customers/:id/edit'
  ],
};
