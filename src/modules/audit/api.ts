import { apiClient } from '@/core/api/client';
import { toPaged, type Paged } from '@/core/api/paging';
import type { AuditLog, AuditLogParams } from './types';

export const auditKeys = {
  all: ['audit-logs'] as const,
  list: (params: AuditLogParams) => [...auditKeys.all, 'list', params] as const,
};

/** GET /api/admin/audit-logs (ADMIN). Paged. Read-only: audit entries are never edited. */
export async function getAuditLogs(params: AuditLogParams): Promise<Paged<AuditLog>> {
  const { data } = await apiClient.get('/api/admin/audit-logs', { params });
  return toPaged<AuditLog>(data);
}
