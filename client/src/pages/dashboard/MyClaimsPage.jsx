import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileCheck2, Lock, Undo2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../../components/common/Badge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { TableSkeleton } from '../../components/common/Skeleton';
import EmptyStateIllustration from '../../components/illustrations/EmptyStateIllustration';
import ClaimReceiptModal from '../../components/items/ClaimReceiptModal';
import ClaimTimeline from '../../components/items/ClaimTimeline';
import { useAuth } from '../../context/AuthContext';
import { claimService } from '../../services/portalServices';
import { formatDate, getErrorMessage, resolveImageUrl } from '../../utils/formatters';

/**
 * Page 14: My Claims tracking both submitted private ownership claims and
 * privacy-redacted incoming claims on items found by the student.
 */
export default function MyClaimsPage() {
  const { refreshUser } = useAuth();
  const [submittedClaims, setSubmittedClaims] = useState([]);
  const [receivedClaims, setReceivedClaims] = useState([]);
  const [activeTab, setActiveTab] = useState('submitted');
  const [loading, setLoading] = useState(true);
  const [withdrawTarget, setWithdrawTarget] = useState(null);
  const [withdrawing, setWithdrawing] = useState(false);
  const [receiptClaimId, setReceiptClaimId] = useState(null);

  const loadClaims = useCallback(async () => {
    try {
      setLoading(true);
      const data = await claimService.getMyClaims();
      setSubmittedClaims(data.submittedClaims || []);
      setReceivedClaims(data.receivedClaims || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClaims();
  }, [loadClaims]);

  const handleWithdraw = async () => {
    if (!withdrawTarget) return;
    try {
      setWithdrawing(true);
      await claimService.withdrawClaim(withdrawTarget._id);
      toast.success('Ownership claim withdrawn.');
      setWithdrawTarget(null);
      await loadClaims();
      refreshUser();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setWithdrawing(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-extrabold text-[#0F172A] dark:text-white">
          My Ownership Claims
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Monitor verification status of items you claimed and claims submitted on your found listings.
        </p>
      </div>

      <div className="mb-6 flex gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('submitted')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeTab === 'submitted'
              ? 'bg-[#4F46E5] text-white'
              : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          Submitted by Me ({submittedClaims.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('received')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeTab === 'received'
              ? 'bg-[#4F46E5] text-white'
              : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          Received on My Reports ({receivedClaims.length})
        </button>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : activeTab === 'submitted' ? (
        submittedClaims.length === 0 ? (
          <div className="surface-card p-12 text-center">
            <EmptyStateIllustration />
            <h2 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
              No ownership claims submitted yet
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Browse found items on campus and submit private ownership proof if you spot yours.
            </p>
            <Link to="/found-items" className="btn-primary mt-5">
              Browse Found Items
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {submittedClaims.map((claim) => (
              <div key={claim._id} className="surface-card p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={claim.status} />
                      <span className="text-xs text-slate-400">
                        Submitted {formatDate(claim.createdAt)}
                      </span>
                    </div>
                    <Link
                      to={`/items/${claim.item?._id}`}
                      className="mt-2 block font-display text-lg font-bold text-slate-900 hover:text-[#4F46E5] dark:text-white"
                    >
                      {claim.item?.title || 'Item Report'}
                    </Link>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {claim.item?.location} • {claim.item?.category}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {claim.status === 'approved' && (
                      <button
                        type="button"
                        onClick={() => setReceiptClaimId(claim._id)}
                        className="btn-emerald shrink-0 px-3 py-2 text-xs"
                      >
                        <FileCheck2 className="h-3.5 w-3.5" />
                        Download Receipt
                      </button>
                    )}
                    {claim.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => setWithdrawTarget(claim)}
                        className="btn-secondary shrink-0 px-3 py-2 text-xs"
                      >
                        <Undo2 className="h-3.5 w-3.5" />
                        Withdraw Claim
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-800/40">
                  <p className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                    <Lock className="h-3.5 w-3.5 text-[#4F46E5]" /> Your Private Ownership Evidence:
                  </p>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">{claim.ownershipProof}</p>
                  {claim.identifyingMarks && (
                    <p className="mt-1 text-slate-500">Marks: {claim.identifyingMarks}</p>
                  )}
                  {claim.proofImage && (
                    <img
                      src={resolveImageUrl(claim.proofImage)}
                      alt="Submitted proof"
                      className="mt-2 h-20 w-20 rounded-lg border border-slate-200 object-cover"
                    />
                  )}
                </div>

                {claim.adminNotes && (
                  <p className="mt-3 text-xs font-medium text-indigo-700 dark:text-indigo-300">
                    Administrator Remarks: {claim.adminNotes}
                  </p>
                )}

                <ClaimTimeline claim={claim} />
              </div>
            ))}
          </div>
        )
      ) : receivedClaims.length === 0 ? (
        <div className="surface-card p-12 text-center">
          <EmptyStateIllustration />
          <h2 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
            No incoming claims on your reports yet
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            When another student claims an item you turned in, you&apos;ll see its verification status here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {receivedClaims.map((claim) => (
            <div key={claim._id} className="surface-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Badge variant={claim.status} />
                  <h3 className="mt-2 font-display text-base font-bold text-slate-900 dark:text-white">
                    Claim on: {claim.item?.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Claimant: {claim.claimant?.name} ({claim.claimant?.studentId}) •{' '}
                    {formatDate(claim.createdAt)}
                  </p>
                </div>
                <Link to={`/items/${claim.item?._id}`} className="btn-secondary text-xs">
                  View Listing
                </Link>
              </div>
              <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800/50 dark:text-slate-300">
                <Lock className="h-3.5 w-3.5 text-[#4F46E5]" />
                {claim.privacyNotice}
              </p>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(withdrawTarget)}
        onClose={() => setWithdrawTarget(null)}
        onConfirm={handleWithdraw}
        loading={withdrawing}
        variant="danger"
        title="Withdraw Ownership Claim"
        message="Are you sure you want to withdraw this pending ownership claim?"
        confirmText="Withdraw Claim"
      />

      <ClaimReceiptModal
        isOpen={Boolean(receiptClaimId)}
        onClose={() => setReceiptClaimId(null)}
        claimId={receiptClaimId}
      />
    </div>
  );
}
