/**
 * Backend enums: the single source of truth in the UI.
 *
 * Values are copied exactly from docs/BACKEND-API-REFERENCE.md (section 2). They are part of the
 * API contract, so never re-declare them inside a module: import from here.
 *
 * Pattern: a `const` array (usable for <Select> options and zod's z.enum) plus a type derived from it.
 */

export const ROLES = ['ADMIN', 'SALES_STAFF'] as const;
export type Role = (typeof ROLES)[number];

export const METAL_TYPES = ['GOLD', 'SILVER', 'PLATINUM'] as const;
export type MetalType = (typeof METAL_TYPES)[number];

export const PURITIES = ['K18', 'K22', 'K24', 'SILVER_925', 'PLATINUM_950'] as const;
export type Purity = (typeof PURITIES)[number];

/** Which purities the backend accepts for each metal (any other pair is rejected with 400). */
export const PURITIES_BY_METAL: Record<MetalType, readonly Purity[]> = {
  GOLD: ['K18', 'K22', 'K24'],
  SILVER: ['SILVER_925'],
  PLATINUM: ['PLATINUM_950'],
};

export const MAKING_CHARGE_TYPES = ['FIXED', 'PER_GRAM', 'PERCENTAGE'] as const;
export type MakingChargeType = (typeof MAKING_CHARGE_TYPES)[number];

export const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'IN_PROGRESS',
  'READY_FOR_BILLING',
  'COMPLETED',
  'DELIVERED',
  'CANCELLED',
  'REJECTED',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Allowed order status moves (backend rejects anything else). Show buttons only for these. */
export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ['CONFIRMED', 'REJECTED', 'CANCELLED'],
  CONFIRMED: ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['READY_FOR_BILLING', 'CANCELLED'],
  READY_FOR_BILLING: ['COMPLETED', 'CANCELLED'],
  COMPLETED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
  REJECTED: [],
};

export const ORDER_PAYMENT_STATUSES = ['UNPAID', 'PARTIALLY_PAID', 'PAID', 'REFUNDED'] as const;
export type OrderPaymentStatus = (typeof ORDER_PAYMENT_STATUSES)[number];

export const INVOICE_STATUSES = ['GENERATED', 'PAID', 'CANCELLED'] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export const PAYMENT_METHODS = ['CASH', 'UPI', 'CARD', 'BANK_TRANSFER'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_STATUSES = [
  'PENDING',
  'COMPLETED',
  'FAILED',
  'CANCELLED',
  'PARTIALLY_REFUNDED',
  'REFUNDED',
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const DISCOUNT_TYPES = ['NONE', 'PERCENTAGE', 'FLAT'] as const;
export type DiscountType = (typeof DISCOUNT_TYPES)[number];

export const AUDIT_ACTIONS = [
  'SALES_STAFF_CREATED',
  'SALES_STAFF_UPDATED',
  'SALES_STAFF_ACTIVATED',
  'SALES_STAFF_DEACTIVATED',
  'METAL_RATE_CREATED',
  'METAL_RATE_DELETED',
  'ORDER_CREATED',
  'ORDER_STATUS_CHANGED',
  'ORDER_PAYMENT_STATUS_CHANGED',
] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

/** Known notification types. Manual notifications may use any other string. */
export const NOTIFICATION_TYPES = ['ORDER_CONFIRMED', 'ORDER_CANCELLED', 'LOW_STOCK'] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const NOTIFICATION_STATUSES = ['CREATED', 'RETRY_PENDING', 'SENT', 'FAILED'] as const;
export type NotificationStatus = (typeof NOTIFICATION_STATUSES)[number];

/** Human-friendly labels where the automatic Title Case is not good enough. */
const LABELS: Record<string, string> = {
  SALES_STAFF: 'Sales staff',
  K18: '18K',
  K22: '22K',
  K24: '24K',
  SILVER_925: 'Silver 925',
  PLATINUM_950: 'Platinum 950',
  PER_GRAM: 'Per gram',
  UPI: 'UPI',
  BANK_TRANSFER: 'Bank transfer',
  NONE: 'No discount',
  FLAT: 'Flat amount',
};

/**
 * Display label for any enum value: label('READY_FOR_BILLING') -> 'Ready for billing'.
 * Never show raw enum values to users; never send labels to the backend.
 */
export function label(value: string | null | undefined): string {
  if (!value) return '';
  const known = LABELS[value];
  if (known) return known;
  const words = value.toLowerCase().split('_');
  return words.map((w, i) => (i === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w)).join(' ');
}

/** Options for a <Select> built from one of the arrays above. */
export function enumOptions<T extends string>(values: readonly T[]): { value: T; label: string }[] {
  return values.map((value) => ({ value, label: label(value) }));
}
