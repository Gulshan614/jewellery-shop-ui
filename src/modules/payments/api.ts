import { apiClient } from '@/core/api/client';
import type { CreatePaymentRequest, Payment, RefundRequest } from './types';

export const paymentKeys = {
  all: ['payments'] as const,
  list: () => [...paymentKeys.all, 'list'] as const,
  pending: () => [...paymentKeys.all, 'pending'] as const,
  byInvoice: (invoiceId: number) => [...paymentKeys.all, 'invoice', invoiceId] as const,
  detail: (id: number) => [...paymentKeys.all, 'detail', id] as const,
};

/** GET /api/payments (ADMIN, SALES_STAFF). Plain array: page with paginateArray(). */
export async function getPayments(): Promise<Payment[]> {
  const { data } = await apiClient.get<Payment[]>('/api/payments');
  return data;
}

/** GET /api/payments/pending (ADMIN, SALES_STAFF). Payments waiting for confirm / fail / cancel. */
export async function getPendingPayments(): Promise<Payment[]> {
  const { data } = await apiClient.get<Payment[]>('/api/payments/pending');
  return data;
}

/** GET /api/payments/{id} (ADMIN, SALES_STAFF). */
export async function getPayment(id: number): Promise<Payment> {
  const { data } = await apiClient.get<Payment>(`/api/payments/${id}`);
  return data;
}

/** GET /api/payments/invoice/{invoiceId} (ADMIN, SALES_STAFF). */
export async function getPaymentsForInvoice(invoiceId: number): Promise<Payment[]> {
  const { data } = await apiClient.get<Payment[]>(`/api/payments/invoice/${invoiceId}`);
  return data;
}

/** POST /api/payments (ADMIN, SALES_STAFF) -> 201 Payment (PENDING). */
export async function createPayment(body: CreatePaymentRequest): Promise<Payment> {
  const { data } = await apiClient.post<Payment>('/api/payments', body);
  return data;
}

/** POST /api/payments/{id}/confirm -> COMPLETED. Updates order + invoice payment status automatically. */
export async function confirmPayment(id: number): Promise<Payment> {
  const { data } = await apiClient.post<Payment>(`/api/payments/${id}/confirm`);
  return data;
}

/** POST /api/payments/{id}/fail -> FAILED. */
export async function failPayment(id: number): Promise<Payment> {
  const { data } = await apiClient.post<Payment>(`/api/payments/${id}/fail`);
  return data;
}

/** POST /api/payments/{id}/cancel -> CANCELLED. */
export async function cancelPayment(id: number): Promise<Payment> {
  const { data } = await apiClient.post<Payment>(`/api/payments/${id}/cancel`);
  return data;
}

/** POST /api/payments/{id}/refund (ADMIN) -> PARTIALLY_REFUNDED or REFUNDED. */
export async function refundPayment(id: number, body: RefundRequest): Promise<Payment> {
  const { data } = await apiClient.post<Payment>(`/api/payments/${id}/refund`, body);
  return data;
}
