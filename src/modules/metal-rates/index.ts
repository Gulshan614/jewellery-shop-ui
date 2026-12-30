import { lazy } from 'react';
import { Coins } from 'lucide-react';
import type { ModuleDefinition } from '@/core/types/module';

export const metalRatesModule: ModuleDefinition = {
  id: 'metal-rates',
  title: 'Gold rates',
  owner: 'Ayush',
  navItems: [{ to: '/metal-rates', label: 'Gold rates', icon: Coins }],
  routes: [{ path: 'metal-rates', page: lazy(() => import('./pages/MetalRatesPage')) }],
};
