import type { ReactNode } from 'react';
import { Inbox, TriangleAlert } from 'lucide-react';
import { getErrorMessage } from '@/core/api/errors';
import { Button } from './Button';

/** Shown when a list or search has no results. */
export function EmptyState({
  title = 'Nothing here yet',
  message,
  action,
}: {
  title?: string;
  message?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
      <Inbox className="mb-3 text-stone-300" size={36} aria-hidden="true" />
      <p className="font-medium text-stone-700">{title}</p>
      {message && <p className="mt-1 max-w-md text-sm text-stone-500">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Shown when a query failed. Pass the error from useQuery and its refetch. */
export function ErrorState({
  error,
  title = 'Could not load data',
  onRetry,
}: {
  error: unknown;
  title?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-12 text-center" role="alert">
      <TriangleAlert className="mb-3 text-red-400" size={36} aria-hidden="true" />
      <p className="font-medium text-stone-800">{title}</p>
      <p className="mt-1 max-w-md text-sm text-stone-500">{getErrorMessage(error)}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
