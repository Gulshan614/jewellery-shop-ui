import { PlaceholderPage } from '@/core/ui';

// TODO(Chinmayee): replace with the real staff admin screens. See ../README.md.
export default function StaffPage() {
  return (
    <PlaceholderPage
      title="Sales staff"
      owner="Chinmayee"
      moduleId="staff"
      screens={[
        'Staff list (paged, sortable by name / email / id) with active badge',
        'Create staff account (name, email, password 12-72 chars)',
        'Edit name / email',
        'Activate / deactivate with confirmation',
      ]}
    />
  );
}
