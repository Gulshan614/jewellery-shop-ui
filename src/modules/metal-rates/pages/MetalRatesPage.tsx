import { useState } from 'react';
import { Plus } from 'lucide-react';
import { AdminOnly } from '@/core/auth';
import { PageHeader } from '@/core/layout/PageHeader';
import { Button } from '@/core/ui';
import { AddRateModal } from '../components/AddRateModal';
import { CurrentRateCards } from '../components/CurrentRateCards';
import { RateHistoryTable } from '../components/RateHistoryTable';

/**
 * WORKED EXAMPLE 2: the full list-page pattern.
 *  - CurrentRateCards:  useQuery + loading / empty / error states.
 *  - RateHistoryTable:  paged useQuery + toPaged + filters + <Table> + <Pagination>.
 *  - AddRateModal:      ADMIN-only form in a <Modal> + useApiMutation + cache invalidation.
 * Copy this structure for your own module.
 */
export default function MetalRatesPage() {
  const [addOpen, setAddOpen] = useState(false);

  return (
    <>
      <PageHeader
        title="Gold & metal rates"
        description="Rates per gram used to price every order. Prices are always calculated by the server."
        actions={
          <AdminOnly>
            <Button icon={<Plus size={16} />} onClick={() => setAddOpen(true)}>
              Add rate
            </Button>
          </AdminOnly>
        }
      />
      <div className="space-y-6">
        <CurrentRateCards />
        <RateHistoryTable />
      </div>
      <AdminOnly>
        <AddRateModal open={addOpen} onClose={() => setAddOpen(false)} />
      </AdminOnly>
    </>
  );
}
