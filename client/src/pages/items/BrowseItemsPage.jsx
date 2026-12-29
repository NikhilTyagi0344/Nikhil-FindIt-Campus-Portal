import ItemsCatalogView from '../../components/items/ItemsCatalogView';
import RecentlyViewedSection from '../../components/items/RecentlyViewedSection';
import { useRecentlyViewed } from '../../hooks/useRecentlyViewed';

/**
 * Page 7: Unified Browse All Items directory with recently viewed history strip.
 */
export default function BrowseItemsPage() {
  const { recentItems, clearRecentlyViewed } = useRecentlyViewed();

  return (
    <>
      <ItemsCatalogView
        title="Browse Campus Items"
        subtitle="Search and filter verified lost and found reports across every campus zone."
        badgeLabel="Complete Directory"
        ctaLabel="Report Item"
        ctaTo="/report/lost"
      />
      {recentItems.length > 0 && (
        <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
          <RecentlyViewedSection items={recentItems} onClear={clearRecentlyViewed} />
        </div>
      )}
    </>
  );
}
