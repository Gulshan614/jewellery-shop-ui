import { PlaceholderPage } from '@/core/ui';

// TODO(Gulshan): replace with the real order screens. See ../README.md.
export default function OrdersPage() {
  return (
    <PlaceholderPage
      title="Orders"
      owner="Gulshan"
      moduleId="orders"
      screens={[
        'Order list with status filter, customer filter and paging',
        'Order detail: items, server totals, status and payment status badges',
        'Status buttons for the allowed next states only (ORDER_STATUS_TRANSITIONS)',
        'New order: pick customer + products and quantities, then show the server-calculated totals',
        'Links to "Create invoice" (billing) and payments for the order',
      ]}
    />
  );
}
