import { useCallback, useState } from 'react';

const STORAGE_KEY = 'findit_recently_viewed';
const MAX_RECENT = 6;

function readStoredRecent() {
  if (typeof window === 'undefined' || !window.localStorage?.getItem) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Tracks recently viewed campus item summaries cleanly in localStorage so
 * students can jump back to listings they inspected earlier.
 */
export function useRecentlyViewed() {
  const [recentItems, setRecentItems] = useState(() => readStoredRecent());

  const recordViewedItem = useCallback((item) => {
    if (!item?._id) return;
    const summary = {
      _id: item._id,
      title: item.title,
      type: item.type,
      category: item.category,
      colour: item.colour,
      location: item.location,
      status: item.status,
      image: item.images?.[0] || '',
      viewedAt: new Date().toISOString(),
    };

    setRecentItems((prev) => {
      const next = [summary, ...prev.filter((entry) => entry._id !== item._id)].slice(
        0,
        MAX_RECENT
      );
      if (typeof window !== 'undefined' && window.localStorage?.setItem) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      }
      return next;
    });
  }, []);

  const clearRecentlyViewed = useCallback(() => {
    setRecentItems([]);
    if (typeof window !== 'undefined' && window.localStorage?.removeItem) {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  return { recentItems, recordViewedItem, clearRecentlyViewed };
}
