import { useCallback, useEffect, useState } from 'react';
import { HardDrive, RefreshCw, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmDialog from '../common/ConfirmDialog';
import { adminService } from '../../services/portalServices';
import { getErrorMessage } from '../../utils/formatters';

/**
 * Administrative upload maintenance panel scanning local storage for unreferenced
 * orphaned images and reclaiming disk space safely.
 */
export default function AdminStoragePanel() {
  const [audit, setAudit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirmClean, setConfirmClean] = useState(false);
  const [cleaning, setCleaning] = useState(false);

  const runAudit = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.auditUploads();
      setAudit(res.report);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    runAudit();
  }, [runAudit]);

  const handleCleanup = async () => {
    try {
      setCleaning(true);
      const res = await adminService.cleanupUploads();
      toast.success(res.message);
      setConfirmClean(false);
      await runAudit();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCleaning(false);
    }
  };

  return (
    <div className="surface-card space-y-5 p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5] dark:bg-indigo-500/15">
            <HardDrive className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Local Upload Storage Maintenance
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Cross-checks local files in uploads/items, uploads/claims, and uploads/avatars against MongoDB.
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={runAudit} disabled={loading} className="btn-secondary text-xs">
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Re-Scan Disk
          </button>
          <button
            type="button"
            disabled={!audit || audit.orphanedCount === 0}
            onClick={() => setConfirmClean(true)}
            className="btn-primary text-xs"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clean Orphaned Files
          </button>
        </div>
      </div>

      {audit && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <span className="text-xs text-slate-400">Scanned User Files</span>
            <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
              {audit.totalScanned}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <span className="text-xs text-slate-400">Referenced in DB</span>
            <p className="mt-1 font-display text-2xl font-bold text-[#10B981]">
              {audit.referencedCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <span className="text-xs text-slate-400">Orphaned Files</span>
            <p className="mt-1 font-display text-2xl font-bold text-amber-500">
              {audit.orphanedCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <span className="text-xs text-slate-400">Reclaimable Size</span>
            <p className="mt-1 font-display text-2xl font-bold text-[#4F46E5]">
              {(audit.reclaimableBytes / 1024).toFixed(1)} KB
            </p>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmClean}
        onClose={() => setConfirmClean(false)}
        onConfirm={handleCleanup}
        loading={cleaning}
        variant="danger"
        title="Delete Orphaned Uploaded Images"
        message={`Safely remove ${audit?.orphanedCount || 0} unreferenced image file(s) from local upload storage?`}
        confirmText="Clean Orphaned Files"
      />
    </div>
  );
}
