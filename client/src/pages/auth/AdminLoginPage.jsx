import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LockKeyhole, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../utils/formatters';

/**
 * Dedicated Administrator Login portal enforcing role verification on login.
 */
export default function AdminLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await login({ email, password, portal: 'admin' });
      toast.success(`Administrator authenticated: ${res.user.name}`);
      navigate('/admin', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAdmin = () => {
    setEmail('admin@findit.campus.edu');
    setPassword('Admin@123');
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-md items-center px-4 py-12 sm:px-6">
      <div className="surface-card w-full overflow-hidden">
        <div className="bg-[#0F172A] px-6 py-5 text-white sm:px-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Shield className="h-3.5 w-3.5" /> Role-Protected Gateway
          </div>
          <h1 className="mt-3 font-display text-2xl font-bold">Campus Admin Sign In</h1>
          <p className="mt-1 text-xs text-slate-300">
            Restricted to authorized moderation &amp; security desk administrators.
          </p>
        </div>

        <div className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Administrator Email or Staff ID
              </label>
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@findit.campus.edu"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="input-field pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60 dark:bg-[#4F46E5] dark:hover:bg-[#4338CA]"
            >
              <LockKeyhole className="h-4 w-4" />
              {submitting ? 'Verifying Credentials...' : 'Sign In as Administrator'}
            </button>
          </form>

          <div className="mt-5 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-xs dark:border-indigo-500/30 dark:bg-indigo-950/30">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-bold text-indigo-900 dark:text-indigo-200">
                  Local Demo Admin Account
                </p>
                <p className="mt-0.5 text-indigo-700 dark:text-indigo-300">
                  admin@findit.campus.edu / Admin@123
                </p>
              </div>
              <button
                type="button"
                onClick={fillDemoAdmin}
                className="rounded-lg bg-[#4F46E5] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#4338CA]"
              >
                Fill Demo
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Looking for student sign in?{' '}
            <Link to="/login" className="font-semibold text-[#4F46E5] hover:underline">
              Student Login →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
