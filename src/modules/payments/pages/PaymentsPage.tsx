import { PlaceholderPage } from '@/core/ui';

// TODO(Rajan): replace with the real payment screens. See ../README.md.
export default function PaymentsPage() {
  return (
    <PlaceholderPage
      title="Payments"
      owner="Rajan"
      moduleId="payments"
      screens={[
        'Payments list (all / pending) with status and method filters',
        'Take payment for an order: amount (balance due as default), method, reference',
        'Confirm / fail / cancel a PENDING payment',
        'Payments of an invoice (used on the invoice and order detail pages)',
        'Refund a completed payment (ADMIN)',
      ]}
    />
  );
}
