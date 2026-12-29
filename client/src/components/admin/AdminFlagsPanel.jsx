import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Eye, Flag, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../common/Badge';
import ConfirmDialog from '../common/ConfirmDialog';
import { TableSkeleton } from '../common/Skeleton';
import { adminService } from '../../services/portalServices';
import { formatDateTime, getErrorMessage } from '../../utils/formatters';

/**
 * Administrative moderation queue for student-flagged inappropriate or spam listings.
 */
export default function AdminFlagsPanel({ onRefreshAnalytics }) {
  const [flags, setFlags] = useState([]);
  const [statusFilter, setStatusFilter] = useState('open');
  const [loading, setLoading] = useState(true);
  const [confirmState, setConfirmState] = useState({ open: false, flag: null, action: 'dismiss' });
  const [processing, setProcessing] = useState(false);

  const loadFlags = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getFlags({ status: statusFilter });
      setFlags(res.flags || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadFlags();
  }, [loadFlags]);

  const executeResolve = async () => {
    if (!confirmState.flag) return;
    try {
      setProcessing(true);
      const res = await adminService.resolveFlag(confirmState.flag._id, {
        action: confirmState.action,
      });
      toast.success(res.message);
      setConfirmState({ open: false, flag: null, action: 'dismiss' });
      await loadFlags();
      onRefreshAnalytics?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="surface-card flex flex-wrap gap-2 p-4">
        {['open', 'dismissed', 'action_taken', 'all'].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize transition ${
              statusFilter === status
                ? 'bg-[#4F46E5] text-white'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {status.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : flags.length === 0 ? (
        <div className="surface-card p-10 text-center text-sm text-slate-500">
          No flagged listings in &ldquo;{statusFilter.replace('_', ' ')}&rdquo; queue.
        </div>
      ) : (
        <div className="space-y-3">
          {flags.map((flag) => (
            <div
              key={flag._id}
              className="surface-card flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={flag.status} />
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                    <Flag className="h-3 w-3" /> {flag.reason}
                  </span>
                  <span className="text-xs text-slate-400">{formatDateTime(flag.createdAt)}</span>
                </div>
                <p className="mt-1.5 font-display text-base font-bold text-slate-900 dark:text-white">
                  {flag.item?.title || 'Removed Listing'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Flagged by: {flag.reportedBy?.name} ({flag.reportedBy?.studentId})
                  {flag.details ? ` — "${flag.details}"` : ''}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {flag.item?._id && (
                  <Link to={`/items/${flag.item._id}`} className="btn-secondary px-3 py-1.5 text-xs">
                    <Eye className="h-3.5 w-3.5" /> View Listing
                  </Link>
                )}
                {flag.status === 'open' && (
                  <>
                    <button
                      type="button"
                      onClick={() => setConfirmState({ open: true, flag, action: 'dismiss' })}
                      className="btn-secondary px-3 py-1.5 text-xs text-[#10B981]"
                    >
                      <Check className="h-3.5 w-3.5" /> Dismiss Flag
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmState({ open: true, flag, action: 'remove_item' })}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove Listing
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmState.open}
        onClose={() => setConfirmState({ open: false, flag: null, action: 'dismiss' })}
        onConfirm={executeResolve}
        loading={processing}
        variant={confirmState.action === 'remove_item' ? 'danger' : 'emerald'}
        title={confirmState.action === 'remove_item' ? 'Remove Flagged Listing' : 'Dismiss Flag'}
        message={
          confirmState.action === 'remove_item'
            ? `Permanently delete "${confirmState.flag?.item?.title}" and resolve open flags?`
            : 'Dismiss this community flag and keep the listing live?'
        }
        confirmText={confirmState.action === 'remove_item' ? 'Remove Listing' : 'Dismiss Flag'}
      />
    </div>
  );
}
