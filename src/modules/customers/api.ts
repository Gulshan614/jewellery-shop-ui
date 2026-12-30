import { apiClient } from '@/core/api/client';
import type { Customer, CustomerRequest } from './types';

export const customerKeys = {
  all: ['customers'] as const,
  list: () => [...customerKeys.all, 'list'] as const,
  detail: (id: number) => [...customerKeys.all, 'detail', id] as const,
};

/**
 * GET /api/customers (ADMIN, SALES_STAFF). Plain array (no server paging or search):
 * filter in the browser and page with paginateArray() from core/api/paging.
 */
export async function getCustomers(): Promise<Customer[]> {
  const { data } = await apiClient.get<Customer[]>('/api/customers');
  return data;
}

/** GET /api/customers/{id} (ADMIN, SALES_STAFF). */
export async function getCustomer(id: number): Promise<Customer> {
  const { data } = await apiClient.get<Customer>(`/api/customers/${id}`);
  return data;
}

/** POST /api/customers (ADMIN, SALES_STAFF) -> 201. 409 for a duplicate phone or email. */
export async function createCustomer(body: CustomerRequest): Promise<Customer> {
  const { data } = await apiClient.post<Customer>('/api/customers', body);
  return data;
}

/** PUT /api/customers/{id} (ADMIN, SALES_STAFF). */
export async function updateCustomer(id: number, body: CustomerRequest): Promise<Customer> {
  const { data } = await apiClient.put<Customer>(`/api/customers/${id}`, body);
  return data;
}

/** PATCH /api/customers/{id}/deactivate (ADMIN) -> 204. */
export async function deactivateCustomer(id: number): Promise<void> {
  await apiClient.patch(`/api/customers/${id}/deactivate`);
}

/** PATCH /api/customers/{id}/activate (ADMIN) -> 204. */
export async function activateCustomer(id: number): Promise<void> {
  await apiClient.patch(`/api/customers/${id}/activate`);
}
