import type { ReactNode } from 'react';
import { label } from '@/core/types/enums';
import { cn } from '@/core/utils/cn';

export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'brand';

const TONES: Record<Tone, string> = {
  neutral: 'bg-stone-100 text-stone-700 ring-stone-200',
  info: 'bg-sky-50 text-sky-700 ring-sky-200',
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  warning: 'bg-amber-50 text-amber-800 ring-amber-200',
  danger: 'bg-red-50 text-red-700 ring-red-200',
  brand: 'bg-gold-50 text-gold-700 ring-gold-200',
};

export function Badge({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Colour for every status value the backend sends (order, payment, invoice, notification). */
const STATUS_TONES: Record<string, Tone> = {
  // Order status
  PENDING: 'warning',
  CONFIRMED: 'info',
  IN_PROGRESS: 'info',
  READY_FOR_BILLING: 'brand',
  COMPLETED: 'success',
  DELIVERED: 'success',
  CANCELLED: 'neutral',
  REJECTED: 'danger',
  // Order payment status
  UNPAID: 'warning',
  PARTIALLY_PAID: 'info',
  PAID: 'success',
  REFUNDED: 'neutral',
  // Invoice status
  GENERATED: 'info',
  // Payment status
  FAILED: 'danger',
  PARTIALLY_REFUNDED: 'warning',
  // Notification status
  CREATED: 'info',
  RETRY_PENDING: 'warning',
  SENT: 'success',
};

/** Badge for any backend status enum: <StatusBadge status={order.orderStatus} />. */
export function StatusBadge({
  status,
  className,
}: {
  status: string | null | undefined;
  className?: string;
}) {
  if (!status) return null;
  return (
    <Badge tone={STATUS_TONES[status] ?? 'neutral'} className={className}>
      {label(status)}
    </Badge>
  );
}

/** Active / Inactive badge for customers, products and staff. */
export function ActiveBadge({ active }: { active: boolean }) {
  return <Badge tone={active ? 'success' : 'neutral'}>{active ? 'Active' : 'Inactive'}</Badge>;
}
