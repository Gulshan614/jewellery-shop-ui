import { apiClient } from '@/core/api/client';
import { toPaged, type Paged } from '@/core/api/paging';
import type { OrderPaymentStatus, OrderStatus } from '@/core/types/enums';
import type { CreateOrderRequest, Order, OrderSearchParams } from './types';

export const orderKeys = {
  all: ['orders'] as const,
  list: (params: OrderSearchParams) => [...orderKeys.all, 'list', params] as const,
  detail: (id: number) => [...orderKeys.all, 'detail', id] as const,
  byNumber: (orderNumber: string) => [...orderKeys.all, 'number', orderNumber] as const,
};

/** GET /api/orders?customerId=&status=&page=&size= (ADMIN, SALES_STAFF). Paged. */
export async function getOrders(params: OrderSearchParams): Promise<Paged<Order>> {
  const { data } = await apiClient.get('/api/orders', { params });
  return toPaged<Order>(data);
}

/** GET /api/orders/{id} (ADMIN, SALES_STAFF). */
export async function getOrder(id: number): Promise<Order> {
  const { data } = await apiClient.get<Order>(`/api/orders/${id}`);
  return data;
}

/** GET /api/orders/number/{orderNumber} (ADMIN, SALES_STAFF). */
export async function getOrderByNumber(orderNumber: string): Promise<Order> {
  const { data } = await apiClient.get<Order>(`/api/orders/number/${encodeURIComponent(orderNumber)}`);
  return data;
}

/** POST /api/orders (ADMIN, SALES_STAFF) -> 201 Order with status PENDING and server-calculated totals. */
export async function createOrder(body: CreateOrderRequest): Promise<Order> {
  const { data } = await apiClient.post<Order>('/api/orders', body);
  return data;
}

/**
 * PATCH /api/orders/{id}/status (ADMIN, SALES_STAFF). Only moves in ORDER_STATUS_TRANSITIONS are allowed.
 * CONFIRMED reserves stock (409 if not enough). CANCELLED returns stock and cancels an unpaid invoice;
 * with a PAID invoice -> 400 "Refund the payment first".
 */
export async function updateOrderStatus(id: number, status: OrderStatus): Promise<Order> {
  const { data } = await apiClient.patch<Order>(`/api/orders/${id}/status`, { status });
  return data;
}

/** PATCH /api/orders/{id}/payment-status (ADMIN only). Manual override; normally not needed. */
export async function overridePaymentStatus(id: number, paymentStatus: OrderPaymentStatus): Promise<Order> {
  const { data } = await apiClient.patch<Order>(`/api/orders/${id}/payment-status`, { paymentStatus });
  return data;
}
