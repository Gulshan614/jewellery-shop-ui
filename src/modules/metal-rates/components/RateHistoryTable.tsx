import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  enumOptions,
  label,
  METAL_TYPES,
  PURITIES,
  PURITIES_BY_METAL,
  type MetalType,
  type Purity,
} from '@/core/types/enums';
import {
  Badge,
  EmptyState,
  ErrorState,
  LoadingBlock,
  Pagination,
  Section,
  Select,
  Table,
  type Column,
} from '@/core/ui';
import { formatDateTime, formatINR } from '@/core/utils/format';
import { getRateHistory, metalRateKeys } from '../api';
import type { MetalRate } from '../types';

const PAGE_SIZE = 10;

const columns: Column<MetalRate>[] = [
  { key: 'metal', header: 'Metal', render: (r) => label(r.metalType) },
  { key: 'purity', header: 'Purity', render: (r) => label(r.purity) },
  {
    key: 'rate',
    header: 'Rate / g',
    align: 'right',
    render: (r) => <span className="font-medium tabular-nums">{formatINR(r.ratePerGram)}</span>,
  },
  {
    key: 'from',
    header: 'Effective from',
    render: (r) => (
      <span className="inline-flex items-center gap-2">
        {formatDateTime(r.effectiveFrom)}
        {new Date(r.effectiveFrom) > new Date() && <Badge tone="info">Scheduled</Badge>}
      </span>
    ),
  },
  { key: 'remarks', header: 'Remarks', render: (r) => r.remarks || '—', className: 'max-w-xs truncate' },
  { key: 'by', header: 'Added by', render: (r) => r.createdBy },
];

/** Paged, filterable history of all rates (newest first, as returned by the backend). */
export function RateHistoryTable() {
  const [page, setPage] = useState(0);
  const [metalType, setMetalType] = useState<MetalType | ''>('');
  const [purity, setPurity] = useState<Purity | ''>('');

  const params = { metalType, purity, page, size: PAGE_SIZE };
  const { data, isPending, isError, error, refetch, isFetching, isPlaceholderData } = useQuery({
    queryKey: metalRateKeys.history(params),
    queryFn: () => getRateHistory(params),
    // Keep showing the current page while the next one loads (no flicker when paging).
    placeholderData: keepPreviousData,
  });

  const purityOptions = enumOptions(metalType ? PURITIES_BY_METAL[metalType] : PURITIES);

  return (
    <Section
      title="Rate history"
      description="Every rate ever recorded, including scheduled future rates."
      bodyClassName="p-0 sm:p-0"
      actions={
        <>
          <Select
            label="Metal"
            containerClassName="w-36 [&_label]:sr-only"
            placeholder="All metals"
            options={enumOptions(METAL_TYPES)}
            value={metalType}
            onChange={(e) => {
              setMetalType(e.target.value as MetalType | '');
              setPurity('');
              setPage(0);
            }}
          />
          <Select
            label="Purity"
            containerClassName="w-36 [&_label]:sr-only"
            placeholder="All purities"
            options={purityOptions}
            value={purity}
            onChange={(e) => {
              setPurity(e.target.value as Purity | '');
              setPage(0);
            }}
          />
        </>
      }
    >
      {isPending ? (
        <LoadingBlock />
      ) : isError ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : (
        <div className={isFetching && isPlaceholderData ? 'opacity-60 transition-opacity' : undefined}>
          <Table
            columns={columns}
            rows={data.content}
            rowKey={(r) => r.id}
            empty={<EmptyState title="No rates found" message="Try a different metal or purity." />}
          />
          <Pagination data={data} onPageChange={setPage} disabled={isPlaceholderData} />
        </div>
      )}
    </Section>
  );
}
