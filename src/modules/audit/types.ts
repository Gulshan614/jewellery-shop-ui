/** DTOs for /api/admin/audit-logs (ADMIN; docs/BACKEND-API-REFERENCE.md, section 15). */
import type { LocalDateTime, PageParams, SortParams } from '@/core/types/common';
import type { AuditAction } from '@/core/types/enums';

export interface AuditLog {
  id: number;
  actorUserId: number | null;
  /** 'system:<source>' for changes made by the system (e.g. Kafka consumers). */
  actorEmail: string;
  action: AuditAction;
  targetType: string;
  targetId: number | null;
  details: string | null;
  createdAt: LocalDateTime;
}

/** Filters (all optional). Default sort: createdAt DESC. fromDate/toDate are LocalDateTime ("2026-12-24T00:00:00"). */
export interface AuditLogParams extends PageParams, SortParams {
  action?: AuditAction | '';
  actorUserId?: number;
  targetId?: number;
  fromDate?: LocalDateTime;
  toDate?: LocalDateTime;
}
