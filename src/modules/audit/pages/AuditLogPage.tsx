import { PlaceholderPage } from '@/core/ui';

// TODO(Chinmayee): replace with the real audit log. See ../README.md.
export default function AuditLogPage() {
  return (
    <PlaceholderPage
      title="Audit log"
      owner="Chinmayee"
      moduleId="audit"
      screens={[
        'Paged audit log, newest first',
        'Filters: action, actor user id, target id, date range',
        'Expandable "details" text; system actors shown as "System (<source>)"',
      ]}
    />
  );
}
