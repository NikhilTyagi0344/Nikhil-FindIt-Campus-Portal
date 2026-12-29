import { Filter, RotateCcw, Search } from 'lucide-react';
import { CAMPUS_LOCATIONS, ITEM_CATEGORIES } from '../../utils/constants';

/**
 * Multi-criteria filter bar supporting keyword search, report type, category,
 * campus location, date range, status, and sort ordering.
 */
export default function SearchFilterBar({
  filters,
  onChange,
  onReset,
  hideTypeFilter = false,
}) {
  const handleField = (key, value) => {
    onChange({ ...filters, [key]: value, page: 1 });
  };

  const hasActiveFilters =
    filters.q ||
    (!hideTypeFilter && filters.type && filters.type !== 'all') ||
    (filters.category && filters.category !== 'all') ||
    (filters.location && filters.location !== 'all') ||
    (filters.status && filters.status !== 'all') ||
    filters.dateFrom ||
    filters.dateTo;

  return (
    <section
      aria-label="Search and filter items"
      className="surface-card mb-6 p-4 sm:p-5"
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={filters.q || ''}
            onChange={(e) => handleField('q', e.target.value)}
            placeholder="Search by item name, brand, colour, or keyword..."
            className="input-field pl-10"
          />
        </div>

        {!hideTypeFilter && (
          <div className="md:col-span-2">
            <select
              value={filters.type || 'all'}
              onChange={(e) => handleField('type', e.target.value)}
              aria-label="Filter by report type"
              className="input-field"
            >
              <option value="all">All Reports</option>
              <option value="lost">Lost Items</option>
              <option value="found">Found Items</option>
            </select>
          </div>
        )}

        <div className={hideTypeFilter ? 'md:col-span-3' : 'md:col-span-3'}>
          <select
            value={filters.category || 'all'}
            onChange={(e) => handleField('category', e.target.value)}
            aria-label="Filter by category"
            className="input-field"
          >
            <option value="all">All Categories</option>
            {ITEM_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className={hideTypeFilter ? 'md:col-span-4' : 'md:col-span-2'}>
          <select
            value={filters.sort || 'newest'}
            onChange={(e) => handleField('sort', e.target.value)}
            aria-label="Sort items"
            className="input-field"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="dateDesc">Incident Date</option>
            <option value="mostViewed">Most Viewed</option>
            <option value="titleAsc">Name (A-Z)</option>
          </select>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2 lg:grid-cols-12 dark:border-slate-800">
        <div className="lg:col-span-4">
          <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            <Filter className="h-3 w-3" /> Campus Location
          </label>
          <select
            value={filters.location || 'all'}
            onChange={(e) => handleField('location', e.target.value)}
            className="input-field py-2 text-xs"
          >
            <option value="all">Every Campus Zone</option>
            {CAMPUS_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Case Status
          </label>
          <select
            value={filters.status || 'all'}
            onChange={(e) => handleField('status', e.target.value)}
            className="input-field py-2 text-xs"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="claimed">Claim Pending</option>
            <option value="returned">Returned</option>
          </select>
        </div>

        <div className="lg:col-span-2">
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            From Date
          </label>
          <input
            type="date"
            value={filters.dateFrom || ''}
            onChange={(e) => handleField('dateFrom', e.target.value)}
            className="input-field py-2 text-xs"
          />
        </div>

        <div className="lg:col-span-2">
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            To Date
          </label>
          <input
            type="date"
            value={filters.dateTo || ''}
            onChange={(e) => handleField('dateTo', e.target.value)}
            className="input-field py-2 text-xs"
          />
        </div>

        <div className="flex items-end lg:col-span-2">
          <button
            type="button"
            onClick={onReset}
            disabled={!hasActiveFilters}
            className="btn-secondary w-full py-2 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        </div>
      </div>
    </section>
  );
}
