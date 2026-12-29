import { useEffect, useState } from 'react';
import { MessageSquareHeart, Send, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';
import { feedbackService } from '../../services/portalServices';
import { FEEDBACK_TYPES } from '../../utils/constants';
import { formatDate, getErrorMessage } from '../../utils/formatters';

/**
 * Interactive Portal Feedback & Recovery Story page allowing students and guests
 * to submit feedback, feature ideas, or recovery testimonials and track admin replies.
 */
export default function FeedbackPage() {
  const { user, isAuthenticated } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    type: 'general',
    rating: 5,
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [myFeedback, setMyFeedback] = useState([]);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    if (!isAuthenticated) return;
    feedbackService
      .getMine()
      .then((res) => setMyFeedback(res.feedback || []))
      .catch(() => setMyFeedback([]));
  }, [isAuthenticated]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await feedbackService.submit(form);
      toast.success(res.message);
      setForm((prev) => ({ ...prev, subject: '', message: '' }));
      if (isAuthenticated) {
        setMyFeedback((prev) => [res.feedback, ...prev]);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-300">
          <MessageSquareHeart className="h-3.5 w-3.5 text-[#10B981]" /> Campus Feedback Loop
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-[#0F172A] dark:text-white">
          Feedback &amp; Recovery Stories
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Share your campus recovery experience, suggest portal improvements, or report a bug.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="surface-card space-y-4 p-6 lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Your Name *
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Full name"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Campus Email *
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@campus.edu"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Feedback Type
              </label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="input-field"
              >
                {FEEDBACK_TYPES.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Experience Rating
              </label>
              <div className="flex h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 dark:border-slate-700 dark:bg-slate-800">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setForm({ ...form, rating: star })}
                    aria-label={`Rate ${star} stars`}
                    className="p-0.5 transition hover:scale-110"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        star <= form.rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-auto text-xs font-semibold text-slate-500">
                  {form.rating}/5
                </span>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Subject *
            </label>
            <input
              required
              minLength={3}
              maxLength={120}
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="e.g. Found my lost keys via Central Library poster"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Message *
            </label>
            <textarea
              required
              rows={4}
              minLength={10}
              maxLength={1500}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Share details, suggestions, or how FindIt helped you..."
              className="input-field"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            <Send className="h-4 w-4" />
            {submitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>

        <div className="space-y-4 lg:col-span-5">
          <div className="surface-card p-6">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {isAuthenticated ? 'Your Submitted Feedback' : 'Why Your Feedback Matters'}
            </h2>

            {!isAuthenticated ? (
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Sign in with your Student account before submitting if you want to receive direct
                administrator updates and view your past submissions here.
              </p>
            ) : myFeedback.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                You haven&apos;t submitted feedback yet. Use the form on the left to share ideas or stories.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {myFeedback.map((item) => (
                  <div
                    key={item._id}
                    className="rounded-xl border border-slate-200/80 p-3.5 text-xs dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={item.status} />
                      <span className="text-[11px] text-slate-400">
                        {formatDate(item.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1.5 font-bold text-slate-900 dark:text-white">
                      {item.subject}
                    </p>
                    <p className="mt-1 text-slate-600 dark:text-slate-300">{item.message}</p>
                    {item.adminReply && (
                      <div className="mt-2 rounded-lg bg-emerald-50/80 p-2.5 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
                        <strong>Admin Response:</strong> {item.adminReply}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
