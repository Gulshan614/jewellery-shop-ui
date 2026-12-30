/** DTOs for /api/billing (docs/BACKEND-API-REFERENCE.md, section 10). */
import type { Decimal, LocalDateTime } from '@/core/types/common';
import type { DiscountType, InvoiceStatus, MakingChargeType } from '@/core/types/enums';

export interface InvoiceItem {
  productId: number;
  quantity: number;
  netWeight: Decimal;
  ratePerGram: Decimal;
  metalValue: Decimal;
  makingCharge: Decimal;
  lineTotal: Decimal;
}

export interface Invoice {
  id: number;
  invoiceNumber: string;
  customerId: number;
  orderId: number;
  /** A PAID invoice goes back to GENERATED after a refund that leaves it under-paid. */
  status: InvoiceStatus;
  createdAt: LocalDateTime;
  items: InvoiceItem[];
  subtotal: Decimal;
  discount: Decimal;
  taxableAmount: Decimal;
  tax: Decimal;
  grandTotal: Decimal;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerAddress: string;
}

/**
 * POST /api/billing/invoices. Body is ONLY the order id; everything else is copied from the order.
 * Order must be CONFIRMED or READY_FOR_BILLING (else 400). One active invoice per order (else 409).
 */
export interface CreateInvoiceRequest {
  orderId: number;
}

/** POST /api/billing/calculate: what-if price preview, not an invoice. */
export interface BillCalculationRequest {
  items: {
    productId?: number;
    netWeight: Decimal;
    ratePerGram: Decimal;
    makingChargeType: MakingChargeType;
    makingChargeValue: Decimal;
  }[];
  discountType: DiscountType;
  discountValue: Decimal;
}

export interface BillCalculation {
  items: { productId: number | null; metalValue: Decimal; makingCharge: Decimal; lineTotal: Decimal }[];
  subtotal: Decimal;
  discount: Decimal;
  taxableAmount: Decimal;
  tax: Decimal;
  grandTotal: Decimal;
}
