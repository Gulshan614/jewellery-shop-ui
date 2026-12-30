/** DTOs for /api/admin/sales_staff (ADMIN; docs/BACKEND-API-REFERENCE.md, section 4). */
import type { PageParams, SortParams } from '@/core/types/common';
import type { Role } from '@/core/types/enums';

export interface SalesStaff {
  id: number;
  name: string;
  email: string;
  role: Role;
  active: boolean;
}

/** POST body. name <= 100, valid email <= 150 (unique, 409), password 12-72 chars. */
export interface CreateSalesStaffRequest {
  name: string;
  email: string;
  password: string;
}

/** PUT body (password cannot be changed here). */
export interface UpdateSalesStaffRequest {
  name: string;
  email: string;
}

export type SalesStaffListParams = PageParams & SortParams;
