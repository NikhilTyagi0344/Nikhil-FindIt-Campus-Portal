import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../common/Badge';
import Modal from '../common/Modal';
import { TableSkeleton } from '../common/Skeleton';
import { adminService } from '../../services/portalServices';
import { formatDate, getErrorMessage, resolveImageUrl } from '../../utils/formatters';

/**
 * Administrative Claim Verification Queue allowing Campus Admins to inspect
 * private ownership proof and approve/reject ownership claims securely.
 */
export default function AdminClaimsPanel({ onRefreshAnalytics }) {
  const [claims, setClaims] = useState([]);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [reviewModal, setReviewModal] = useState({
    open: false,
    claim: null,
    decision: 'approved',
    adminNotes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const loadClaims = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getClaims({ status: statusFilter });
      setClaims(res.claims || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadClaims();
  }, [loadClaims]);

  const handleDecisionSubmit = async (e) => {
    e.preventDefault();
    if (!reviewModal.claim) return;
    try {
      setSubmitting(true);
      await adminService.reviewClaim(reviewModal.claim._id, {
        status: reviewModal.decision,
        adminNotes: reviewModal.adminNotes,
      });
      toast.success(
        reviewModal.decision === 'approved'
          ? 'Claim approved and item marked returned!'
          : 'Claim declined and student notified.'
      );
      setReviewModal({ open: false, claim: null, decision: 'approved', adminNotes: '' });
      await loadClaims();
      onRefreshAnalytics?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="surface-card flex flex-wrap gap-2 p-4">
        {['pending', 'approved', 'rejected', 'all'].map((status) => (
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
            {status} Claims
          </button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : claims.length === 0 ? (
        <div className="surface-card p-10 text-center text-sm text-slate-500">
          No {statusFilter === 'all' ? '' : statusFilter} ownership claims in queue.
        </div>
      ) : (
        <div className="space-y-4">
          {claims.map((claim) => (
            <div key={claim._id} className="surface-card space-y-4 p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={claim.status} />
                    <span className="text-xs text-slate-400">
                      Submitted {formatDate(claim.createdAt)}
                    </span>
                  </div>
                  <Link
                    to={`/items/${claim.item?._id}`}
                    className="mt-1.5 block font-display text-lg font-bold text-slate-900 hover:text-[#4F46E5] dark:text-white"
                  >
                    {claim.item?.title || 'Item Report'}
                  </Link>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Claimant: <strong>{claim.claimant?.name}</strong> ({claim.claimant?.studentId} •{' '}
                    {claim.claimant?.email}) • Phone: {claim.contactPhone || claim.claimant?.phone || 'N/A'}
                  </p>
                </div>

                {claim.status === 'pending' && (
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setReviewModal({
                          open: true,
                          claim,
                          decision: 'approved',
                          adminNotes: 'Ownership proof verified at Campus Security Desk.',
                        })
                      }
                      className="btn-emerald px-3.5 py-2 text-xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Verify &amp; Approve
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setReviewModal({
                          open: true,
                          claim,
                          decision: 'rejected',
                          adminNotes: '',
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </button>
                  </div>
                )}
              </div>

              {/* Private Evidence Panel */}
              <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/50 p-4 text-xs dark:border-indigo-500/30 dark:bg-indigo-950/30">
                <p className="flex items-center gap-1.5 font-bold text-indigo-900 dark:text-indigo-200">
                  <Lock className="h-3.5 w-3.5 text-[#4F46E5]" /> Private Claimant Evidence (Admin Eyes Only)
                </p>
                {claim.item?.verificationHint && (
                  <p className="mt-1.5 text-emerald-700 dark:text-emerald-300">
                    <strong>Finder Prompt:</strong> {claim.item.verificationHint}
                  </p>
                )}
                <p className="mt-2 leading-relaxed text-slate-700 dark:text-slate-200">
                  <strong>Proof Description:</strong> {claim.ownershipProof}
                </p>
                {claim.identifyingMarks && (
                  <p className="mt-1 text-slate-600 dark:text-slate-300">
                    <strong>Identifying Marks:</strong> {claim.identifyingMarks}
                  </p>
                )}
                {claim.proofImage && (
                  <img
                    src={resolveImageUrl(claim.proofImage)}
                    alt="Private proof"
                    className="mt-2.5 h-24 w-24 rounded-lg border border-slate-200 object-cover"
                  />
                )}
              </div>

              {claim.adminNotes && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <strong>Admin Notes:</strong> {claim.adminNotes}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={reviewModal.open}
        onClose={() => setReviewModal({ open: false, claim: null, decision: 'approved', adminNotes: '' })}
        title={reviewModal.decision === 'approved' ? 'Approve Ownership Claim' : 'Reject Ownership Claim'}
        subtitle={reviewModal.claim?.item?.title}
      >
        <form onSubmit={handleDecisionSubmit} className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {reviewModal.decision === 'approved'
              ? 'Approving this claim marks the item as RETURNED and notifies both the owner and finder.'
              : 'Provide brief verification feedback explaining why the ownership proof could not be confirmed.'}
          </p>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Admin Verification Notes
            </label>
            <textarea
              rows={3}
              required={reviewModal.decision === 'rejected'}
              value={reviewModal.adminNotes}
              onChange={(e) => setReviewModal((prev) => ({ ...prev, adminNotes: e.target.value }))}
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() =>
                setReviewModal({ open: false, claim: null, decision: 'approved', adminNotes: '' })
              }
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={reviewModal.decision === 'approved' ? 'btn-emerald' : 'btn-primary'}
            >
              {submitting ? 'Saving...' : 'Confirm Decision'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
