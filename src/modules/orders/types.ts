/** DTOs for /api/orders (docs/BACKEND-API-REFERENCE.md, section 9). */
import type { Decimal, LocalDateTime, PageParams } from '@/core/types/common';
import type { OrderPaymentStatus, OrderStatus } from '@/core/types/enums';

export interface OrderItem {
  id: number;
  productId: number;
  productSku: string;
  productName: string;
  quantity: number;
  netWeight: Decimal;
  metalRateId: number;
  ratePerGram: Decimal;
  metalValue: Decimal;
  makingCharge: Decimal;
  lineTotal: Decimal;
}

export interface Order {
  id: number;
  orderNumber: string;
  customerId: number;
  orderStatus: OrderStatus;
  /** Updated automatically by payments. Display only. */
  paymentStatus: OrderPaymentStatus;
  subtotalAmount: Decimal;
  discountAmount: Decimal;
  taxRatePercent: Decimal;
  taxAmount: Decimal;
  totalAmount: Decimal;
  items: OrderItem[];
  createdBy: string;
  createdAt: LocalDateTime;
  updatedBy: string | null;
  updatedAt: LocalDateTime | null;
}

/**
 * POST /api/orders. Send ONLY product ids and quantities: the server prices everything
 * (current metal rate + making charge + 3% tax). 1-50 items, quantity 1-1000.
 */
export interface CreateOrderRequest {
  customerId: number;
  discountAmount?: Decimal;
  items: { productId: number; quantity: number }[];
}

export interface OrderSearchParams extends PageParams {
  customerId?: number;
  status?: OrderStatus | '';
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
}
