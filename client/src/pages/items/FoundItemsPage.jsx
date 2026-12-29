import ItemsCatalogView from '../../components/items/ItemsCatalogView';

/**
 * Page 9: Dedicated Found Items catalog pre-filtered to type=found.
 */
export default function FoundItemsPage() {
  return (
    <ItemsCatalogView
      fixedType="found"
      title="Found Items Turned In"
      subtitle="Spot something yours? Open the listing and submit private ownership proof for pickup."
      badgeLabel="Found Inventory"
      ctaLabel="Report Found Item"
      ctaTo="/report/found"
    />
  );
}
