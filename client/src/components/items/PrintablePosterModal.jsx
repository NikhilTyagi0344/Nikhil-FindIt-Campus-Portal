import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Printer, MapPin, Calendar, Building2 } from 'lucide-react';
import Modal from '../common/Modal';
import { formatDate, resolveImageUrl } from '../../utils/formatters';

/**
 * Print-ready campus Lost/Found flyer modal featuring item photo, key specs,
 * Campus Security handover instructions, and an embedded scannable QR code.
 */
export default function PrintablePosterModal({ isOpen, onClose, item }) {
  const [qrDataUrl, setQrDataUrl] = useState('');

  const itemUrl =
    typeof window !== 'undefined' && item?._id
      ? `${window.location.origin}/items/${item._id}`
      : '';

  useEffect(() => {
    if (!isOpen || !itemUrl) return;
    QRCode.toDataURL(itemUrl, {
      width: 200,
      margin: 1,
      color: { dark: '#0F172A', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [isOpen, itemUrl]);

  if (!item) return null;

  const isLost = item.type === 'lost';
  const primaryImage = item.images?.[0] ? resolveImageUrl(item.images[0]) : '';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Printable Campus Poster"
      subtitle="Print or save as PDF for campus noticeboards and department bulletin boards."
      maxWidth="max-w-2xl"
    >
      <div className="print-surface overflow-hidden rounded-2xl border-2 border-slate-900 bg-white text-slate-900">
        {/* Bold Top Flyer Banner */}
        <div
          className={`px-6 py-4 text-center text-white ${
            isLost ? 'bg-rose-600' : 'bg-[#10B981]'
          }`}
        >
          <p className="text-xs font-bold uppercase tracking-[0.25em] opacity-90">
            FindIt Campus Noticeboard Flyer
          </p>
          <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight uppercase">
            {isLost ? 'LOST ITEM ALERT' : 'FOUND ITEM NOTICE'}
          </h2>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
            {primaryImage && (
              <div className="sm:col-span-5">
                <img
                  src={primaryImage}
                  alt={item.title}
                  className="aspect-[4/3] w-full rounded-xl border border-slate-200 object-cover"
                />
              </div>
            )}

            <div className={primaryImage ? 'sm:col-span-7' : 'sm:col-span-12'}>
              <span className="inline-block rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-bold text-[#4F46E5]">
                {item.category}
              </span>
              <h3 className="mt-2 font-display text-2xl font-extrabold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{item.description}</p>

              <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50 p-3 text-xs">
                <div>
                  <span className="text-slate-500">Primary Colour</span>
                  <p className="font-bold text-slate-900">{item.colour}</p>
                </div>
                <div>
                  <span className="text-slate-500">Brand / Make</span>
                  <p className="font-bold text-slate-900">{item.brand || 'Generic'}</p>
                </div>
                <div className="flex items-center gap-1 font-semibold text-slate-800">
                  <MapPin className="h-3.5 w-3.5 text-[#2563EB]" /> {item.location}
                </div>
                <div className="flex items-center gap-1 font-semibold text-slate-800">
                  <Calendar className="h-3.5 w-3.5 text-slate-500" />{' '}
                  {formatDate(item.dateLostOrFound)}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom QR + Handover Instructions Strip */}
          <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row">
            <div className="text-center sm:text-left">
              <p className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#4F46E5] sm:justify-start">
                <Building2 className="h-4 w-4" />
                {isLost ? 'Return / Contact Desk' : 'Claim Verification Desk'}
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">{item.handoverLocation}</p>
              <p className="mt-1 text-xs text-slate-600">
                Scan the QR code to view live status, Smart Matches, or submit private ownership proof on FindIt.
              </p>
            </div>

            {qrDataUrl && (
              <div className="shrink-0 rounded-xl border border-slate-300 bg-white p-2 text-center">
                <img src={qrDataUrl} alt="Scan QR Code" className="h-24 w-24" />
                <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Scan to Claim
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="no-print mt-5 flex justify-end gap-3">
        <button type="button" onClick={onClose} className="btn-secondary">
          Close
        </button>
        <button type="button" onClick={() => window.print()} className="btn-primary">
          <Printer className="h-4 w-4" />
          Print Poster / Save PDF
        </button>
      </div>
    </Modal>
  );
}
