import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import ItemForm from '../../components/items/ItemForm';
import { PageLoader } from '../../components/common/Skeleton';
import { itemService } from '../../services/itemService';
import { getErrorMessage } from '../../utils/formatters';

/**
 * Dedicated Edit Item page hydrating existing details and saved images cleanly.
 */
export default function EditItemPage() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    itemService
      .getItemById(id)
      .then((data) => {
        if (mounted) setItem(data.item);
      })
      .catch((err) => {
        if (mounted) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) return <PageLoader />;

  if (error || !item) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="surface-card p-8">
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Unable to Load Report
          </h1>
          <p className="mt-2 text-sm text-slate-500">{error || 'Report not found.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-300">
          Update Listing
        </span>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-[#0F172A] dark:text-white">
          Edit Item Report
        </h1>
      </div>

      <ItemForm initialItem={item} reportType={item.type} mode="edit" />
    </div>
  );
}
