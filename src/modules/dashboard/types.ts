/**
 * The dashboard has no endpoints of its own. It reuses other modules' API functions and types:
 *   reports (daily sales, ADMIN), inventory (low stock), metal-rates (current rates).
 * Import them from those modules' api.ts / types.ts; do not copy them here.
 */
export type { DailySalesReport, SalesSummary } from '@/modules/reports/types';
export type { Inventory } from '@/modules/inventory/types';
export type { MetalRate } from '@/modules/metal-rates/types';
