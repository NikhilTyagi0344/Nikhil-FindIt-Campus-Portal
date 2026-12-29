import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  Flag,
  MapPin,
  Printer,
  QrCode,
  RefreshCw,
  Share2,
  ShieldCheck,
  Tag,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import CategoryIcon from '../../components/common/CategoryIcon';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { PageLoader } from '../../components/common/Skeleton';
import ClaimModal from '../../components/items/ClaimModal';
import FlagItemModal from '../../components/items/FlagItemModal';
import ItemQrModal from '../../components/items/ItemQrModal';
import PrintablePosterModal from '../../components/items/PrintablePosterModal';
import SmartMatchPanel from '../../components/items/SmartMatchPanel';
import { useAuth } from '../../context/AuthContext';
import { useRecentlyViewed } from '../../hooks/useRecentlyViewed';
import { itemService } from '../../services/itemService';
import { bookmarkService } from '../../services/portalServices';
import {
  formatDate,
  getErrorMessage,
  getExpiryStatus,
  resolveImageUrl,
} from '../../utils/formatters';

/**
 * Page 12: Rich Item Details view with photo gallery switcher, bookmarking,
 * private ownership claim modal, owner/admin controls, and Smart Matches.
 */
export default function ItemDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, refreshUser } = useAuth();

  const [item, setItem] = useState(null);
  const [smartMatches, setSmartMatches] = useState([]);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [myClaim, setMyClaim] = useState(null);
  const [totalClaimsCount, setTotalClaimsCount] = useState(0);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [posterModalOpen, setPosterModalOpen] = useState(false);
  const [flagModalOpen, setFlagModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [returnDialogOpen, setReturnDialogOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const { recordViewedItem } = useRecentlyViewed();

  const loadItem = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await itemService.getItemById(id);
      setItem(data.item);
      setSmartMatches(data.smartMatches || []);
      setIsBookmarked(Boolean(data.isBookmarked));
      setMyClaim(data.myClaim || null);
      setTotalClaimsCount(data.totalClaimsCount || 0);
      setActiveImgIdx(0);
      recordViewedItem(data.item);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadItem();
  }, [loadItem]);

  if (loading) return <PageLoader />;

  if (error || !item) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="surface-card p-8">
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Listing Unavailable
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {error || 'This item report could not be found.'}
          </p>
          <Link to="/browse" className="btn-primary mt-6">
            Back to Browse Items
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = user && String(item.reportedBy?._id) === String(user._id);
  const canManage = isOwner || isAdmin;
  const canClaim =
    item.approvalStatus === 'approved' &&
    item.status !== 'returned' &&
    !isOwner &&
    !myClaim;

  const images = item.images || [];
  const activeImage = images[activeImgIdx] ? resolveImageUrl(images[activeImgIdx]) : '';
  const expiry = getExpiryStatus(item.expiresAt, item.status);

  const handleRenew = async () => {
    try {
      setActionLoading(true);
      const res = await itemService.renewItem(item._id);
      toast.success(res.message);
      loadItem();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleBookmark = async () => {
    if (!isAuthenticated) {
      toast('Sign in to save items to your bookmarks.');
      navigate('/login');
      return;
    }
    try {
      const res = await bookmarkService.toggleBookmark(item._id);
      setIsBookmarked(res.bookmarked);
      toast.success(res.message);
      refreshUser();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Report link copied to clipboard!');
    } catch {
      toast.success('Shareable URL ready in browser address bar.');
    }
  };

  const handleMarkReturned = async () => {
    try {
      setActionLoading(true);
      const res = await itemService.markReturned(item._id);
      toast.success(res.message);
      setReturnDialogOpen(false);
      loadItem();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setActionLoading(true);
      await itemService.deleteItem(item._id);
      toast.success('Report permanently deleted.');
      navigate('/my-reports');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#4F46E5] dark:text-slate-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Listings
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setQrModalOpen(true)}
            className="btn-secondary px-3 py-2 text-xs"
          >
            <QrCode className="h-3.5 w-3.5 text-[#4F46E5]" />
            QR Code
          </button>
          <button
            type="button"
            onClick={() => setPosterModalOpen(true)}
            className="btn-secondary px-3 py-2 text-xs"
          >
            <Printer className="h-3.5 w-3.5 text-[#2563EB]" />
            Print Poster
          </button>
          <button type="button" onClick={handleCopyLink} className="btn-secondary px-3 py-2 text-xs">
            <Share2 className="h-3.5 w-3.5" />
            Share
          </button>
          <button
            type="button"
            onClick={handleBookmark}
            className={`btn-secondary px-3 py-2 text-xs ${
              isBookmarked ? 'border-[#4F46E5] text-[#4F46E5] dark:text-indigo-400' : ''
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
            {isBookmarked ? 'Saved' : 'Bookmark'}
          </button>
          {!isOwner && (
            <button
              type="button"
              onClick={() => {
                if (!isAuthenticated) {
                  toast('Please sign in to report a listing concern.');
                  navigate('/login');
                  return;
                }
                setFlagModalOpen(true);
              }}
              title="Report inappropriate or spam listing"
              className="btn-secondary px-2.5 py-2 text-xs text-rose-600 dark:text-rose-400"
            >
              <Flag className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Details Split Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Photos */}
        <div className="lg:col-span-6">
          <div className="surface-card overflow-hidden p-3">
            <div className="aspect-[4/3] overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
              {activeImage ? (
                <img
                  src={activeImage}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-slate-400">
                  <CategoryIcon category={item.category} className="h-14 w-14 text-[#4F46E5]/50" />
                  <p className="text-sm font-medium">No photograph attached</p>
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-3 grid grid-cols-4 gap-2">
                {images.map((img, idx) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveImgIdx(idx)}
                    className={`aspect-square overflow-hidden rounded-lg border-2 transition ${
                      idx === activeImgIdx
                        ? 'border-[#4F46E5]'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={resolveImageUrl(img)}
                      alt={`Thumbnail ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Metadata & Actions */}
        <div className="space-y-5 lg:col-span-6">
          <div className="surface-card p-6 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={item.type} />
              <Badge variant={item.status} />
              <Badge variant={item.approvalStatus} />
              {item.status !== 'returned' && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    expiry.isExpiringSoon
                      ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-200'
                      : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <Clock className="h-3 w-3" /> {expiry.label}
                </span>
              )}
              <span className="ml-auto inline-flex items-center gap-1 text-xs text-slate-400">
                <Eye className="h-3.5 w-3.5" /> {item.viewsCount} views
              </span>
            </div>

            <h1 className="mt-3 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl dark:text-white">
              {item.title}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {item.description}
            </p>

            {item.approvalStatus === 'rejected' && item.rejectionReason && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-200">
                <strong>Rejection Reason:</strong> {item.rejectionReason}
              </div>
            )}

            {/* Structured Attributes Grid */}
            <div className="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs dark:border-slate-800 dark:bg-slate-800/50">
              <div>
                <span className="text-slate-400">Category</span>
                <p className="mt-0.5 flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
                  <CategoryIcon category={item.category} className="h-3.5 w-3.5 text-[#4F46E5]" />
                  {item.category}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Primary Colour</span>
                <p className="mt-0.5 font-semibold text-slate-800 dark:text-slate-100">
                  {item.colour}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Brand / Make</span>
                <p className="mt-0.5 flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-100">
                  <Tag className="h-3.5 w-3.5 text-slate-400" />
                  {item.brand || 'Generic'}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Campus Location</span>
                <p className="mt-0.5 flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-100">
                  <MapPin className="h-3.5 w-3.5 text-[#2563EB]" />
                  {item.location}
                </p>
              </div>
              <div>
                <span className="text-slate-400">
                  Date {item.type === 'lost' ? 'Lost' : 'Found'}
                </span>
                <p className="mt-0.5 flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-100">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  {formatDate(item.dateLostOrFound)}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Pickup / Security Desk</span>
                <p className="mt-0.5 flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-100">
                  <Building2 className="h-3.5 w-3.5 text-[#10B981]" />
                  {item.handoverLocation}
                </p>
              </div>
            </div>

            {/* Reporter Card */}
            <div className="mt-5 flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 p-3.5 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <Avatar user={item.reportedBy} size="md" />
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {item.reportedBy?.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.reportedBy?.department} • {totalClaimsCount} active claim(s)
                  </p>
                </div>
              </div>
            </div>

            {/* Claim or Owner Action Buttons */}
            <div className="mt-6 space-y-3">
              {myClaim && (
                <div className="flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-xs dark:border-indigo-500/30 dark:bg-indigo-950/30">
                  <div>
                    <p className="font-bold text-indigo-900 dark:text-indigo-200">
                      Your Ownership Claim Status: <span className="uppercase">{myClaim.status}</span>
                    </p>
                    <p className="mt-0.5 text-indigo-700 dark:text-indigo-300">
                      Track verification progress inside My Claims.
                    </p>
                  </div>
                  <Link to="/my-claims" className="btn-primary px-3 py-1.5 text-xs">
                    View Claim
                  </Link>
                </div>
              )}

              {canClaim && (
                <button
                  type="button"
                  onClick={() => {
                    if (!isAuthenticated) {
                      toast('Please sign in as a student to submit an ownership claim.');
                      navigate('/login');
                      return;
                    }
                    setClaimModalOpen(true);
                  }}
                  className="btn-emerald w-full py-3"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Claim This Item (Private Proof)
                </button>
              )}

              {canManage && (
                <div className="flex flex-wrap gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
                  {item.status !== 'returned' && (
                    <Link to={`/items/${item._id}/edit`} className="btn-secondary text-xs">
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit Report
                    </Link>
                  )}
                  {item.status !== 'returned' && (
                    <button
                      type="button"
                      onClick={handleRenew}
                      disabled={actionLoading}
                      className="btn-secondary text-xs text-[#4F46E5]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Renew (+30d)
                    </button>
                  )}
                  {item.status !== 'returned' && (
                    <button
                      type="button"
                      onClick={() => setReturnDialogOpen(true)}
                      className="btn-emerald text-xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark as Returned
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDeleteDialogOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Report
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Automatic Smart Matching Section */}
      <SmartMatchPanel matches={smartMatches} sourceType={item.type} />

      <ClaimModal
        isOpen={claimModalOpen}
        onClose={() => setClaimModalOpen(false)}
        item={item}
        onSuccess={() => {
          loadItem();
          refreshUser();
        }}
      />

      <ItemQrModal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        item={item}
      />

      <PrintablePosterModal
        isOpen={posterModalOpen}
        onClose={() => setPosterModalOpen(false)}
        item={item}
      />

      <FlagItemModal
        isOpen={flagModalOpen}
        onClose={() => setFlagModalOpen(false)}
        item={item}
      />

      <ConfirmDialog
        isOpen={returnDialogOpen}
        onClose={() => setReturnDialogOpen(false)}
        onConfirm={handleMarkReturned}
        loading={actionLoading}
        variant="emerald"
        title="Confirm Item Return"
        message="Mark this listing as returned to its owner? This closes the case and updates campus recovery metrics."
        confirmText="Yes, Mark Returned"
      />

      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        loading={actionLoading}
        variant="danger"
        title="Delete Item Report"
        message="Permanently remove this report and its uploaded images? This action cannot be undone."
        confirmText="Delete Report"
      />
    </div>
  );
}
