import type { ModuleDefinition } from '@/core/types/module';
import { auditModule } from './audit';
import { authModule } from './auth';
import { billingModule } from './billing';
import { customersModule } from './customers';
import { dashboardModule } from './dashboard';
import { inventoryModule } from './inventory';
import { metalRatesModule } from './metal-rates';
import { notificationsModule } from './notifications';
import { ordersModule } from './orders';
import { paymentsModule } from './payments';
import { productsModule } from './products';
import { reportsModule } from './reports';
import { staffModule } from './staff';

/**
 * All feature modules. The router (src/app/router.tsx) and the sidebar are generated from this list.
 * Order here = order in the sidebar. Adding a module = create its folder + add ONE line here.
 */
export const modules: ModuleDefinition[] = [
  authModule,
  dashboardModule,
  ordersModule,
  customersModule,
  productsModule,
  inventoryModule,
  metalRatesModule,
  billingModule,
  paymentsModule,
  reportsModule,
  notificationsModule,
  staffModule,
  auditModule,
];
