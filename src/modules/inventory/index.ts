import { lazy } from 'react';
import { Boxes } from 'lucide-react';
import type { ModuleDefinition } from '@/core/types/module';

export const inventoryModule: ModuleDefinition = {
  id: 'inventory',
  title: 'Stock',
  owner: 'Rohit',
  navItems: [{ to: '/inventory', label: 'Stock', icon: Boxes }],
  routes: [
    { path: 'inventory', page: lazy(() => import('./pages/InventoryPage')) },
    // Planned: 'inventory/:productId'
  ],
};
