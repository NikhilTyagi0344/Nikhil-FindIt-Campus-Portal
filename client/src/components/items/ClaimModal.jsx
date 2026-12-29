import { useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../common/Modal';
import ImageDropzone from './ImageDropzone';
import { claimService } from '../../services/portalServices';
import { getErrorMessage } from '../../utils/formatters';

/**
 * Modal form allowing verified students to submit private ownership evidence
 * against an item listing without exposing sensitive proof publicly.
 */
export default function ClaimModal({ isOpen, onClose, item, onSuccess }) {
  const [ownershipProof, setOwnershipProof] = useState('');
  const [identifyingMarks, setIdentifyingMarks] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [lostDateApprox, setLostDateApprox] = useState('');
  const [proofFiles, setProofFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (ownershipProof.trim().length < 15) {
      toast.error('Please enter at least 15 characters of private ownership details.');
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('itemId', item._id);
      formData.append('ownershipProof', ownershipProof.trim());
      if (identifyingMarks.trim()) formData.append('identifyingMarks', identifyingMarks.trim());
      if (contactPhone.trim()) formData.append('contactPhone', contactPhone.trim());
      if (lostDateApprox) formData.append('lostDateApprox', lostDateApprox);
      if (proofFiles[0]?.file) formData.append('proofImage', proofFiles[0].file);

      const data = await claimService.createClaim(formData);
      toast.success(data.message);
      setOwnershipProof('');
      setIdentifyingMarks('');
      setProofFiles([]);
      onSuccess?.(data.claim);
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Submit Private Ownership Claim"
      subtitle={`Claiming: ${item?.title || ''}`}
      maxWidth="max-w-xl"
    >
      <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-xs leading-relaxed text-indigo-900 dark:border-indigo-500/30 dark:bg-indigo-950/40 dark:text-indigo-200">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#4F46E5]" />
        <div>
          <strong>Private Evidence Guarantee:</strong> Your serial number, secret markings, and
          proof photo are strictly restricted to Campus Administrators for verification and are
          never displayed publicly.
        </div>
      </div>

      {item?.verificationHint && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-xs text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-200">
          <span className="font-semibold">Finder Verification Prompt:</span> {item.verificationHint}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Private Ownership Proof *
          </label>
          <textarea
            rows={4}
            required
            value={ownershipProof}
            onChange={(e) => setOwnershipProof(e.target.value)}
            placeholder="Describe hidden details only the real owner would know (e.g., lockscreen wallpaper, receipt, serial digits, items inside pocket, stickers)..."
            className="input-field"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Unique Marks / Scratches
            </label>
            <input
              type="text"
              value={identifyingMarks}
              onChange={(e) => setIdentifyingMarks(e.target.value)}
              placeholder="e.g., Scratch near hinge, initials R.V."
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Approximate Date Lost
            </label>
            <input
              type="date"
              value={lostDateApprox}
              onChange={(e) => setLostDateApprox(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Contact Phone for Pickup Desk
          </label>
          <input
            type="text"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="+91-98XXX-XXXXX"
            className="input-field"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Optional Proof Image (Purchase Invoice / Older Photo)
          </label>
          <ImageDropzone files={proofFiles} setFiles={setProofFiles} maxFiles={1} />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-primary">
            <ShieldCheck className="h-4 w-4" />
            {submitting ? 'Submitting Proof...' : 'Submit Private Claim'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
