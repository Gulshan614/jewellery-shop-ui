import { lazy } from 'react';
import { FileText } from 'lucide-react';
import type { ModuleDefinition } from '@/core/types/module';

export const billingModule: ModuleDefinition = {
  id: 'billing',
  title: 'Billing',
  owner: 'Pavin',
  navItems: [{ to: '/invoices', label: 'Invoices', icon: FileText }],
  routes: [
    { path: 'invoices', page: lazy(() => import('./pages/InvoicesPage')) },
    // Planned: 'invoices/:id', 'invoices/:id/print', 'billing/calculator'
  ],
};
