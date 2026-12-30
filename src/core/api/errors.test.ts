import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';
import { describe, expect, it, vi } from 'vitest';
import { applyFieldErrors, parseApiError, toFormFieldPath } from './errors';

function apiError(status: number, body: unknown): AxiosError {
  const response = {
    status,
    statusText: '',
    data: body,
    headers: {},
    config: { headers: new AxiosHeaders() },
  } as AxiosResponse;
  return new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, response);
}

const validation = (fieldErrors: Record<string, string>) =>
  apiError(400, {
    timestamp: '2026-12-30T10:00:00',
    status: 400,
    error: 'Bad Request',
    message: 'Validation failed',
    path: '/api/orders',
    fieldErrors,
  });

describe('toFormFieldPath', () => {
  it('maps Spring array keys to react-hook-form paths', () => {
    expect(toFormFieldPath('items[0].quantity')).toBe('items.0.quantity');
    expect(toFormFieldPath('items[12].productId')).toBe('items.12.productId');
    expect(toFormFieldPath('email')).toBe('email');
  });
});

describe('applyFieldErrors', () => {
  it('applies matching keys and returns true', () => {
    const setError = vi.fn();
    const applied = applyFieldErrors(validation({ email: 'Invalid email' }), setError, ['email', 'password']);
    expect(applied).toBe(true);
    expect(setError).toHaveBeenCalledWith(
      'email',
      { type: 'server', message: 'Invalid email' },
      { shouldFocus: true },
    );
  });

  it('maps field-array keys and accepts the form values object', () => {
    const setError = vi.fn();
    const values = { customerId: 1, items: [{ productId: 3, quantity: 0 }] };
    expect(applyFieldErrors(validation({ 'items[0].quantity': 'Too small' }), setError, values)).toBe(true);
    expect(setError).toHaveBeenCalledWith('items.0.quantity', expect.anything(), expect.anything());
  });

  it('returns false when no key belongs to the form, so the caller shows the message', () => {
    const setError = vi.fn();
    const error = validation({ 'getRateHistory.size': 'must be less than or equal to 100' });
    expect(applyFieldErrors(error, setError, ['email'])).toBe(false);
    expect(setError).not.toHaveBeenCalled();
    // The generic "Validation failed" is replaced by the field details, so the user sees the reason.
    expect(parseApiError(error).message).toBe('must be less than or equal to 100');
  });

  it('keeps the backend message for non-validation errors', () => {
    expect(parseApiError(apiError(409, { status: 409, message: 'Product SKU already exists' })).message).toBe(
      'Product SKU already exists',
    );
  });

  it('returns false for errors without fieldErrors', () => {
    expect(applyFieldErrors(apiError(409, { status: 409, message: 'Duplicate' }), vi.fn(), ['email'])).toBe(
      false,
    );
  });
});
