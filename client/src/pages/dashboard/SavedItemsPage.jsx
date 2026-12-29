import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import ItemCard from '../../components/items/ItemCard';
import { ItemCardSkeleton } from '../../components/common/Skeleton';
import EmptyStateIllustration from '../../components/illustrations/EmptyStateIllustration';
import { bookmarkService } from '../../services/portalServices';
import { getErrorMessage } from '../../utils/formatters';

/**
 * Page 15: Saved Items listing all bookmarked lost & found reports from MongoDB.
 */
export default function SavedItemsPage() {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookmarkService
      .getMyBookmarks()
      .then((res) => setBookmarks(res.bookmarks || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleBookmarkChange = (itemId, stillBookmarked) => {
    if (!stillBookmarked) {
      setBookmarks((prev) => prev.filter((b) => b.item._id !== itemId));
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-extrabold text-[#0F172A] dark:text-white">
          Saved Items &amp; Bookmarks
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Quickly revisit listings you bookmarked across campus categories.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <ItemCardSkeleton />
          <ItemCardSkeleton />
          <ItemCardSkeleton />
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="surface-card p-12 text-center">
          <EmptyStateIllustration />
          <h2 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
            No saved items yet
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Click the bookmark ribbon on any lost or found listing to keep it here.
          </p>
          <Link to="/browse" className="btn-primary mt-5">
            Explore Campus Items
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {bookmarks.map((entry, idx) => (
            <ItemCard
              key={entry.bookmarkId}
              item={entry.item}
              index={idx}
              onBookmarkChange={handleBookmarkChange}
            />
          ))}
        </div>
      )}
    </div>
  );
}
