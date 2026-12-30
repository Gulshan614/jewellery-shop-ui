/** DTOs for /api/payments (docs/BACKEND-API-REFERENCE.md, section 11). */
import type { Decimal, LocalDateTime } from '@/core/types/common';
import type { PaymentMethod, PaymentStatus } from '@/core/types/enums';

export interface Payment {
  id: number;
  /** true for sandbox/test payments. */
  test: boolean;
  invoiceId: number;
  amount: Decimal;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  refundedAmount: Decimal;
  currency: string;
  createdBy: string;
  externalReference: string | null;
  refundReason: string | null;
  paymentDate: LocalDateTime | null;
  createdAt: LocalDateTime;
  updatedAt: LocalDateTime;
}

/**
 * POST /api/payments -> Payment (PENDING). The order must have an invoice.
 * amount >= 0.01 (2 decimals); overpayment -> 400. externalReference <= 100 chars (UPI/card ref).
 */
export interface CreatePaymentRequest {
  orderId: number;
  amount: Decimal;
  paymentMethod: PaymentMethod;
  externalReference?: string;
}

/** POST /api/payments/{id}/refund (ADMIN). Cannot refund more than was paid. */
export interface RefundRequest {
  amount: Decimal;
  reason: string;
}
