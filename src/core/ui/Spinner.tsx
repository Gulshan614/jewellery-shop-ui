import { LoaderCircle } from 'lucide-react';
import { cn } from '@/core/utils/cn';

export function Spinner({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <LoaderCircle size={size} className={cn('animate-spin text-brand-700', className)} aria-hidden="true" />
  );
}

/** Centered spinner with a label, for a whole page or section that is loading. */
export function LoadingBlock({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-sm text-stone-500" role="status">
      <Spinner />
      <span>{label}</span>
    </div>
  );
}
