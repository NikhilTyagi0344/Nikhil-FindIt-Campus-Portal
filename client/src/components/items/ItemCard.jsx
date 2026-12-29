import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bookmark, Calendar, Clock, Eye, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import Avatar from '../common/Avatar';
import Badge from '../common/Badge';
import CategoryIcon from '../common/CategoryIcon';
import { useAuth } from '../../context/AuthContext';
import { bookmarkService } from '../../services/portalServices';
import { formatDate, getErrorMessage, getExpiryStatus, resolveImageUrl } from '../../utils/formatters';
import { useState } from 'react';

/**
 * Reusable Lost/Found item showcase card displaying image preview, status pills,
 * campus location, category badge, and instant bookmark toggling.
 */
export default function ItemCard({ item, onBookmarkChange, index = 0 }) {
  const { isAuthenticated, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [bookmarked, setBookmarked] = useState(Boolean(item.isBookmarked));
  const [bookmarkLoading, setBookmarkLoading] = useState(false);

  const primaryImage = item.images?.[0] ? resolveImageUrl(item.images[0]) : '';
  const expiry = getExpiryStatus(item.expiresAt, item.status);

  const handleToggleBookmark = async (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isAuthenticated) {
      toast('Sign in to bookmark items for quick tracking.', { icon: '🔖' });
      navigate('/login');
      return;
    }

    try {
      setBookmarkLoading(true);
      const data = await bookmarkService.toggleBookmark(item._id);
      setBookmarked(data.bookmarked);
      toast.success(data.message);
      if (onBookmarkChange) onBookmarkChange(item._id, data.bookmarked);
      refreshUser();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBookmarkLoading(false);
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: Math.min(index * 0.03, 0.24) }}
      className="surface-card-hover group flex flex-col overflow-hidden"
    >
      <Link to={`/items/${item._id}`} className="relative block aspect-[16/11] overflow-hidden bg-slate-100 dark:bg-slate-800">
        {primaryImage ? (
          <img
            src={primaryImage}
            alt={item.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-400">
            <CategoryIcon category={item.category} className="h-10 w-10 text-[#4F46E5]/60" />
            <span className="text-xs font-medium">{item.category}</span>
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge variant={item.type} />
          {item.status !== 'active' && <Badge variant={item.status} />}
          {expiry.isExpiringSoon && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50/95 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/80 dark:text-amber-200">
              <Clock className="h-3 w-3" /> {expiry.label}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleToggleBookmark}
          disabled={bookmarkLoading}
          aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark item'}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition ${
            bookmarked
              ? 'border-[#4F46E5] bg-[#4F46E5] text-white shadow-sm'
              : 'border-slate-200/80 bg-white/90 text-slate-600 hover:bg-white hover:text-[#4F46E5] dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-300'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-current' : ''}`} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#4F46E5] dark:text-indigo-400">
            <CategoryIcon category={item.category} className="h-3.5 w-3.5" />
            {item.category}
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {item.colour}
          </span>
        </div>

        <Link
          to={`/items/${item._id}`}
          className="line-clamp-1 font-display text-base font-bold text-[#0F172A] transition group-hover:text-[#4F46E5] dark:text-white dark:group-hover:text-indigo-400"
        >
          {item.title}
        </Link>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {item.description}
        </p>

        <div className="mt-auto space-y-2 pt-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
              <span className="truncate">{item.location}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              {formatDate(item.dateLostOrFound)}
            </span>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              {item.reportedBy?.name && <Avatar user={item.reportedBy} size="xs" />}
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" />
                {item.viewsCount || 0}
              </span>
            </div>
            <Link
              to={`/items/${item._id}`}
              className="text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA] dark:text-indigo-400"
            >
              Inspect Details →
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
