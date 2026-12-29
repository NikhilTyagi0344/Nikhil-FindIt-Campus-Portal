import { useEffect, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Clock,
  Filter,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { itemService } from '../../services/itemService';
import { userService } from '../../services/portalServices';
import { CAMPUS_LOCATIONS, ITEM_CATEGORIES } from '../../utils/constants';
import { getErrorMessage } from '../../utils/formatters';

const LOCAL_HISTORY_KEY = 'findit_search_history';
const LOCAL_SAVED_KEY = 'findit_saved_searches';

function readLocalList(key) {
  if (typeof window === 'undefined' || !window.localStorage?.getItem) return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalList(key, value) {
  if (typeof window !== 'undefined' && window.localStorage?.setItem) {
    window.localStorage.setItem(key, JSON.stringify(value));
  }
}

/**
 * Multi-criteria filter bar with live autocomplete suggestions, search history,
 * saved search preference chips, and full keyboard arrow/Escape navigation.
 */
export default function SearchFilterBar({
  filters,
  onChange,
  onReset,
  hideTypeFilter = false,
}) {
  const { isAuthenticated } = useAuth();
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  const [suggestions, setSuggestions] = useState([]);
  const [searchHistory, setSearchHistory] = useState(() => readLocalList(LOCAL_HISTORY_KEY));
  const [savedSearches, setSavedSearches] = useState(() => readLocalList(LOCAL_SAVED_KEY));
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const [savePopoverOpen, setSavePopoverOpen] = useState(false);
  const [presetName, setPresetName] = useState('');

  // Hydrate persisted history & saved searches for signed-in students.
  useEffect(() => {
    if (!isAuthenticated) return;
    userService
      .getSearchPreferences()
      .then((res) => {
        if (res.searchHistory) setSearchHistory(res.searchHistory);
        if (res.savedSearches) setSavedSearches(res.savedSearches);
      })
      .catch(() => {});
  }, [isAuthenticated]);

  // Press `/` anywhere outside inputs to jump straight to keyword search.
  useEffect(() => {
    const handleGlobalKey = (event) => {
      if (
        event.key === '/' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
      ) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  // Close suggestions dropdown on outside click.
  useEffect(() => {
    const handleOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Fetch debounced autocomplete suggestions when typing >= 2 chars.
  useEffect(() => {
    const q = (filters.q || '').trim();
    if (q.length < 2) {
      setSuggestions([]);
      return undefined;
    }
    const timer = setTimeout(() => {
      itemService
        .getSuggestions(q)
        .then((res) => setSuggestions(res.suggestions || []))
        .catch(() => setSuggestions([]));
    }, 150);
    return () => clearTimeout(timer);
  }, [filters.q]);

  const handleField = (key, value) => {
    onChange({ ...filters, [key]: value, page: 1 });
  };

  const commitHistoryTerm = (term) => {
    const clean = String(term || '').trim();
    if (clean.length < 2) return;
    const next = [clean, ...searchHistory.filter((x) => x.toLowerCase() !== clean.toLowerCase())].slice(
      0,
      8
    );
    setSearchHistory(next);
    writeLocalList(LOCAL_HISTORY_KEY, next);
    if (isAuthenticated) {
      userService.recordSearchHistory(clean).catch(() => {});
    }
  };

  const selectSuggestion = (entry) => {
    if (entry.kind === 'category') {
      onChange({ ...filters, category: entry.label, q: '', page: 1 });
    } else if (entry.kind === 'location') {
      onChange({ ...filters, location: entry.label, q: '', page: 1 });
    } else {
      onChange({ ...filters, q: entry.label, page: 1 });
      commitHistoryTerm(entry.label);
    }
    setDropdownOpen(false);
    setActiveIndex(-1);
  };

  const combinedOptions = (filters.q || '').trim().length >= 2
    ? suggestions
    : searchHistory.map((term) => ({ label: term, kind: 'history', meta: 'Recent search' }));

  const handleInputKeyDown = (event) => {
    if (event.key === 'Escape') {
      setDropdownOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setDropdownOpen(true);
      setActiveIndex((prev) => Math.min(combinedOptions.length - 1, prev + 1));
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => Math.max(-1, prev - 1));
      return;
    }
    if (event.key === 'Enter') {
      if (activeIndex >= 0 && combinedOptions[activeIndex]) {
        event.preventDefault();
        selectSuggestion(combinedOptions[activeIndex]);
      } else if ((filters.q || '').trim().length >= 2) {
        commitHistoryTerm(filters.q);
        setDropdownOpen(false);
      }
    }
  };

  const handleClearHistory = () => {
    setSearchHistory([]);
    writeLocalList(LOCAL_HISTORY_KEY, []);
    if (isAuthenticated) {
      userService.clearSearchHistory().catch(() => {});
    }
  };

  const handleSavePreset = async (e) => {
    e.preventDefault();
    if (presetName.trim().length < 2) {
      toast.error('Please enter a short label for this saved search.');
      return;
    }
    const payload = {
      name: presetName.trim(),
      filters: {
        q: filters.q || '',
        type: filters.type || 'all',
        category: filters.category || 'all',
        location: filters.location || 'all',
        status: filters.status || 'all',
      },
    };

    try {
      if (isAuthenticated) {
        const res = await userService.saveSearch(payload);
        setSavedSearches(res.savedSearches || []);
      } else {
        const next = [{ _id: String(Date.now()), ...payload }, ...savedSearches].slice(0, 8);
        setSavedSearches(next);
        writeLocalList(LOCAL_SAVED_KEY, next);
      }
      setPresetName('');
      setSavePopoverOpen(false);
      toast.success('Search preference saved!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleApplyPreset = (preset) => {
    onChange({
      ...filters,
      q: preset.filters?.q || '',
      type: hideTypeFilter ? filters.type : preset.filters?.type || 'all',
      category: preset.filters?.category || 'all',
      location: preset.filters?.location || 'all',
      status: preset.filters?.status || 'all',
      page: 1,
    });
    toast.success(`Applied saved filter: ${preset.name}`);
  };

  const handleRemovePreset = async (id) => {
    try {
      if (isAuthenticated) {
        const res = await userService.deleteSavedSearch(id);
        setSavedSearches(res.savedSearches || []);
      } else {
        const next = savedSearches.filter((item) => item._id !== id);
        setSavedSearches(next);
        writeLocalList(LOCAL_SAVED_KEY, next);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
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
    <section aria-label="Search and filter items" className="surface-card mb-6 p-4 sm:p-5">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5" ref={dropdownRef}>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            ref={inputRef}
            type="search"
            value={filters.q || ''}
            onFocus={() => setDropdownOpen(true)}
            onKeyDown={handleInputKeyDown}
            onChange={(e) => {
              handleField('q', e.target.value);
              setDropdownOpen(true);
              setActiveIndex(-1);
            }}
            placeholder='Search items, brand, colour... (Press "/" to focus)'
            aria-autocomplete="list"
            aria-expanded={dropdownOpen && combinedOptions.length > 0}
            className="input-field pl-10"
          />

          {/* Autocomplete Suggestions + Search History Dropdown */}
          {dropdownOpen && combinedOptions.length > 0 && (
            <div
              role="listbox"
              className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:border-slate-800">
                <span>
                  {(filters.q || '').trim().length >= 2 ? 'Smart Suggestions' : 'Recent Searches'}
                </span>
                {(filters.q || '').trim().length < 2 && searchHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearHistory}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-500 hover:underline"
                  >
                    <Trash2 className="h-3 w-3" /> Clear
                  </button>
                )}
              </div>

              <ul className="max-h-60 overflow-y-auto py-1">
                {combinedOptions.map((opt, idx) => (
                  <li key={`${opt.kind}-${opt.label}`}>
                    <button
                      type="button"
                      onClick={() => selectSuggestion(opt)}
                      className={`flex w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-xs transition ${
                        idx === activeIndex
                          ? 'bg-indigo-50 text-[#4F46E5] dark:bg-indigo-500/20 dark:text-indigo-300'
                          : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate font-medium">
                        {opt.kind === 'history' ? (
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                        ) : (
                          <Sparkles className="h-3.5 w-3.5 text-[#10B981]" />
                        )}
                        <span className="truncate">{opt.label}</span>
                      </span>
                      <span className="shrink-0 text-[11px] text-slate-400">{opt.meta}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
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

        <div className="flex items-end gap-2 lg:col-span-2">
          <button
            type="button"
            onClick={onReset}
            disabled={!hasActiveFilters}
            className="btn-secondary flex-1 py-2 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={() => setSavePopoverOpen((prev) => !prev)}
            title="Save current search preferences"
            className="btn-secondary px-2.5 py-2 text-xs text-[#4F46E5]"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Save Filter Form */}
      {savePopoverOpen && (
        <form
          onSubmit={handleSavePreset}
          className="mt-3 flex flex-col gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 sm:flex-row sm:items-center dark:border-indigo-500/30 dark:bg-indigo-950/30"
        >
          <input
            type="text"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder="Label this saved search (e.g. Library Electronics)..."
            className="input-field flex-1 py-1.5 text-xs"
          />
          <div className="flex gap-2">
            <button type="submit" className="btn-primary px-3 py-1.5 text-xs">
              Save Preset
            </button>
            <button
              type="button"
              onClick={() => setSavePopoverOpen(false)}
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Saved Search Preference Chips */}
      {savedSearches.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Saved Searches:
          </span>
          {savedSearches.map((preset) => (
            <span
              key={preset._id || preset.name}
              className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50/80 pl-2.5 pr-1.5 py-1 text-[11px] font-semibold text-[#4F46E5] dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300"
            >
              <button
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className="hover:underline"
              >
                {preset.name}
              </button>
              <button
                type="button"
                onClick={() => handleRemovePreset(preset._id)}
                aria-label={`Remove saved search ${preset.name}`}
                className="rounded-full p-0.5 hover:bg-indigo-200/60 dark:hover:bg-indigo-500/30"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
