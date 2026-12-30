/**
 * Display formatting. Always format at the edge (in JSX), keep raw numbers/strings in state.
 */

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const number = new Intl.NumberFormat('en-IN');

const weight = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 3, maximumFractionDigits: 3 });

const date = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

const dateTime = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const DASH = '—';

/** 146775 -> "₹1,46,775.00" (Indian digit grouping). */
export function formatINR(value: number | null | undefined): string {
  return value == null || Number.isNaN(value) ? DASH : inr.format(value);
}

/** 125000 -> "1,25,000". */
export function formatNumber(value: number | null | undefined): string {
  return value == null || Number.isNaN(value) ? DASH : number.format(value);
}

/** Grams with 3 decimals: 9.5 -> "9.500 g". */
export function formatWeight(grams: number | null | undefined): string {
  return grams == null || Number.isNaN(grams) ? DASH : `${weight.format(grams)} g`;
}

/** Percent: 3 -> "3%". */
export function formatPercent(value: number | null | undefined): string {
  return value == null ? DASH : `${number.format(value)}%`;
}

function toDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  // Backend LocalDateTime has no zone ("2026-12-24T10:30:00"); JS reads it as local time (shop time).
  // A bare LocalDate ("2026-12-24") would be read as UTC, so add a time to keep it local.
  const parsed =
    value instanceof Date ? value : new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/** "2026-12-24" or "2026-12-24T10:30:00" -> "24 Dec 2026". */
export function formatDate(value: string | Date | null | undefined): string {
  const d = toDate(value);
  return d ? date.format(d) : DASH;
}

/** "2026-12-24T10:30:00" -> "24 Dec 2026, 10:30 am". */
export function formatDateTime(value: string | Date | null | undefined): string {
  const d = toDate(value);
  return d ? dateTime.format(d) : DASH;
}

/**
 * Value of an <input type="datetime-local"> ("2026-12-24T10:30") -> backend LocalDateTime
 * ("2026-12-24T10:30:00"). Empty input -> undefined (so the field is left out of the request).
 */
export function toLocalDateTime(inputValue: string | null | undefined): string | undefined {
  if (!inputValue) return undefined;
  return inputValue.length === 16 ? `${inputValue}:00` : inputValue;
}

/** Today as a backend LocalDate ("2026-12-24") in the browser's time zone. */
export function todayLocalDate(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
