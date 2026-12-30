/** Shared types used across modules. Module-specific DTOs live in src/modules/<module>/types.ts. */

/** Backend `LocalDateTime`, e.g. "2026-12-24T10:30:00" (no time zone; shop local time). */
export type LocalDateTime = string;

/** Backend `LocalDate`, e.g. "2026-12-24". */
export type LocalDate = string;

/**
 * Money and weights arrive as JSON numbers (BigDecimal on the server), e.g. 146775.00.
 * Display them with the helpers in core/utils/format.ts; let the server do the maths.
 */
export type Decimal = number;

/** Common query parameters for paged endpoints (page starts at 0). */
export interface PageParams {
  page?: number;
  size?: number;
}

export interface SortParams {
  sortBy?: string;
  direction?: 'ASC' | 'DESC';
}

/** Body for the many `PATCH .../status` endpoints that toggle `active`. */
export interface ActiveStatusRequest {
  active: boolean;
}
