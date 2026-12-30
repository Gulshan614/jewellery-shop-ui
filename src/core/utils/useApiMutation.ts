import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getErrorMessage, parseApiError } from '@/core/api/errors';

export interface ApiMutationOptions<TData, TVariables> {
  /** Toast after success, e.g. 'Rate added'. A function receives the response. Omit for no toast. */
  successMessage?: string | ((data: TData, variables: TVariables) => string);
  /**
   * Error toast. Default: the server's message. Set false to handle errors yourself.
   * Validation errors with fieldErrors still toast the summary message unless you set false.
   */
  errorToast?: boolean;
  /** Query keys to refetch after success, e.g. [metalRateKeys.all]. Prefix match. */
  invalidate?: QueryKey[];
  onSuccess?: (data: TData, variables: TVariables) => void;
  onError?: (error: unknown, variables: TVariables) => void;
}

/**
 * useMutation with the team's defaults: success toast, error toast with the backend message,
 * and cache invalidation. Use it for every create/update/delete/action call.
 *
 *   const addRate = useApiMutation(createMetalRate, {
 *     successMessage: 'Rate added',
 *     invalidate: [metalRateKeys.all],
 *     onSuccess: () => close(),
 *   });
 *   addRate.mutate(values);   // addRate.isPending while saving
 */
export function useApiMutation<TData, TVariables = void>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options: ApiMutationOptions<TData, TVariables> = {},
) {
  const queryClient = useQueryClient();
  const { successMessage, errorToast = true, invalidate = [], onSuccess, onError } = options;

  return useMutation<TData, unknown, TVariables>({
    mutationFn,
    onSuccess: async (data, variables) => {
      await Promise.all(invalidate.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
      if (successMessage) {
        toast.success(
          typeof successMessage === 'function' ? successMessage(data, variables) : successMessage,
        );
      }
      onSuccess?.(data, variables);
    },
    onError: (error, variables) => {
      // 401 is handled globally (sign out + message), so do not toast it twice.
      if (errorToast && parseApiError(error).status !== 401) {
        toast.error(getErrorMessage(error));
      }
      onError?.(error, variables);
    },
  });
}
