import { PlaceholderPage } from '@/core/ui';

// TODO(Karuppaiya): replace with the real customer list. See ../README.md.
export default function CustomersPage() {
  return (
    <PlaceholderPage
      title="Customers"
      owner="Karuppaiya"
      moduleId="customers"
      screens={[
        'Customer list with search by name / phone / email (client-side) and paging',
        'Customer detail with their orders (GET /api/orders?customerId=)',
        'Create / edit customer form with server validation errors',
        'Activate / deactivate customer (ADMIN)',
        'Reusable CustomerPicker component for the new-order screen',
      ]}
    />
  );
}
