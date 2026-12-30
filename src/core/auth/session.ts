import type { Role } from '@/core/types/enums';

/**
 * The signed-in user's session, kept outside React so the API client can read the token.
 * Stored in sessionStorage: it survives a page refresh but not closing the tab, and it is not
 * shared between tabs. React code reads it through useAuth() (core/auth/AuthContext.tsx).
 */
export interface Session {
  token: string;
  userId: number;
  name: string;
  email: string;
  role: Role;
  /** Epoch milliseconds from the JWT `exp` claim (null if the token has none). */
  expiresAt: number | null;
}

/** Why the session ended; the AuthProvider shows a message for 'expired'. */
export type SignOutReason = 'logout' | 'expired';

/** Who was signed in before the session ended, and why it ended. */
export interface EndedSession {
  userId: number;
  reason: SignOutReason;
}

const STORAGE_KEY = 'jms.session';

type Listener = () => void;
const listeners = new Set<Listener>();
let current: Session | null = load();
let lastSignOutReason: SignOutReason | null = null;
/** The last session that ended in this tab (kept in memory only), see RequireAuth. */
let lastEnded: EndedSession | null = null;

function load(): Session | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as Session;
    if (isExpired(session)) {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

function emit() {
  listeners.forEach((listener) => listener());
}

export function isExpired(session: Session, now = Date.now()): boolean {
  return session.expiresAt !== null && session.expiresAt <= now;
}

/** Reads the `exp` claim (seconds) of a JWT without verifying it; the server verifies. */
export function decodeJwtExpiry(token: string): number | null {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const claims = JSON.parse(atob(padded)) as { exp?: number };
    return typeof claims.exp === 'number' ? claims.exp * 1000 : null;
  } catch {
    return null;
  }
}

export const sessionStore = {
  get(): Session | null {
    return current;
  },

  getToken(): string | null {
    return current?.token ?? null;
  },

  set(session: Session) {
    current = session;
    lastSignOutReason = null;
    lastEnded = null;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Storage blocked (private mode etc.): the session still works until refresh.
    }
    emit();
  },

  clear(reason: SignOutReason) {
    if (!current) return;
    lastEnded = { userId: current.userId, reason };
    current = null;
    lastSignOutReason = reason;
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    emit();
  },

  /** The session that ended last in this tab (null after a sign-in or in a fresh tab). Not consumed. */
  getLastEnded(): EndedSession | null {
    return lastEnded;
  },

  /** Returns and forgets why the last session ended. */
  takeSignOutReason(): SignOutReason | null {
    const reason = lastSignOutReason;
    lastSignOutReason = null;
    return reason;
  },

  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
