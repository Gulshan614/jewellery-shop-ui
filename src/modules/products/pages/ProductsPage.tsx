import { PlaceholderPage } from '@/core/ui';

// TODO(Satyam): replace with the real product list. See ../README.md.
export default function ProductsPage() {
  return (
    <PlaceholderPage
      title="Products"
      owner="Satyam"
      moduleId="products"
      screens={[
        'Product list with search (keyword), filters (category, metal, purity, active) and paging',
        'Product detail with current stock (from inventory)',
        'Create / edit product form (ADMIN)',
        'Activate / deactivate product (ADMIN)',
      ]}
    />
  );
}
