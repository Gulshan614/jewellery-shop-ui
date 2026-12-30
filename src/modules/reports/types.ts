/** DTOs for /api/reports (ADMIN; docs/BACKEND-API-REFERENCE.md, section 14). */
import type { Decimal, LocalDate } from '@/core/types/common';

export interface SalesSummary {
  orderCount: number;
  subtotalAmount: Decimal;
  discountAmount: Decimal;
  taxAmount: Decimal;
  totalAmount: Decimal;
  refundedCount: number;
  refundedAmount: Decimal;
  netAmount: Decimal;
  cancelledCount: number;
}

export interface DailySalesReport {
  date: LocalDate;
  summary: SalesSummary;
}

export interface SalesRangeReport {
  from: LocalDate;
  to: LocalDate;
  totals: SalesSummary;
  days: DailySalesReport[];
}

export interface ProductSalesRow {
  rank: number;
  productId: number;
  sku: string;
  name: string;
  category: string;
  quantitySold: number;
  weightSold: Decimal;
  revenue: Decimal;
}

export interface ProductSalesReport {
  from: LocalDate;
  to: LocalDate;
  limit: number;
  products: ProductSalesRow[];
}

export interface InventoryReportRow {
  productId: number;
  sku: string;
  name: string;
  category: string;
  availableQuantity: number;
  reorderLevel: number;
  lowStock: boolean;
}

export interface InventoryReport {
  totalProducts: number;
  totalUnits: number;
  lowStockCount: number;
  items: InventoryReportRow[];
}

/** Both dates are required by the backend (ISO LocalDate, "2026-12-24"); from must be <= to. */
export interface DateRangeParams {
  from: LocalDate;
  to: LocalDate;
}
