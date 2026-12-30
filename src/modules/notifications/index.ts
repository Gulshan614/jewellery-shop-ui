import { lazy } from 'react';
import { Bell } from 'lucide-react';
import type { ModuleDefinition } from '@/core/types/module';

export const notificationsModule: ModuleDefinition = {
  id: 'notifications',
  title: 'Notifications',
  owner: 'Priyanka',
  navItems: [{ to: '/notifications', label: 'Notifications', icon: Bell }],
  routes: [
    { path: 'notifications', page: lazy(() => import('./pages/NotificationsPage')), roles: ['ADMIN'] },
  ],
};
