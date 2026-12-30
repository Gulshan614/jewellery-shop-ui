import { PlaceholderPage } from '@/core/ui';

// TODO(Priyanka): replace with the real notifications list. See ../README.md.
export default function NotificationsPage() {
  return (
    <PlaceholderPage
      title="Notifications"
      owner="Priyanka"
      moduleId="notifications"
      screens={[
        'In-app notification list, newest first, with type filter and recipient search',
        'Notification detail (message, recipient, event id, created time)',
        'Add a manual note (recipient email, type, message)',
        'Optional: bell icon in the top bar with the latest LOW_STOCK / order notifications (ADMIN)',
      ]}
    />
  );
}
