import { PlaceholderPage } from '@/core/ui';

// TODO(Ayush): replace with the real reports. See ../README.md.
export default function ReportsPage() {
  return (
    <PlaceholderPage
      title="Reports"
      owner="Ayush"
      moduleId="reports"
      screens={[
        'Daily sales summary for a chosen date',
        'Sales for a date range: totals + per-day table (chart later)',
        'Top products by revenue for a date range',
        'Inventory report with "low stock only" toggle',
      ]}
    />
  );
}
