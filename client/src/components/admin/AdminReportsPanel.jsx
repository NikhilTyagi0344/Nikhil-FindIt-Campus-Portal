import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, CheckCircle2, Eye, Search, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../common/Badge';
import ConfirmDialog from '../common/ConfirmDialog';
import Modal from '../common/Modal';
import { TableSkeleton } from '../common/Skeleton';
import { adminService } from '../../services/portalServices';
import { itemService } from '../../services/itemService';
import { formatDate, getErrorMessage, resolveImageUrl } from '../../utils/formatters';

/**
 * Administrative report moderation table for approving, rejecting with reason,
 * closing returned cases, and removing inappropriate listings.
 */
export default function AdminReportsPanel({ onRefreshAnalytics }) {
  const [items, setItems] = useState([]);
  const [approvalFilter, setApprovalFilter] = useState('pending');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  const [rejectModal, setRejectModal] = useState({ open: false, item: null, reason: '' });
  const [removeDialog, setRemoveDialog] = useState({ open: false, item: null });
  const [processing, setProcessing] = useState(false);

  const loadItems = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getItems({
        approvalStatus: approvalFilter,
        q: q.trim() || undefined,
        limit: 40,
      });
      setItems(res.items || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [approvalFilter, q]);

  useEffect(() => {
    const timer = setTimeout(loadItems, 150);
    return () => clearTimeout(timer);
  }, [loadItems]);

  const handleApprove = async (itemId) => {
    try {
      await adminService.reviewItem(itemId, { approvalStatus: 'approved' });
      toast.success('Report approved and published.');
      await loadItems();
      onRefreshAnalytics?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectModal.item) return;
    try {
      setProcessing(true);
      await adminService.reviewItem(rejectModal.item._id, {
        approvalStatus: 'rejected',
        rejectionReason: rejectModal.reason.trim() || 'Incomplete item details provided.',
      });
      toast.success('Report rejected and student notified.');
      setRejectModal({ open: false, item: null, reason: '' });
      await loadItems();
      onRefreshAnalytics?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setProcessing(false);
    }
  };

  const handleMarkReturned = async (itemId) => {
    try {
      await itemService.markReturned(itemId);
      toast.success('Case closed as returned.');
      await loadItems();
      onRefreshAnalytics?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleRemove = async () => {
    if (!removeDialog.item) return;
    try {
      setProcessing(true);
      await adminService.removeItem(
        removeDialog.item._id,
        'Removed by administrator for policy/inappropriate content.'
      );
      toast.success('Listing removed from FindIt.');
      setRemoveDialog({ open: false, item: null });
      await loadItems();
      onRefreshAnalytics?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="surface-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'pending', label: 'Pending Queue' },
            { id: 'approved', label: 'Approved' },
            { id: 'rejected', label: 'Rejected' },
            { id: 'all', label: 'All Listings' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setApprovalFilter(tab.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                approvalFilter === tab.id
                  ? 'bg-[#4F46E5] text-white'
                  : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter reports..."
            className="input-field py-2 pl-9 text-xs"
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : items.length === 0 ? (
        <div className="surface-card p-10 text-center text-sm text-slate-500">
          No reports matching &ldquo;{approvalFilter}&rdquo;.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item._id}
              className="surface-card flex flex-col justify-between gap-4 p-4 lg:flex-row lg:items-center"
            >
              <div className="flex items-start gap-3.5">
                <div className="h-14 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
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
                  </div>
                  <p className="mt-1 font-display text-sm font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.category} • {item.location} • Reported by {item.reportedBy?.name} (
                    {item.reportedBy?.studentId}) on {formatDate(item.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link to={`/items/${item._id}`} className="btn-secondary px-3 py-1.5 text-xs">
                  <Eye className="h-3.5 w-3.5" /> Inspect
                </Link>

                {item.approvalStatus !== 'approved' && (
                  <button
                    type="button"
                    onClick={() => handleApprove(item._id)}
                    className="btn-emerald px-3 py-1.5 text-xs"
                  >
                    <Check className="h-3.5 w-3.5" /> Approve
                  </button>
                )}

                {item.approvalStatus === 'pending' && (
                  <button
                    type="button"
                    onClick={() => setRejectModal({ open: true, item, reason: '' })}
                    className="btn-secondary px-3 py-1.5 text-xs text-amber-600 dark:text-amber-400"
                  >
                    <X className="h-3.5 w-3.5" /> Reject
                  </button>
                )}

                {item.approvalStatus === 'approved' && item.status !== 'returned' && (
                  <button
                    type="button"
                    onClick={() => handleMarkReturned(item._id)}
                    className="btn-secondary px-3 py-1.5 text-xs text-[#10B981]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Mark Returned
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setRemoveDialog({ open: true, item })}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={rejectModal.open}
        onClose={() => setRejectModal({ open: false, item: null, reason: '' })}
        title="Reject Item Report"
        subtitle={rejectModal.item?.title}
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Reason for Rejection (Sent to Student)
            </label>
            <textarea
              rows={3}
              required
              value={rejectModal.reason}
              onChange={(e) => setRejectModal((prev) => ({ ...prev, reason: e.target.value }))}
              placeholder="e.g. Please provide clearer item details or remove duplicate submission."
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRejectModal({ open: false, item: null, reason: '' })}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={processing} className="btn-primary">
              {processing ? 'Rejecting...' : 'Confirm Rejection'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={removeDialog.open}
        onClose={() => setRemoveDialog({ open: false, item: null })}
        onConfirm={handleRemove}
        loading={processing}
        variant="danger"
        title="Remove Inappropriate Listing"
        message={`Permanently delete "${removeDialog.item?.title}" and notify the submitting student?`}
        confirmText="Remove Listing"
      />
    </div>
  );
}
