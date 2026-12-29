import { useEffect, useState } from 'react';
import { Download, Printer, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../common/Modal';
import { claimService } from '../../services/portalServices';
import { formatDateTime, getErrorMessage } from '../../utils/formatters';

/**
 * Displays and exports official campus handover receipts for verified approved claims.
 */
export default function ClaimReceiptModal({ isOpen, onClose, claimId }) {
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !claimId) return;
    setLoading(true);
    claimService
      .getReceipt(claimId)
      .then((res) => setReceipt(res.receipt))
      .catch((err) => {
        toast.error(getErrorMessage(err));
        onClose();
      })
      .finally(() => setLoading(false));
  }, [isOpen, claimId, onClose]);

  const handleDownloadTextReceipt = () => {
    if (!receipt) return;
    const content = [
      '======================================================',
      '       FINDIT CAMPUS LOST & FOUND PORTAL',
      '         OFFICIAL OWNERSHIP CLAIM RECEIPT',
      '======================================================',
      `Receipt Number   : ${receipt.receiptNumber}`,
      `Verified At      : ${formatDateTime(receipt.issuedAt)}`,
      `Claim Submitted  : ${formatDateTime(receipt.submittedAt)}`,
      '------------------------------------------------------',
      `Item Title       : ${receipt.item?.title || 'N/A'}`,
      `Category / Colour: ${receipt.item?.category} • ${receipt.item?.colour}`,
      `Brand            : ${receipt.item?.brand || 'Generic'}`,
      `Campus Location  : ${receipt.item?.location}`,
      `Handover Desk    : ${receipt.handoverLocation}`,
      '------------------------------------------------------',
      `Claimant Name    : ${receipt.claimant?.name}`,
      `Student ID       : ${receipt.claimant?.studentId}`,
      `Department       : ${receipt.claimant?.department}`,
      `Verified By      : ${receipt.verifiedBy?.name} (${receipt.verifiedBy?.studentId})`,
      `Admin Notes      : ${receipt.adminNotes || 'Verified at Campus Security Desk.'}`,
      '======================================================',
      'Present this receipt and Student ID at the Handover Desk.',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${receipt.receiptNumber}.txt`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success('Claim handover receipt downloaded.');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Official Ownership Claim Receipt"
      subtitle="Present this receipt alongside your Student ID at the handover desk."
      maxWidth="max-w-lg"
    >
      {loading || !receipt ? (
        <div className="py-10 text-center text-sm text-slate-500">Generating verified receipt...</div>
      ) : (
        <>
          <div className="print-surface rounded-2xl border border-slate-200 bg-slate-50/70 p-5 text-xs dark:border-slate-700 dark:bg-slate-800/40">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-700">
              <div>
                <p className="font-display text-sm font-extrabold text-[#4F46E5] dark:text-indigo-400">
                  FindIt Verified Receipt
                </p>
                <p className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                  {receipt.receiptNumber}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981] px-2.5 py-1 text-[11px] font-bold text-white">
                <ShieldCheck className="h-3.5 w-3.5" /> APPROVED
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <span className="text-slate-400">Item</span>
                <p className="font-bold text-slate-900 dark:text-white">{receipt.item?.title}</p>
              </div>
              <div>
                <span className="text-slate-400">Pickup Desk</span>
                <p className="font-bold text-slate-900 dark:text-white">
                  {receipt.handoverLocation}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Claimant</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200">
                  {receipt.claimant?.name} ({receipt.claimant?.studentId})
                </p>
              </div>
              <div>
                <span className="text-slate-400">Verified On</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200">
                  {formatDateTime(receipt.issuedAt)}
                </p>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400">Verified By &amp; Remarks</span>
                <p className="mt-0.5 text-slate-700 dark:text-slate-300">
                  {receipt.verifiedBy?.name} — {receipt.adminNotes || 'Ownership evidence verified.'}
                </p>
              </div>
            </div>
          </div>

          <div className="no-print mt-5 flex justify-end gap-2.5">
            <button type="button" onClick={handleDownloadTextReceipt} className="btn-secondary text-xs">
              <Download className="h-3.5 w-3.5" /> Download Receipt (.txt)
            </button>
            <button type="button" onClick={() => window.print()} className="btn-primary text-xs">
              <Printer className="h-3.5 w-3.5" /> Print / Save PDF
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}
