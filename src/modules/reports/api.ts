import { apiClient } from '@/core/api/client';
import type { LocalDate } from '@/core/types/common';
import type {
  DailySalesReport,
  DateRangeParams,
  InventoryReport,
  ProductSalesReport,
  SalesRangeReport,
} from './types';

export const reportKeys = {
  all: ['reports'] as const,
  daily: (date: LocalDate) => [...reportKeys.all, 'daily', date] as const,
  sales: (params: DateRangeParams) => [...reportKeys.all, 'sales', params] as const,
  productSales: (params: DateRangeParams & { limit?: number }) =>
    [...reportKeys.all, 'products', params] as const,
  inventory: (lowStockOnly: boolean) => [...reportKeys.all, 'inventory', lowStockOnly] as const,
};

/** GET /api/reports/daily-sales?date= (ADMIN). */
export async function getDailySales(date: LocalDate): Promise<DailySalesReport> {
  const { data } = await apiClient.get<DailySalesReport>('/api/reports/daily-sales', { params: { date } });
  return data;
}

/** GET /api/reports/sales?from=&to= (ADMIN): totals plus one row per day. */
export async function getSalesReport(params: DateRangeParams): Promise<SalesRangeReport> {
  const { data } = await apiClient.get<SalesRangeReport>('/api/reports/sales', { params });
  return data;
}

/** GET /api/reports/product-sales?from=&to=&limit= (ADMIN): best sellers. */
export async function getProductSales(
  params: DateRangeParams & { limit?: number },
): Promise<ProductSalesReport> {
  const { data } = await apiClient.get<ProductSalesReport>('/api/reports/product-sales', { params });
  return data;
}

/** GET /api/reports/inventory?lowStockOnly= (ADMIN): stock with product names. */
export async function getInventoryReport(lowStockOnly = false): Promise<InventoryReport> {
  const { data } = await apiClient.get<InventoryReport>('/api/reports/inventory', {
    params: { lowStockOnly },
  });
  return data;
}
