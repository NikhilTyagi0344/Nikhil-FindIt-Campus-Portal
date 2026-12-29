import ItemsCatalogView from '../../components/items/ItemsCatalogView';

/**
 * Page 8: Dedicated Lost Items catalog pre-filtered to type=lost.
 */
export default function LostItemsPage() {
  return (
    <ItemsCatalogView
      fixedType="lost"
      title="Lost Items on Campus"
      subtitle="Help fellow students recover misplaced belongings. Check if you spotted any of these items."
      badgeLabel="Lost Reports"
      ctaLabel="Report Lost Item"
      ctaTo="/report/lost"
    />
  );
}
