import ItemsCatalogView from '../../components/items/ItemsCatalogView';

/**
 * Page 7: Unified Browse All Items directory across both lost and found listings.
 */
export default function BrowseItemsPage() {
  return (
    <ItemsCatalogView
      title="Browse Campus Items"
      subtitle="Search and filter verified lost and found reports across every campus zone."
      badgeLabel="Complete Directory"
      ctaLabel="Report Item"
      ctaTo="/report/lost"
    />
  );
}
