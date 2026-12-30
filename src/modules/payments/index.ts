import { lazy } from 'react';
import { CreditCard } from 'lucide-react';
import type { ModuleDefinition } from '@/core/types/module';

export const paymentsModule: ModuleDefinition = {
  id: 'payments',
  title: 'Payments',
  owner: 'Rajan',
  navItems: [{ to: '/payments', label: 'Payments', icon: CreditCard }],
  routes: [
    { path: 'payments', page: lazy(() => import('./pages/PaymentsPage')) },
    // Planned: 'payments/new?orderId=', 'payments/:id'
  ],
};
