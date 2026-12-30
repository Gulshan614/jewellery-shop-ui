import { Construction } from 'lucide-react';
import { PageHeader } from '@/core/layout/PageHeader';
import { Card } from './Card';

/**
 * Temporary page for modules that are not built yet. Replace it with your real page.
 * The module README.md has the full list of screens and acceptance criteria.
 */
export function PlaceholderPage({
  title,
  owner,
  moduleId,
  screens,
}: {
  title: string;
  owner: string;
  moduleId: string;
  screens: string[];
}) {
  return (
    <>
      <PageHeader title={title} description={`Owner: ${owner}`} />
      <Card className="p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-full bg-gold-50 p-3 text-gold-600">
            <Construction size={24} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-stone-900">Owner: {owner} — screens to build</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-stone-700">
              {screens.map((screen) => (
                <li key={screen}>{screen}</li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-stone-500">
              Details, endpoints and acceptance criteria:{' '}
              <code className="rounded bg-stone-100 px-1 py-0.5 text-xs">
                src/modules/{moduleId}/README.md
              </code>
            </p>
          </div>
        </div>
      </Card>
    </>
  );
}
