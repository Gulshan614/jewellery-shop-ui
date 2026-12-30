import { apiClient } from '@/core/api/client';
import type { InvoiceStatus } from '@/core/types/enums';
import type { BillCalculation, BillCalculationRequest, Invoice } from './types';

export const invoiceKeys = {
  all: ['invoices'] as const,
  byOrder: (orderId: number) => [...invoiceKeys.all, 'order', orderId] as const,
  detail: (id: number) => [...invoiceKeys.all, 'detail', id] as const,
  byNumber: (invoiceNumber: string) => [...invoiceKeys.all, 'number', invoiceNumber] as const,
};

/** POST /api/billing/invoices (ADMIN, SALES_STAFF) -> 201. Body is only { orderId }. */
export async function createInvoice(orderId: number): Promise<Invoice> {
  const { data } = await apiClient.post<Invoice>('/api/billing/invoices', { orderId });
  return data;
}

/** GET /api/billing/invoices/{id} (ADMIN, SALES_STAFF). */
export async function getInvoice(id: number): Promise<Invoice> {
  const { data } = await apiClient.get<Invoice>(`/api/billing/invoices/${id}`);
  return data;
}

/** GET /api/billing/invoices/by-number/{invoiceNumber} (ADMIN, SALES_STAFF). */
export async function getInvoiceByNumber(invoiceNumber: string): Promise<Invoice> {
  const { data } = await apiClient.get<Invoice>(
    `/api/billing/invoices/by-number/${encodeURIComponent(invoiceNumber)}`,
  );
  return data;
}

/**
 * GET /api/billing/invoices?orderId= (ADMIN, SALES_STAFF). Plain array (usually 0 or 1 active invoice,
 * plus any cancelled ones). There is no "list all invoices" endpoint.
 */
export async function getInvoicesForOrder(orderId: number): Promise<Invoice[]> {
  const { data } = await apiClient.get<Invoice[]>('/api/billing/invoices', { params: { orderId } });
  return data;
}

/** PATCH /api/billing/invoices/{id}/status (ADMIN), e.g. CANCELLED. A PAID invoice cannot be cancelled. */
export async function updateInvoiceStatus(id: number, status: InvoiceStatus): Promise<Invoice> {
  const { data } = await apiClient.patch<Invoice>(`/api/billing/invoices/${id}/status`, { status });
  return data;
}

/**
 * GET /api/billing/invoices/{id}/print (ADMIN, SALES_STAFF) returns an HTML page.
 * A plain <a href> or <iframe src> cannot send the Bearer token, so fetch it with the client and
 * turn it into a Blob URL. Show it in an <iframe src={url}> or window.open(url).
 * Call URL.revokeObjectURL(url) when you are done (e.g. in a useEffect cleanup).
 * Errors (403, 404) arrive as a Blob; core/api/client.ts reads them back into the JSON error,
 * so getErrorMessage(error) shows the server's message as for any other call.
 */
export async function getInvoicePrintUrl(id: number): Promise<string> {
  const { data } = await apiClient.get<Blob>(`/api/billing/invoices/${id}/print`, {
    responseType: 'blob',
    headers: { Accept: 'text/html' },
  });
  return URL.createObjectURL(new Blob([data], { type: 'text/html' }));
}

/** POST /api/billing/calculate (ADMIN, SALES_STAFF): price preview. */
export async function calculateBill(body: BillCalculationRequest): Promise<BillCalculation> {
  const { data } = await apiClient.post<BillCalculation>('/api/billing/calculate', body);
  return data;
}
