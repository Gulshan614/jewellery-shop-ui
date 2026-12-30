import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { parseApiError } from '@/core/api/errors';
import { AuthProvider } from '@/core/auth';

/**
 * One QueryClient for the whole app (server-state cache).
 * - Data counts as fresh for 30 s, so switching pages does not refetch everything.
 * - Client errors (4xx) are not retried: retrying a 403/404 will not help.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        const status = parseApiError(error).status;
        if (status !== null && status >= 400 && status < 500) return false;
        return failureCount < 2;
      },
    },
    mutations: {
      retry: false,
    },
  },
});

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>{children}</AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: { fontSize: '0.875rem' },
          success: { iconTheme: { primary: '#7a2638', secondary: '#fff' } },
        }}
      />
    </QueryClientProvider>
  );
}
