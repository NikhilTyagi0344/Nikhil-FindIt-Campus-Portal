import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Edit3, Eye, PlusCircle, RefreshCw, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../../components/common/Badge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { TableSkeleton } from '../../components/common/Skeleton';
import EmptyStateIllustration from '../../components/illustrations/EmptyStateIllustration';
import { useAuth } from '../../context/AuthContext';
import { itemService } from '../../services/itemService';
import { formatDate, getErrorMessage, getExpiryStatus, resolveImageUrl } from '../../utils/formatters';

/**
 * Page 13: My Reports allowing students to filter, edit, mark returned, and delete reports.
 */
export default function MyReportsPage() {
  const { refreshUser } = useAuth();
  const [items, setItems] = useState([]);
  const [filterTab, setFilterTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [confirmState, setConfirmState] = useState({ open: false, mode: null, item: null });
  const [actionLoading, setActionLoading] = useState(false);

  const loadReports = useCallback(async () => {
    try {
      setLoading(true);
      const data = await itemService.getMyItems();
      setItems(data.items || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const filteredItems = items.filter((item) => {
    if (filterTab === 'all') return true;
    if (filterTab === 'returned') return item.status === 'returned';
    return item.approvalStatus === filterTab;
  });

  const executeConfirm = async () => {
    if (!confirmState.item) return;
    try {
      setActionLoading(true);
      if (confirmState.mode === 'return') {
        await itemService.markReturned(confirmState.item._id);
        toast.success('Report marked as returned.');
      } else {
        await itemService.deleteItem(confirmState.item._id);
        toast.success('Report deleted permanently.');
      }
      setConfirmState({ open: false, mode: null, item: null });
      await loadReports();
      refreshUser();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleRenew = async (itemId) => {
    try {
      const res = await itemService.renewItem(itemId);
      toast.success(res.message);
      await loadReports();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#0F172A] dark:text-white">
            My Submitted Reports
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track moderation status, edit listings, or close cases once items are returned.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/report/lost" className="btn-secondary text-xs">
            <PlusCircle className="h-4 w-4 text-rose-500" /> Report Lost
          </Link>
          <Link to="/report/found" className="btn-primary text-xs">
            <PlusCircle className="h-4 w-4" /> Report Found
          </Link>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { id: 'all', label: `All (${items.length})` },
          { id: 'pending', label: 'Pending Review' },
          { id: 'approved', label: 'Approved' },
          { id: 'returned', label: 'Returned' },
          { id: 'rejected', label: 'Rejected' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterTab(tab.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              filterTab === tab.id
                ? 'bg-[#4F46E5] text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : filteredItems.length === 0 ? (
        <div className="surface-card p-12 text-center">
          <EmptyStateIllustration />
          <h2 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
            No reports in this view
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Submit a new lost or found report whenever something goes missing or is turned in.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => (
            <div
              key={item._id}
              className="surface-card flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-4">
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                  {item.images?.[0] && (
                    <img
                      src={resolveImageUrl(item.images[0])}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant={item.type} />
                    <Badge variant={item.approvalStatus} />
                    <Badge variant={item.status} />
                    {item.status !== 'returned' && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                          getExpiryStatus(item.expiresAt, item.status).isExpiringSoon
                            ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-200'
                            : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        <Clock className="h-3 w-3" />
                        {getExpiryStatus(item.expiresAt, item.status).label}
                      </span>
                    )}
                    {item.claimsCount > 0 && (
                      <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-[#4F46E5] dark:bg-indigo-500/20 dark:text-indigo-300">
                        {item.claimsCount} claim(s)
                      </span>
                    )}
                  </div>
                  <Link
                    to={`/items/${item._id}`}
                    className="mt-1.5 block font-display text-base font-bold text-slate-900 hover:text-[#4F46E5] dark:text-white"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.category} • {item.location} • {formatDate(item.dateLostOrFound)}
                  </p>
                  {item.approvalStatus === 'rejected' && item.rejectionReason && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                      Moderator note: {item.rejectionReason}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link to={`/items/${item._id}`} className="btn-secondary px-3 py-2 text-xs">
                  <Eye className="h-3.5 w-3.5" /> View
                </Link>
                {item.status !== 'returned' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleRenew(item._id)}
                      className="btn-secondary px-3 py-2 text-xs text-[#4F46E5]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" /> Renew
                    </button>
                    <Link to={`/items/${item._id}/edit`} className="btn-secondary px-3 py-2 text-xs">
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => setConfirmState({ open: true, mode: 'return', item })}
                      className="btn-emerald px-3 py-2 text-xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Mark Returned
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setConfirmState({ open: true, mode: 'delete', item })}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmState.open}
        onClose={() => setConfirmState({ open: false, mode: null, item: null })}
        onConfirm={executeConfirm}
        loading={actionLoading}
        variant={confirmState.mode === 'return' ? 'emerald' : 'danger'}
        title={confirmState.mode === 'return' ? 'Mark Item as Returned' : 'Delete Report'}
        message={
          confirmState.mode === 'return'
            ? `Confirm that "${confirmState.item?.title}" has been safely returned?`
            : `Delete "${confirmState.item?.title}" permanently?`
        }
        confirmText={confirmState.mode === 'return' ? 'Mark Returned' : 'Delete Report'}
      />
    </div>
  );
}
