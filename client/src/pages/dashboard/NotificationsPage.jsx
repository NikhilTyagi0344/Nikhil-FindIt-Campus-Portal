import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, CheckCircle2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { TableSkeleton } from '../../components/common/Skeleton';
import EmptyStateIllustration from '../../components/illustrations/EmptyStateIllustration';
import { useAuth } from '../../context/AuthContext';
import { notificationService } from '../../services/portalServices';
import { formatRelativeTime, getErrorMessage } from '../../utils/formatters';

/**
 * Page 16: Notifications Inbox displaying Smart Match, moderation, and claim alerts.
 */
export default function NotificationsPage() {
  const { refreshUser } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const data = await notificationService.getNotifications(filter);
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((item) => (item._id === id ? { ...item, isRead: true } : item))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      refreshUser();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      toast.success('All notifications marked as read.');
      await loadNotifications();
      refreshUser();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    try {
      await notificationService.deleteNotification(id);
      setNotifications((prev) => prev.filter((item) => item._id !== id));
      refreshUser();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#0F172A] dark:text-white">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {unreadCount} unread alert(s) across Smart Matches, reports, and claims.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleMarkAllRead}
            disabled={unreadCount === 0}
            className="btn-secondary text-xs"
          >
            <CheckCheck className="h-4 w-4 text-[#10B981]" />
            Mark All Read
          </button>
        </div>
      </div>

      <div className="mb-5 flex gap-2">
        {[
          { id: 'all', label: 'All Alerts' },
          { id: 'unread', label: `Unread (${unreadCount})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              filter === tab.id
                ? 'bg-[#4F46E5] text-white'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : notifications.length === 0 ? (
        <div className="surface-card p-12 text-center">
          <EmptyStateIllustration />
          <h2 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
            You&apos;re all caught up
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            New smart match alerts and claim updates will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((note) => (
            <div
              key={note._id}
              className={`surface-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center ${
                !note.isRead ? 'border-l-4 border-l-[#4F46E5]' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    note.isRead
                      ? 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                      : 'bg-indigo-50 text-[#4F46E5] dark:bg-indigo-500/20 dark:text-indigo-300'
                  }`}
                >
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {note.title}
                    </p>
                    {!note.isRead && (
                      <span className="h-2 w-2 rounded-full bg-[#10B981]" aria-label="Unread" />
                    )}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {note.message}
                  </p>
                  <div className="mt-1.5 flex items-center gap-3 text-[11px] text-slate-400">
                    <span>{formatRelativeTime(note.createdAt)}</span>
                    {note.relatedItem?._id && (
                      <Link
                        to={`/items/${note.relatedItem._id}`}
                        className="font-semibold text-[#4F46E5] hover:underline"
                      >
                        Open Related Item →
                      </Link>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!note.isRead && (
                  <button
                    type="button"
                    onClick={() => handleMarkRead(note._id)}
                    className="btn-secondary px-2.5 py-1.5 text-xs"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
                    Read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(note._id)}
                  aria-label="Delete notification"
                  className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
