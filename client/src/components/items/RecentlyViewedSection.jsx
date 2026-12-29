import { Link } from 'react-router-dom';
import { Clock, Trash2 } from 'lucide-react';
import Badge from '../common/Badge';
import { resolveImageUrl } from '../../utils/formatters';

/**
 * Displays a compact strip of recently viewed campus listings stored in browser history.
 */
export default function RecentlyViewedSection({ items = [], onClear }) {
  if (!items.length) return null;

  return (
    <section className="surface-card mb-6 p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-[#4F46E5]" />
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Recently Viewed Items
          </h2>
        </div>
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-rose-600"
          >
            <Trash2 className="h-3 w-3" /> Clear
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Link
            key={item._id}
            to={`/items/${item._id}`}
            className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-2.5 transition hover:border-[#4F46E5]/50 hover:bg-white dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-slate-800"
          >
            <div className="h-12 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
              {item.image && (
                <img
                  src={resolveImageUrl(item.image)}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <Badge variant={item.type} />
                <span className="truncate text-[11px] text-slate-400">{item.location}</span>
              </div>
              <p className="mt-0.5 truncate text-xs font-bold text-slate-900 dark:text-white">
                {item.title}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
