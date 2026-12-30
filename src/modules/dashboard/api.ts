/**
 * Dashboard data comes from other modules. Re-exported here so the dashboard pages have one import
 * place. Keep using each module's own query keys so cache invalidation works across the app.
 */
export { getDailySales, reportKeys } from '@/modules/reports/api';
export { getLowStock, inventoryKeys } from '@/modules/inventory/api';
export { getCurrentRates, metalRateKeys } from '@/modules/metal-rates/api';
