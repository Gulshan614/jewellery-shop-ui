import { useAuth } from '@/core/auth';
import { PlaceholderPage } from '@/core/ui';

// TODO(Priyanka): replace with the real dashboard. See ../README.md.
export default function DashboardPage() {
  const { user } = useAuth();
  return (
    <PlaceholderPage
      title={`Welcome, ${user?.name ?? ''}`}
      owner="Priyanka"
      moduleId="dashboard"
      screens={[
        "Today's sales summary cards (ADMIN only: orders, total, refunds, net)",
        'Current gold / silver / platinum rates strip (everyone)',
        'Low-stock list with links to the stock page (everyone)',
        'Quick actions: New order, Add customer, Take payment',
        'Latest notifications (ADMIN only)',
      ]}
    />
  );
}
