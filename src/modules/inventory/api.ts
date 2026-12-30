import { apiClient } from '@/core/api/client';
import { toPaged, type Paged } from '@/core/api/paging';
import type {
  AdjustStockRequest,
  Availability,
  CreateInventoryRequest,
  Inventory,
  MovementParams,
  StockInRequest,
  StockMovement,
} from './types';

export const inventoryKeys = {
  all: ['inventory'] as const,
  lowStock: () => [...inventoryKeys.all, 'low-stock'] as const,
  detail: (productId: number) => [...inventoryKeys.all, 'detail', productId] as const,
  movements: (productId: number, params: MovementParams) =>
    [...inventoryKeys.all, 'movements', productId, params] as const,
  availability: (productId: number, quantity: number) =>
    [...inventoryKeys.all, 'availability', productId, quantity] as const,
};

/** GET /api/inventory/{productId} (ADMIN, SALES_STAFF). 404 when stock is not tracked yet. */
export async function getInventory(productId: number): Promise<Inventory> {
  const { data } = await apiClient.get<Inventory>(`/api/inventory/${productId}`);
  return data;
}

/** GET /api/inventory/low-stock (ADMIN, SALES_STAFF). Plain array. */
export async function getLowStock(): Promise<Inventory[]> {
  const { data } = await apiClient.get<Inventory[]>('/api/inventory/low-stock');
  return data;
}

/** GET /api/inventory/{productId}/availability?quantity= (ADMIN, SALES_STAFF). */
export async function checkAvailability(productId: number, quantity: number): Promise<Availability> {
  const { data } = await apiClient.get<Availability>(`/api/inventory/${productId}/availability`, {
    params: { quantity },
  });
  return data;
}

/** GET /api/inventory/{productId}/movements (ADMIN, SALES_STAFF). Spring page -> toPaged. */
export async function getMovements(productId: number, params: MovementParams): Promise<Paged<StockMovement>> {
  const { data } = await apiClient.get(`/api/inventory/${productId}/movements`, { params });
  return toPaged<StockMovement>(data);
}

/** POST /api/inventory (ADMIN) -> 201. 409 if the product already has inventory. */
export async function createInventory(body: CreateInventoryRequest): Promise<Inventory> {
  const { data } = await apiClient.post<Inventory>('/api/inventory', body);
  return data;
}

/** POST /api/inventory/{productId}/stock-in (ADMIN). */
export async function stockIn(productId: number, body: StockInRequest): Promise<Inventory> {
  const { data } = await apiClient.post<Inventory>(`/api/inventory/${productId}/stock-in`, body);
  return data;
}

/** POST /api/inventory/{productId}/adjust (ADMIN). Non-zero; |change| <= 100000. Taking more than is available -> 409. */
export async function adjustStock(productId: number, body: AdjustStockRequest): Promise<Inventory> {
  const { data } = await apiClient.post<Inventory>(`/api/inventory/${productId}/adjust`, body);
  return data;
}

/** PATCH /api/inventory/{productId}/reorder-level (ADMIN). */
export async function updateReorderLevel(productId: number, reorderLevel: number): Promise<Inventory> {
  const { data } = await apiClient.patch<Inventory>(`/api/inventory/${productId}/reorder-level`, {
    reorderLevel,
  });
  return data;
}
