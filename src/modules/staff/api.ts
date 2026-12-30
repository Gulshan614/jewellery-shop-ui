import { apiClient } from '@/core/api/client';
import { toPaged, type Paged } from '@/core/api/paging';
import type {
  CreateSalesStaffRequest,
  SalesStaff,
  SalesStaffListParams,
  UpdateSalesStaffRequest,
} from './types';

const BASE = '/api/admin/sales_staff';

export const staffKeys = {
  all: ['staff'] as const,
  list: (params: SalesStaffListParams) => [...staffKeys.all, 'list', params] as const,
  detail: (id: number) => [...staffKeys.all, 'detail', id] as const,
};

/** GET /api/admin/sales_staff?page=&size=&sortBy=&direction= (ADMIN). Paged. */
export async function getSalesStaff(params: SalesStaffListParams): Promise<Paged<SalesStaff>> {
  const { data } = await apiClient.get(BASE, { params });
  return toPaged<SalesStaff>(data);
}

/** GET /api/admin/sales_staff/{id} (ADMIN). */
export async function getSalesStaffMember(id: number): Promise<SalesStaff> {
  const { data } = await apiClient.get<SalesStaff>(`${BASE}/${id}`);
  return data;
}

/** POST /api/admin/sales_staff (ADMIN) -> 201. */
export async function createSalesStaff(body: CreateSalesStaffRequest): Promise<SalesStaff> {
  const { data } = await apiClient.post<SalesStaff>(BASE, body);
  return data;
}

/** PUT /api/admin/sales_staff/{id} (ADMIN). */
export async function updateSalesStaff(id: number, body: UpdateSalesStaffRequest): Promise<SalesStaff> {
  const { data } = await apiClient.put<SalesStaff>(`${BASE}/${id}`, body);
  return data;
}

/** PATCH /api/admin/sales_staff/{id}/status (ADMIN): activate / deactivate. Deactivated users get 403 on login. */
export async function setSalesStaffActive(id: number, active: boolean): Promise<SalesStaff> {
  const { data } = await apiClient.patch<SalesStaff>(`${BASE}/${id}/status`, { active });
  return data;
}
