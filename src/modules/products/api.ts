import { apiClient } from '@/core/api/client';
import { toPaged, type Paged } from '@/core/api/paging';
import type { ActiveStatusRequest } from '@/core/types/common';
import type { Product, ProductRequest, ProductSearchParams } from './types';

export const productKeys = {
  all: ['products'] as const,
  search: (params: ProductSearchParams) => [...productKeys.all, 'search', params] as const,
  detail: (id: number) => [...productKeys.all, 'detail', id] as const,
};

/** GET /api/products (ADMIN, SALES_STAFF). Spring page -> normalised with toPaged. */
export async function searchProducts(params: ProductSearchParams): Promise<Paged<Product>> {
  const { data } = await apiClient.get('/api/products', { params });
  return toPaged<Product>(data);
}

/** GET /api/products/{id} (ADMIN, SALES_STAFF). */
export async function getProduct(id: number): Promise<Product> {
  const { data } = await apiClient.get<Product>(`/api/products/${id}`);
  return data;
}

/** POST /api/products (ADMIN) -> 201. */
export async function createProduct(body: ProductRequest): Promise<Product> {
  const { data } = await apiClient.post<Product>('/api/products', body);
  return data;
}

/** PUT /api/products/{id} (ADMIN). */
export async function updateProduct(id: number, body: ProductRequest): Promise<Product> {
  const { data } = await apiClient.put<Product>(`/api/products/${id}`, body);
  return data;
}

/** PATCH /api/products/{id}/status (ADMIN): activate / deactivate. */
export async function setProductActive(id: number, active: boolean): Promise<Product> {
  const body: ActiveStatusRequest = { active };
  const { data } = await apiClient.patch<Product>(`/api/products/${id}/status`, body);
  return data;
}
