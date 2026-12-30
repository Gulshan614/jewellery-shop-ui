import { lazy } from 'react';
import { ScrollText } from 'lucide-react';
import type { ModuleDefinition } from '@/core/types/module';

export const auditModule: ModuleDefinition = {
  id: 'audit',
  title: 'Audit log',
  owner: 'Chinmayee',
  navItems: [{ to: '/audit-logs', label: 'Audit log', icon: ScrollText }],
  routes: [{ path: 'audit-logs', page: lazy(() => import('./pages/AuditLogPage')), roles: ['ADMIN'] }],
};
