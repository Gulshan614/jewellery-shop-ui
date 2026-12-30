import { PlaceholderPage } from '@/core/ui';

// TODO(Pavin): replace with the real billing screens. See ../README.md.
export default function InvoicesPage() {
  return (
    <PlaceholderPage
      title="Invoices"
      owner="Pavin"
      moduleId="billing"
      screens={[
        'Find an invoice by number, or list the invoices of an order',
        'Invoice detail: customer, items, totals, status, payments summary',
        '"Create invoice" action used from the order detail page',
        'Print / preview the invoice HTML (authenticated fetch -> Blob URL -> iframe / new tab)',
        'Cancel invoice (ADMIN, not allowed when PAID)',
        'Bill calculator (what-if price preview)',
      ]}
    />
  );
}
