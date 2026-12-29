import { useState } from 'react';
import { Flag } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../common/Modal';
import { itemService } from '../../services/itemService';
import { FLAG_REASONS } from '../../utils/constants';
import { getErrorMessage } from '../../utils/formatters';

/**
 * Modal enabling students to report spam, duplicate, fake, or inappropriate
 * campus item listings for administrator review.
 */
export default function FlagItemModal({ isOpen, onClose, item }) {
  const [reason, setReason] = useState('spam');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await itemService.flagItem(item._id, { reason, details });
      toast.success(res.message);
      setDetails('');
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
      title="Report Inappropriate Listing"
      subtitle={item?.title}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Reason for Reporting *
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="input-field"
          >
            {FLAG_REASONS.map((entry) => (
              <option key={entry.value} value={entry.value}>
                {entry.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Additional Context (Optional)
          </label>
          <textarea
            rows={3}
            maxLength={500}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Share why this listing needs moderator attention..."
            className="input-field"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
          >
            <Flag className="h-4 w-4" />
            {submitting ? 'Reporting...' : 'Submit Report'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
