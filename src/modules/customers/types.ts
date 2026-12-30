/** DTOs for /api/customers (docs/BACKEND-API-REFERENCE.md, section 8). */
import type { LocalDateTime } from '@/core/types/common';

export interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string;
  address: string;
  createdAt: LocalDateTime;
  active: boolean;
}

/**
 * POST / PUT body (ADMIN, SALES_STAFF). All fields required.
 * name <= 100, phone exactly 10 digits, valid email <= 150, address <= 255.
 * Phone and email must be unique -> 409.
 */
export interface CustomerRequest {
  name: string;
  phone: string;
  email: string;
  address: string;
}
