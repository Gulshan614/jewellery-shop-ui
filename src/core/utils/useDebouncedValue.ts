import { useEffect, useState } from 'react';

/**
 * Returns `value` only after it stopped changing for `delayMs`.
 * Use for search boxes so the API is not called on every key press:
 *   const debouncedKeyword = useDebouncedValue(keyword);
 *   useQuery({ queryKey: productKeys.search({ keyword: debouncedKeyword }), ... })
 */
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}
