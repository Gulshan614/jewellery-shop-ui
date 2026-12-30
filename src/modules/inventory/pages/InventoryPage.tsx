import { PlaceholderPage } from '@/core/ui';

// TODO(Rohit): replace with the real stock screens. See ../README.md.
export default function InventoryPage() {
  return (
    <PlaceholderPage
      title="Stock"
      owner="Rohit"
      moduleId="inventory"
      screens={[
        'Low-stock list (default view) with product names',
        'Stock card per product: available quantity, reorder level, movement history (paged)',
        'Start tracking stock for a product (ADMIN)',
        'Stock in / adjust / change reorder level forms (ADMIN)',
      ]}
    />
  );
}
