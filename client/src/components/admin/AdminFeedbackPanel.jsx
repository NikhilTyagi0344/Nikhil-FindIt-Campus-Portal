import { useCallback, useEffect, useState } from 'react';
import { MessageSquare, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../common/Badge';
import Modal from '../common/Modal';
import { TableSkeleton } from '../common/Skeleton';
import { adminService } from '../../services/portalServices';
import { formatDateTime, getErrorMessage } from '../../utils/formatters';

/**
 * Administrative Feedback Dashboard enabling staff to triage student feedback,
 * bug reports, feature requests, and recovery stories with direct replies.
 */
export default function AdminFeedbackPanel() {
  const [feedbackList, setFeedbackList] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [replyModal, setReplyModal] = useState({
    open: false,
    entry: null,
    status: 'reviewed',
    adminReply: '',
  });
  const [saving, setSaving] = useState(false);

  const loadFeedback = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getFeedback({ status: statusFilter });
      setFeedbackList(res.feedback || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadFeedback();
  }, [loadFeedback]);

  const handleSaveReply = async (e) => {
    e.preventDefault();
    if (!replyModal.entry) return;
    try {
      setSaving(true);
      await adminService.reviewFeedback(replyModal.entry._id, {
        status: replyModal.status,
        adminReply: replyModal.adminReply,
      });
      toast.success('Feedback response saved.');
      setReplyModal({ open: false, entry: null, status: 'reviewed', adminReply: '' });
      loadFeedback();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="surface-card flex flex-wrap gap-2 p-4">
        {['all', 'new', 'reviewed', 'resolved'].map((status) => (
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
            {status === 'all' ? 'All Feedback' : status}
          </button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : feedbackList.length === 0 ? (
        <div className="surface-card p-10 text-center text-sm text-slate-500">
          No feedback entries found under &ldquo;{statusFilter}&rdquo;.
        </div>
      ) : (
        <div className="space-y-3">
          {feedbackList.map((entry) => (
            <div key={entry._id} className="surface-card space-y-3 p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={entry.status} />
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {entry.type.replace('_', ' ')}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-500">
                      <Star className="h-3.5 w-3.5 fill-current" /> {entry.rating}/5
                    </span>
                    <span className="text-xs text-slate-400">
                      {formatDateTime(entry.createdAt)}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-slate-900 dark:text-white">
                    {entry.subject}
                  </h3>
                  <p className="text-xs text-slate-500">
                    From: {entry.name} ({entry.email})
                    {entry.user?.studentId ? ` • ${entry.user.studentId}` : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setReplyModal({
                      open: true,
                      entry,
                      status: entry.status === 'new' ? 'reviewed' : entry.status,
                      adminReply: entry.adminReply || '',
                    })
                  }
                  className="btn-secondary shrink-0 px-3.5 py-2 text-xs"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-[#4F46E5]" />
                  Respond / Update
                </button>
              </div>

              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {entry.message}
              </p>

              {entry.adminReply && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-200">
                  <strong>Admin Reply:</strong> {entry.adminReply}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={replyModal.open}
        onClose={() => setReplyModal({ open: false, entry: null, status: 'reviewed', adminReply: '' })}
        title="Review & Reply to Feedback"
        subtitle={replyModal.entry?.subject}
      >
        <form onSubmit={handleSaveReply} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Status
            </label>
            <select
              value={replyModal.status}
              onChange={(e) => setReplyModal((prev) => ({ ...prev, status: e.target.value }))}
              className="input-field"
            >
              <option value="new">New</option>
              <option value="reviewed">Reviewed</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Administrator Reply (Notifies Student)
            </label>
            <textarea
              rows={3}
              value={replyModal.adminReply}
              onChange={(e) => setReplyModal((prev) => ({ ...prev, adminReply: e.target.value }))}
              placeholder="Write a helpful response..."
              className="input-field"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() =>
                setReplyModal({ open: false, entry: null, status: 'reviewed', adminReply: '' })
              }
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Response'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
