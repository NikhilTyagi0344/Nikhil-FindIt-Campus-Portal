import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  CheckCircle2,
  FileText,
  PlusCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import AnimatedCounter from '../../components/common/AnimatedCounter';
import Badge from '../../components/common/Badge';
import { TableSkeleton } from '../../components/common/Skeleton';
import RecentlyViewedSection from '../../components/items/RecentlyViewedSection';
import { useAuth } from '../../context/AuthContext';
import { useRecentlyViewed } from '../../hooks/useRecentlyViewed';
import { userService } from '../../services/portalServices';
import { formatDate, formatRelativeTime, resolveImageUrl } from '../../utils/formatters';

/**
 * Page 5: Student Dashboard aggregating personal reports, smart match alerts,
 * bookmarks, claim status, and recent campus notifications.
 */
export default function StudentDashboardPage() {
  const { user } = useAuth();
  const { recentItems, clearRecentlyViewed } = useRecentlyViewed();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    userService
      .getDashboard()
      .then((res) => {
        if (mounted) setData(res);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
        <TableSkeleton rows={5} />
      </div>
    );
  }

  const summary = data?.summary || {};
  const recentReports = data?.recentReports || [];
  const recommendedMatches = data?.recommendedMatches || [];
  const recentNotifications = data?.recentNotifications || [];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="surface-card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#4F46E5] dark:text-indigo-400">
            Student Workspace • {user?.studentId}
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {user?.department} • Track your active reports, smart matches, and ownership claims.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link to="/report/lost" className="btn-secondary text-xs">
            <PlusCircle className="h-4 w-4 text-rose-500" />
            Report Lost
          </Link>
          <Link to="/report/found" className="btn-primary text-xs">
            <PlusCircle className="h-4 w-4" />
            Report Found
          </Link>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: 'My Reports',
            value: summary.totalReports || 0,
            sub: `${summary.pendingReports || 0} pending review`,
            icon: FileText,
            to: '/my-reports',
            color: 'text-[#4F46E5]',
          },
          {
            label: 'Ownership Claims',
            value: summary.myClaimsCount || 0,
            sub: `${summary.approvedClaimsCount || 0} verified & approved`,
            icon: ShieldCheck,
            to: '/my-claims',
            color: 'text-[#2563EB]',
          },
          {
            label: 'Items Returned',
            value: summary.returnedItems || 0,
            sub: 'Successfully resolved cases',
            icon: CheckCircle2,
            to: '/my-reports',
            color: 'text-[#10B981]',
          },
          {
            label: 'Saved Bookmarks',
            value: summary.bookmarksCount || 0,
            sub: `${summary.unreadNotifications || 0} unread alerts`,
            icon: Bookmark,
            to: '/saved',
            color: 'text-amber-500',
          },
        ].map((card) => (
          <Link key={card.label} to={card.to} className="surface-card-hover p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {card.label}
              </span>
              <card.icon className={`h-5 w-5 ${card.color}`} />
            </div>
            <p className="mt-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
              <AnimatedCounter value={card.value} />
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.sub}</p>
          </Link>
        ))}
      </div>

      {/* Smart Matches + Notifications Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="surface-card p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#10B981]" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Smart Matches for Your Active Reports
              </h2>
            </div>
            <Link to="/browse" className="text-xs font-semibold text-[#4F46E5] hover:underline">
              Browse all →
            </Link>
          </div>

          {recommendedMatches.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              No active smart matches right now. Report an item or check back as new reports arrive.
            </div>
          ) : (
            <div className="space-y-3">
              {recommendedMatches.map((entry) => (
                <div
                  key={`${entry.myItem._id}-${entry.matchedItem._id}`}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="flex items-center gap-3">
                    {entry.matchedItem.images?.[0] && (
                      <img
                        src={resolveImageUrl(entry.matchedItem.images[0])}
                        alt={entry.matchedItem.title}
                        className="h-12 w-12 rounded-lg object-cover"
                      />
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#10B981] px-2 py-0.5 text-[11px] font-bold text-white">
                          {entry.score}% Match
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          For your {entry.myItem.type}: {entry.myItem.title}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                        {entry.matchedItem.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {entry.matchedItem.location} • {entry.matchedItem.colour}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={`/items/${entry.matchedItem._id}`}
                    className="btn-primary shrink-0 px-3 py-2 text-xs"
                  >
                    Inspect Match
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="surface-card p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-[#4F46E5]" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Recent Alerts
              </h2>
            </div>
            <Link
              to="/notifications"
              className="text-xs font-semibold text-[#4F46E5] hover:underline"
            >
              Open inbox →
            </Link>
          </div>

          {recentNotifications.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No recent notifications.</p>
          ) : (
            <div className="space-y-3">
              {recentNotifications.map((note) => (
                <div
                  key={note._id}
                  className={`rounded-xl border p-3 text-xs ${
                    note.isRead
                      ? 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                      : 'border-indigo-200 bg-indigo-50/60 dark:border-indigo-500/30 dark:bg-indigo-950/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">{note.title}</span>
                    <span className="text-[11px] text-slate-400">
                      {formatRelativeTime(note.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">{note.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Reports Table */}
      <div className="surface-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Your Recent Reports
          </h2>
          <div className="flex items-center gap-4">
            <Link to="/profile" className="text-xs font-semibold text-slate-500 hover:text-[#4F46E5]">
              Activity History →
            </Link>
            <Link to="/my-reports" className="text-xs font-semibold text-[#4F46E5] hover:underline">
              Manage all reports →
            </Link>
          </div>
        </div>

        {recentReports.length === 0 ? (
          <div className="py-6 text-center text-sm text-slate-500">
            You haven&apos;t submitted any lost or found reports yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-400 dark:border-slate-800">
                  <th className="py-3 pr-4">Item</th>
                  <th className="py-3 pr-4">Type</th>
                  <th className="py-3 pr-4">Location</th>
                  <th className="py-3 pr-4">Approval</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentReports.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">
                      <Link to={`/items/${item._id}`} className="hover:text-[#4F46E5]">
                        {item.title}
                      </Link>
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant={item.type} />
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-300">
                      {item.location}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant={item.approvalStatus} />
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant={item.status} />
                    </td>
                    <td className="py-3 text-right text-xs text-slate-500">
                      {formatDate(item.dateLostOrFound)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <RecentlyViewedSection items={recentItems} onClear={clearRecentlyViewed} />
    </div>
  );
}
