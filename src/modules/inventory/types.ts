/** DTOs for /api/inventory (docs/BACKEND-API-REFERENCE.md, section 7). */
import type { LocalDateTime, PageParams } from '@/core/types/common';

export const MOVEMENT_TYPES = ['STOCK_IN', 'SALE', 'RETURN', 'ADJUSTMENT'] as const;
/** STOCK_IN = received, SALE = order confirmed, RETURN = order cancelled, ADJUSTMENT = manual fix. */
export type MovementType = (typeof MOVEMENT_TYPES)[number];

export interface Inventory {
  productId: number;
  availableQuantity: number;
  reorderLevel: number;
  /** true when availableQuantity <= reorderLevel. */
  lowStock: boolean;
  updatedAt: LocalDateTime;
}

export interface StockMovement {
  id: number;
  productId: number;
  movementType: MovementType;
  /** Positive for stock in / return, negative for sale / reduction. */
  quantityChange: number;
  balanceAfter: number;
  /** e.g. 'ORDER' with referenceId = order number for SALE / RETURN; null for manual moves. */
  referenceType: string | null;
  referenceId: string | null;
  reason: string | null;
  createdBy: string;
  createdAt: LocalDateTime;
}

/** POST /api/inventory (ADMIN): start tracking stock for a product (once per product). */
export interface CreateInventoryRequest {
  productId: number;
  initialQuantity: number;
  reorderLevel: number;
}

/** POST /api/inventory/{productId}/stock-in (ADMIN). quantity >= 1, reason required (<= 255). */
export interface StockInRequest {
  quantity: number;
  reason: string;
}

/** POST /api/inventory/{productId}/adjust (ADMIN). quantityChange may be negative; reason required. */
export interface AdjustStockRequest {
  quantityChange: number;
  reason: string;
}

export interface ReorderLevelRequest {
  reorderLevel: number;
}

export interface Availability {
  productId: number;
  requestedQuantity: number;
  available: boolean;
}

export type MovementParams = PageParams;
