import { apiClient } from '@/core/api/client';
import { toPaged, type Paged } from '@/core/api/paging';
import type { MetalType, Purity } from '@/core/types/enums';
import type {
  MetalRate,
  MetalRateHistoryParams,
  MetalRateRequest,
  MetalValue,
  MetalValueRequest,
} from './types';

/**
 * Query keys for this module. Every key starts with 'metal-rates', so
 * invalidateQueries({ queryKey: metalRateKeys.all }) refreshes everything in the module.
 */
export const metalRateKeys = {
  all: ['metal-rates'] as const,
  current: () => [...metalRateKeys.all, 'current'] as const,
  currentFor: (metalType: MetalType, purity: Purity) =>
    [...metalRateKeys.all, 'current', metalType, purity] as const,
  history: (params: MetalRateHistoryParams) => [...metalRateKeys.all, 'history', params] as const,
  detail: (id: number) => [...metalRateKeys.all, 'detail', id] as const,
};

/** GET /api/metal-rates/current/all (any role): the rate in force now for each metal/purity. */
export async function getCurrentRates(): Promise<MetalRate[]> {
  const { data } = await apiClient.get<MetalRate[]>('/api/metal-rates/current/all');
  return data;
}

/** GET /api/metal-rates/current?metalType=&purity= (any role). 404 if no rate exists yet. */
export async function getCurrentRate(metalType: MetalType, purity: Purity): Promise<MetalRate> {
  const { data } = await apiClient.get<MetalRate>('/api/metal-rates/current', {
    params: { metalType, purity },
  });
  return data;
}

/** GET /api/metal-rates/applicable?metalType=&purity=&at= (any role): rate in force at a moment. */
export async function getApplicableRate(
  metalType: MetalType,
  purity: Purity,
  at: string,
): Promise<MetalRate> {
  const { data } = await apiClient.get<MetalRate>('/api/metal-rates/applicable', {
    params: { metalType, purity, at },
  });
  return data;
}

/** GET /api/metal-rates/history (any role). Own page shape (no first/last), normalised by toPaged. */
export async function getRateHistory(params: MetalRateHistoryParams): Promise<Paged<MetalRate>> {
  const { data } = await apiClient.get('/api/metal-rates/history', { params });
  return toPaged<MetalRate>(data);
}

/** GET /api/metal-rates/{id} (any role). */
export async function getRate(id: number): Promise<MetalRate> {
  const { data } = await apiClient.get<MetalRate>(`/api/metal-rates/${id}`);
  return data;
}

/** POST /api/metal-rates (ADMIN) -> 201. 400 for a past date or wrong purity; 409 if a rate exists at that time. */
export async function createMetalRate(body: MetalRateRequest): Promise<MetalRate> {
  const { data } = await apiClient.post<MetalRate>('/api/metal-rates', body);
  return data;
}

/** POST /api/metal-rates/metal-value (any role): value of a net weight at the current (or given) rate. */
export async function calculateMetalValue(body: MetalValueRequest): Promise<MetalValue> {
  const { data } = await apiClient.post<MetalValue>('/api/metal-rates/metal-value', body);
  return data;
}

/** DELETE /api/metal-rates/{id} (ADMIN) -> 204. Only a future (scheduled) rate can be deleted. */
export async function deleteScheduledRate(id: number): Promise<void> {
  await apiClient.delete(`/api/metal-rates/${id}`);
}
