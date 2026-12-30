import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { apiClient } from '@/core/api/client';
import type { Role } from '@/core/types/enums';
import { decodeJwtExpiry, isExpired, sessionStore, type Session } from './session';

/** What POST /api/auth/login returns. */
export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  userId: number;
  name: string;
  email: string;
  role: Role;
}

interface AuthContextValue {
  session: Session | null;
  user: Session | null;
  isAuthenticated: boolean;
  /** Store the session after a successful login call (see modules/auth). */
  signIn: (response: LoginResponse) => void;
  /** Revoke the token on the server (best effort) and clear the session. */
  signOut: () => Promise<void>;
  hasRole: (...roles: readonly Role[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const session = useSyncExternalStore(sessionStore.subscribe, sessionStore.get, sessionStore.get);
  const queryClient = useQueryClient();

  // When the session ends (logout, 401, expiry) drop all cached server data so the next
  // user never sees the previous user's data. Show a message if it expired.
  useEffect(() => {
    if (session) return;
    queryClient.clear();
    if (sessionStore.takeSignOutReason() === 'expired') {
      toast.error('Your session has expired. Please sign in again.', { id: 'session-expired' });
    }
  }, [session, queryClient]);

  // Sign out automatically when the JWT `exp` time is reached.
  useEffect(() => {
    if (!session?.expiresAt) return;
    const delay = session.expiresAt - Date.now();
    if (delay <= 0) {
      sessionStore.clear('expired');
      return;
    }
    // setTimeout cannot wait longer than ~24.8 days; tokens live 1 hour, so this is fine.
    const timer = window.setTimeout(() => sessionStore.clear('expired'), Math.min(delay, 2 ** 31 - 1));
    return () => window.clearTimeout(timer);
  }, [session]);

  // Also check when the tab becomes visible again (timers are throttled in background tabs).
  useEffect(() => {
    const onVisible = () => {
      const s = sessionStore.get();
      if (document.visibilityState === 'visible' && s && isExpired(s)) sessionStore.clear('expired');
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  const signIn = useCallback((response: LoginResponse) => {
    sessionStore.set({
      token: response.accessToken,
      userId: response.userId,
      name: response.name,
      email: response.email,
      role: response.role,
      expiresAt: decodeJwtExpiry(response.accessToken),
    });
  }, []);

  const signOut = useCallback(async () => {
    const current = sessionStore.get();
    try {
      // 204; the token is revoked on the server. An already expired token needs no revoking
      // (the server would answer 401), so skip the call. Other failures are ignored.
      if (current && !isExpired(current)) await apiClient.post('/api/auth/logout');
    } catch {
      // ignore
    } finally {
      // Always a plain sign-out, never "session expired", even if the token had run out.
      sessionStore.clear('logout');
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session,
      isAuthenticated: session !== null,
      signIn,
      signOut,
      hasRole: (...roles) => session !== null && roles.includes(session.role),
    }),
    [session, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Access the current user, signIn/signOut and role checks from any component. */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}

/** True when the signed-in user has one of the given roles. */
export function useHasRole(...roles: readonly Role[]): boolean {
  return useAuth().hasRole(...roles);
}
