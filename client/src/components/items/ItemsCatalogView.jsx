import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import ItemCard from './ItemCard';
import SearchFilterBar from './SearchFilterBar';
import Pagination from '../common/Pagination';
import { ItemCardSkeleton } from '../common/Skeleton';
import EmptyStateIllustration from '../illustrations/EmptyStateIllustration';
import { itemService } from '../../services/itemService';

/**
 * Shared parameterized catalog view powering Browse All, Lost Items, and Found Items.
 * Keeps URL query parameters synchronized so filtered views are bookmarkable and shareable.
 */
export default function ItemsCatalogView({
  fixedType = null,
  title,
  subtitle,
  badgeLabel,
  ctaLabel,
  ctaTo,
}) {
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    type: fixedType || searchParams.get('type') || 'all',
    category: searchParams.get('category') || 'all',
    location: searchParams.get('location') || 'all',
    status: searchParams.get('status') || 'all',
    dateFrom: searchParams.get('dateFrom') || '',
    dateTo: searchParams.get('dateTo') || '',
    sort: searchParams.get('sort') || 'newest',
    page: Number(searchParams.get('page')) || 1,
  });

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      type: fixedType || searchParams.get('type') || 'all',
      q: searchParams.get('q') ?? prev.q,
      category: searchParams.get('category') ?? prev.category,
    }));
  }, [fixedType, searchParams]);

  useEffect(() => {
    let mounted = true;
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const query = {
          page: filters.page,
          limit: 9,
          sort: filters.sort,
        };
        if (fixedType) query.type = fixedType;
        else if (filters.type !== 'all') query.type = filters.type;
        if (filters.q.trim()) query.q = filters.q.trim();
        if (filters.category !== 'all') query.category = filters.category;
        if (filters.location !== 'all') query.location = filters.location;
        if (filters.status !== 'all') query.status = filters.status;
        if (filters.dateFrom) query.dateFrom = filters.dateFrom;
        if (filters.dateTo) query.dateTo = filters.dateTo;

        const data = await itemService.getItems(query);
        if (!mounted) return;
        setItems(data.items || []);
        setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
      } catch {
        if (mounted) setItems([]);
      } finally {
        if (mounted) setLoading(false);
      }
    }, 180);

    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, [filters, fixedType]);

  const handleFilterChange = (nextFilters) => {
    setFilters(nextFilters);
    const nextParams = new URLSearchParams();
    if (nextFilters.q) nextParams.set('q', nextFilters.q);
    if (!fixedType && nextFilters.type !== 'all') nextParams.set('type', nextFilters.type);
    if (nextFilters.category !== 'all') nextParams.set('category', nextFilters.category);
    if (nextFilters.location !== 'all') nextParams.set('location', nextFilters.location);
    if (nextFilters.status !== 'all') nextParams.set('status', nextFilters.status);
    if (nextFilters.dateFrom) nextParams.set('dateFrom', nextFilters.dateFrom);
    if (nextFilters.dateTo) nextParams.set('dateTo', nextFilters.dateTo);
    if (nextFilters.sort !== 'newest') nextParams.set('sort', nextFilters.sort);
    if (nextFilters.page > 1) nextParams.set('page', String(nextFilters.page));
    setSearchParams(nextParams, { replace: true });
  };

  const handleReset = () => {
    handleFilterChange({
      q: '',
      type: fixedType || 'all',
      category: 'all',
      location: 'all',
      status: 'all',
      dateFrom: '',
      dateTo: '',
      sort: 'newest',
      page: 1,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          {badgeLabel && (
            <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-300">
              {badgeLabel}
            </span>
          )}
          <h1 className="mt-2 font-display text-3xl font-extrabold text-[#0F172A] dark:text-white">
            {title}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
        </div>

        <Link to={ctaTo} className="btn-primary shrink-0">
          <PlusCircle className="h-4 w-4" />
          {ctaLabel}
        </Link>
      </div>

      <SearchFilterBar
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleReset}
        hideTypeFilter={Boolean(fixedType)}
      />

      <div className="mb-4 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
        <span>
          Showing {items.length} of {pagination.total} verified campus reports
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <ItemCardSkeleton key={idx} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="surface-card p-12 text-center">
          <EmptyStateIllustration />
          <h2 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
            No matching campus items found
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
            Try clearing one of your filters or submit a new report so FindIt Smart Matching
            can watch for matches automatically.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button type="button" onClick={handleReset} className="btn-secondary">
              Clear All Filters
            </button>
            <Link to={ctaTo} className="btn-primary">
              {ctaLabel}
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, idx) => (
              <ItemCard key={item._id} item={item} index={idx} />
            ))}
          </div>

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            onPageChange={(nextPage) => handleFilterChange({ ...filters, page: nextPage })}
          />
        </>
      )}
    </div>
  );
}
