import { apiClient } from '@/core/api/client';
import type { LoginRequest, LoginResponse } from './types';

/**
 * POST /api/auth/login (public) -> 200 LoginResponse.
 * Wrong email/password -> 401 (the client does NOT sign out for this URL).
 * Deactivated account -> 403.
 */
export async function login(body: LoginRequest): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>('/api/auth/login', body);
  return data;
}

// Logout (POST /api/auth/logout) is part of the session lifecycle, so it lives in
// core/auth (useAuth().signOut()) and is called from the top bar's "Sign out" button.
