import { useQuery } from '@tanstack/react-query';
import { label } from '@/core/types/enums';
import { Card, EmptyState, ErrorState, LoadingBlock } from '@/core/ui';
import { formatDateTime, formatINR } from '@/core/utils/format';
import { getCurrentRates, metalRateKeys } from '../api';

const METAL_ORDER = { GOLD: 0, SILVER: 1, PLATINUM: 2 } as const;

/** One card per metal/purity with the rate in force right now. */
export function CurrentRateCards() {
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: metalRateKeys.current(),
    queryFn: getCurrentRates,
  });

  if (isPending) return <LoadingBlock label="Loading current rates…" />;
  if (isError) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (data.length === 0) {
    return (
      <Card>
        <EmptyState title="No rates yet" message="An administrator needs to add today's metal rates." />
      </Card>
    );
  }

  const rates = [...data].sort(
    (a, b) => METAL_ORDER[a.metalType] - METAL_ORDER[b.metalType] || a.purity.localeCompare(b.purity),
  );

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {rates.map((rate) => (
        <Card key={rate.id} className="border-t-4 border-t-gold-400 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            {label(rate.metalType)} · {label(rate.purity)}
          </p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-stone-900">
            {formatINR(rate.ratePerGram)}
            <span className="ml-1 text-sm font-normal text-stone-500">/ g</span>
          </p>
          <p className="mt-1 text-xs text-stone-500">Since {formatDateTime(rate.effectiveFrom)}</p>
        </Card>
      ))}
    </div>
  );
}
