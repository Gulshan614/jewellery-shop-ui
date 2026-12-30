import axios from 'axios';
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

/** The error JSON every backend error uses (see docs/BACKEND-API-REFERENCE.md, section 1). */
export interface ApiErrorBody {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  /** Only for validation errors: field name -> message. */
  fieldErrors?: Record<string, string> | null;
}

/** A normalised error the UI can always rely on. */
export interface ApiError {
  /** HTTP status, or null when the server could not be reached at all. */
  status: number | null;
  /** A message that is safe to show to the user. */
  message: string;
  fieldErrors: Record<string, string>;
}

const GENERIC: Record<number, string> = {
  401: 'Your session has ended. Please sign in again.',
  403: 'You are not allowed to do this.',
  404: 'Not found.',
  409: 'This conflicts with existing data.',
  500: 'Something went wrong on the server. Please try again.',
};

const UNREACHABLE = 'Cannot reach the server. Check that the backend is running.';

function isApiErrorBody(data: unknown): data is ApiErrorBody {
  return typeof data === 'object' && data !== null && 'message' in data && 'status' in data;
}

/** Turns anything thrown by an API call into an ApiError. */
export function parseApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const response = error.response;
    if (!response) {
      return { status: null, message: UNREACHABLE, fieldErrors: {} };
    }
    // When the backend is down the Vite dev proxy answers 500 (ECONNREFUSED) and a hosting proxy
    // answers 502/503/504, all without the backend's JSON error body.
    if (response.status >= 500 && !isApiErrorBody(response.data)) {
      return { status: response.status, message: UNREACHABLE, fieldErrors: {} };
    }
    if (isApiErrorBody(response.data)) {
      const body = response.data;
      const fieldErrors = body.fieldErrors ?? {};
      // For validation errors the backend's message is only "Request validation failed"; the useful
      // text is in fieldErrors, so show that when a form can't place it next to a field.
      const details = Object.values(fieldErrors).filter(Boolean);
      const message =
        details.length > 0 && /validation failed/i.test(body.message ?? '')
          ? details.join(' ')
          : body.message || GENERIC[response.status] || body.error || 'Request failed.';
      return { status: response.status, message, fieldErrors };
    }
    return {
      status: response.status,
      message: GENERIC[response.status] ?? `Request failed (HTTP ${response.status}).`,
      fieldErrors: {},
    };
  }
  if (error instanceof Error) {
    return { status: null, message: error.message, fieldErrors: {} };
  }
  return { status: null, message: 'Unexpected error.', fieldErrors: {} };
}

/** Shortcut for toasts and error states. */
export function getErrorMessage(error: unknown): string {
  return parseApiError(error).message;
}

/**
 * Backend fieldErrors key -> react-hook-form field path.
 * Spring reports array fields as `items[0].quantity`; react-hook-form (useFieldArray) names them
 * `items.0.quantity`. Plain keys (`email`) are returned unchanged.
 */
export function toFormFieldPath(key: string): string {
  return key.replace(/\[(\d+)\]/g, '.$1');
}

/**
 * The form's field names: either a list (`['email', 'password']`) or the form values object
 * (`getValues()`), whose top-level keys are used. Give every field a default value so it is listed.
 */
export type KnownFields = readonly string[] | FieldValues;

/**
 * Copies the server's fieldErrors onto react-hook-form fields so they appear under the inputs.
 * Keep form fields named like the request DTO fields so the keys match.
 *
 * - Only keys that belong to the form are applied: a key matches when its path (after
 *   `items[0].quantity` -> `items.0.quantity`) equals a known field or starts with `<field>.`,
 *   so `items` in the known fields covers every row of a field array.
 * - Keys that match nothing are ignored, e.g. `getRateHistory.size` (method-parameter constraint
 *   violations are reported as `methodName.param`) or a DTO field the form does not have.
 * - Returns true only when at least one error was applied. When it returns false, show
 *   `parseApiError(error).message` instead, otherwise the user sees nothing.
 *
 *   onError: (error) => {
 *     if (!applyFieldErrors(error, setError, getValues())) setFormError(getErrorMessage(error));
 *   }
 */
export function applyFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  knownFields: KnownFields,
): boolean {
  const names: readonly string[] = Array.isArray(knownFields)
    ? (knownFields as readonly string[])
    : Object.keys(knownFields);
  const { fieldErrors } = parseApiError(error);
  let applied = 0;
  for (const [key, message] of Object.entries(fieldErrors)) {
    const path = toFormFieldPath(key);
    if (!names.some((name) => path === name || path.startsWith(`${name}.`))) continue;
    setError(path as Path<T>, { type: 'server', message }, { shouldFocus: applied === 0 });
    applied += 1;
  }
  return applied > 0;
}
