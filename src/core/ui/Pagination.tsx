import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Paged } from '@/core/api/paging';
import { formatNumber } from '@/core/utils/format';
import { Button } from './Button';

/** Previous / next controls under a table. Pages are zero-based like the backend. */
export function Pagination<T>({
  data,
  onPageChange,
  disabled,
}: {
  data: Paged<T>;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}) {
  if (data.totalElements === 0) return null;
  const from = data.page * data.size + 1;
  const to = data.page * data.size + data.content.length;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 px-4 py-3 text-sm text-stone-600">
      <span>
        {formatNumber(from)}–{formatNumber(to)} of {formatNumber(data.totalElements)}
      </span>
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          icon={<ChevronLeft size={16} />}
          disabled={disabled || data.first}
          onClick={() => onPageChange(data.page - 1)}
        >
          Previous
        </Button>
        <span className="tabular-nums">
          Page {data.page + 1} of {Math.max(data.totalPages, 1)}
        </span>
        <Button
          variant="secondary"
          size="sm"
          disabled={disabled || data.last}
          onClick={() => onPageChange(data.page + 1)}
        >
          Next
          <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  );
}
