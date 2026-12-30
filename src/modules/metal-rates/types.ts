/** DTOs for /api/metal-rates (docs/BACKEND-API-REFERENCE.md, section 5). */
import type { Decimal, LocalDateTime, PageParams } from '@/core/types/common';
import type { MetalType, Purity } from '@/core/types/enums';

export interface MetalRate {
  id: number;
  metalType: MetalType;
  purity: Purity;
  ratePerGram: Decimal;
  currency: string;
  effectiveFrom: LocalDateTime;
  remarks: string | null;
  createdBy: string;
  createdAt: LocalDateTime;
}

/** POST /api/metal-rates (ADMIN). effectiveFrom: empty = now; must not be in the past. */
export interface MetalRateRequest {
  metalType: MetalType;
  purity: Purity;
  ratePerGram: Decimal;
  effectiveFrom?: LocalDateTime;
  remarks?: string;
}

/** GET /api/metal-rates/history filters (all optional). Max page size 100. */
export interface MetalRateHistoryParams extends PageParams {
  metalType?: MetalType | '';
  purity?: Purity | '';
  from?: LocalDateTime;
  to?: LocalDateTime;
}

export interface MetalValueRequest {
  metalType: MetalType;
  purity: Purity;
  netWeight: Decimal;
  at?: LocalDateTime;
}

export interface MetalValue {
  metalType: MetalType;
  purity: Purity;
  netWeight: Decimal;
  rateId: number;
  ratePerGram: Decimal;
  currency: string;
  rateEffectiveFrom: LocalDateTime;
  metalValue: Decimal;
}
