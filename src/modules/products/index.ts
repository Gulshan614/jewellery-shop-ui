import { lazy } from 'react';
import { Package } from 'lucide-react';
import type { ModuleDefinition } from '@/core/types/module';

export const productsModule: ModuleDefinition = {
  id: 'products',
  title: 'Products',
  owner: 'Satyam',
  navItems: [{ to: '/products', label: 'Products', icon: Package }],
  routes: [
    { path: 'products', page: lazy(() => import('./pages/ProductsPage')) },
    // Planned: 'products/new' (ADMIN), 'products/:id', 'products/:id/edit' (ADMIN)
  ],
};
