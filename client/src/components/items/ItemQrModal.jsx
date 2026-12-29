import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Download, QrCode } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../common/Modal';

/**
 * Generates a scannable local QR code pointing directly to an item's detail route,
 * with downloadable PNG export for campus bulletin boards and student sharing.
 */
export default function ItemQrModal({ isOpen, onClose, item }) {
  const [qrDataUrl, setQrDataUrl] = useState('');

  const itemUrl =
    typeof window !== 'undefined' && item?._id
      ? `${window.location.origin}/items/${item._id}`
      : '';

  useEffect(() => {
    if (!isOpen || !itemUrl) return;
    QRCode.toDataURL(itemUrl, {
      width: 320,
      margin: 2,
      color: { dark: '#0F172A', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [isOpen, itemUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(itemUrl);
      toast.success('Listing URL copied!');
    } catch {
      toast.success('Share link ready below.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Listing QR Code"
      subtitle="Scan with any phone camera to open this campus listing directly."
      maxWidth="max-w-sm"
    >
      <div className="flex flex-col items-center text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          {qrDataUrl ? (
            <img src={qrDataUrl} alt={`QR Code for ${item?.title}`} className="h-56 w-56" />
          ) : (
            <div className="flex h-56 w-56 items-center justify-center text-slate-400">
              <QrCode className="h-10 w-10 animate-pulse" />
            </div>
          )}
        </div>

        <p className="mt-3 line-clamp-1 font-display text-sm font-bold text-slate-900 dark:text-white">
          {item?.title}
        </p>
        <p className="mt-1 break-all rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          {itemUrl}
        </p>

        <div className="mt-5 flex w-full gap-2.5">
          <button type="button" onClick={handleCopy} className="btn-secondary flex-1 text-xs">
            <Copy className="h-3.5 w-3.5" /> Copy Link
          </button>
          {qrDataUrl && (
            <a
              href={qrDataUrl}
              download={`findit-qr-${item?._id || 'item'}.png`}
              className="btn-primary flex-1 text-xs"
            >
              <Download className="h-3.5 w-3.5" /> Save PNG
            </a>
          )}
        </div>
      </div>
    </Modal>
  );
}
