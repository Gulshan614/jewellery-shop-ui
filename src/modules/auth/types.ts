/** DTOs for /api/auth (docs/BACKEND-API-REFERENCE.md, section 3). */

export type { LoginResponse } from '@/core/auth';

export interface LoginRequest {
  email: string;
  password: string;
}
