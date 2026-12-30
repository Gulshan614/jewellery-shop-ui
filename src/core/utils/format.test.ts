import { describe, expect, it } from 'vitest';
import { formatDate, formatINR, formatWeight, toLocalDateTime } from './format';

describe('format', () => {
  it('formats rupees with Indian digit grouping', () => {
    expect(formatINR(146775)).toBe('₹1,46,775.00');
    expect(formatINR(null)).toBe('—');
  });

  it('formats weights with 3 decimals', () => {
    expect(formatWeight(9.5)).toBe('9.500 g');
  });

  it('reads a bare LocalDate as a local date (no time-zone shift)', () => {
    expect(formatDate('2026-12-24')).toBe('24 Dec 2026');
    expect(formatDate('not a date')).toBe('—');
  });

  it('turns a datetime-local value into a backend LocalDateTime', () => {
    expect(toLocalDateTime('2026-12-24T10:30')).toBe('2026-12-24T10:30:00');
    expect(toLocalDateTime('')).toBeUndefined();
  });
});
