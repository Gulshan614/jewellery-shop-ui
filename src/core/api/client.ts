import axios, { AxiosHeaders } from 'axios';
import { sessionStore } from '@/core/auth/session';

/**
 * Backend base URL.
 * - Development: leave VITE_API_BASE_URL empty. Calls go to /api on the Vite dev server, which
 *   proxies them to VITE_DEV_BACKEND_URL (see vite.config.ts). No CORS needed.
 * - Deployed builds: set VITE_API_BASE_URL=https://your-backend (the backend must allow the UI
 *   origin in CORS_ALLOWED_ORIGINS).
 */
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

/** Full URL for a backend path, for the rare cases that cannot use apiClient (e.g. fetch for a Blob). */
export function apiUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}

/**
 * The ONE HTTP client of the app. Only module api.ts files use it; pages never do.
 * Paths always start with /api, e.g. apiClient.get('/api/customers').
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30_000,
  headers: { Accept: 'application/json' },
});

/**
 * Paths where a 401 must not end the session as "expired": login (wrong credentials) and logout
 * (AuthProvider.signOut clears the session itself, silently).
 */
const NO_SIGN_OUT_ON_401 = ['/api/auth/login', '/api/auth/logout'];

/** The Bearer token a request was sent with (null if none). */
function requestToken(headers: unknown): string | null {
  const value = AxiosHeaders.from(headers as AxiosHeaders).get('Authorization');
  return typeof value === 'string' && value.startsWith('Bearer ') ? value.slice(7) : null;
}

/**
 * Error responses of `responseType: 'blob'` requests (e.g. invoice print) arrive as a Blob.
 * Read it back into the JSON error object so parseApiError() shows the server's message.
 */
async function blobErrorToJson(data: unknown): Promise<unknown> {
  if (typeof Blob === 'undefined' || !(data instanceof Blob)) return data;
  try {
    return JSON.parse(await data.text()) as unknown;
  } catch {
    return data;
  }
}

apiClient.interceptors.request.use((config) => {
  const token = sessionStore.getToken();
  if (token) {
    config.headers = AxiosHeaders.from(config.headers);
    config.headers.set('Authorization', `Bearer ${token}`);
  }

  // Drop empty filter values so the backend never receives `?status=` (axios already drops undefined/null).
  if (config.params && typeof config.params === 'object') {
    config.params = Object.fromEntries(
      Object.entries(config.params as Record<string, unknown>).filter(([, v]) => v !== '' && v != null),
    );
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (axios.isAxiosError(error) && error.response) {
      error.response.data = await blobErrorToJson(error.response.data);
    }
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const url = error.config?.url ?? '';
      const current = sessionStore.getToken();
      // Only the CURRENT session's token can end the session. A slow request sent with an older
      // token (before a re-login) must not sign out the user who just signed in.
      const sentWithCurrentToken = current !== null && requestToken(error.config?.headers) === current;
      if (sentWithCurrentToken && !NO_SIGN_OUT_ON_401.some((path) => url.endsWith(path))) {
        // Token expired or revoked: end the session. RequireAuth then redirects to /login.
        sessionStore.clear('expired');
      }
    }
    return Promise.reject(error);
  },
);
