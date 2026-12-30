import { lazy } from 'react';
import { ShoppingBag } from 'lucide-react';
import type { ModuleDefinition } from '@/core/types/module';

export const ordersModule: ModuleDefinition = {
  id: 'orders',
  title: 'Orders',
  owner: 'Gulshan',
  navItems: [{ to: '/orders', label: 'Orders', icon: ShoppingBag }],
  routes: [
    { path: 'orders', page: lazy(() => import('./pages/OrdersPage')) },
    // Planned: 'orders/new', 'orders/:id'
  ],
};
