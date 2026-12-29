import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../utils/formatters';

/**
 * Student Login page supporting email or Student ID sign-in with local demo helper.
 */
export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await login({ email, password, portal: 'student' });
      toast.success(`Welcome back, ${res.user.name}!`);
      navigate(res.user.role === 'admin' ? '/admin' : redirectTarget, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoStudent = () => {
    setEmail('aarav.sharma@campus.edu');
    setPassword('Student@123');
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-md items-center px-4 py-12 sm:px-6">
      <div className="surface-card w-full p-6 sm:p-8">
        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-300">
            <LogIn className="h-3.5 w-3.5" /> Student Portal
          </span>
          <h1 className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Student Sign In
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Access your reports, smart matches, saved items, and claim status.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Campus Email or Student ID
            </label>
            <input
              type="text"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="aarav.sharma@campus.edu or CS2024001"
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
                placeholder="Enter your password"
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

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            {submitting ? 'Signing In...' : 'Sign In to FindIt'}
          </button>
        </form>

        {/* Local Demo Evaluation Shortcut */}
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs dark:border-emerald-500/30 dark:bg-emerald-950/30">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="flex items-center gap-1 font-bold text-emerald-800 dark:text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" /> Local Demo Student
              </p>
              <p className="mt-0.5 text-emerald-700 dark:text-emerald-400">
                aarav.sharma@campus.edu / Student@123
              </p>
            </div>
            <button
              type="button"
              onClick={fillDemoStudent}
              className="rounded-lg bg-[#10B981] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-600"
            >
              Fill Demo
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center gap-2 text-center text-sm text-slate-500 dark:text-slate-400">
          <p>
            New student?{' '}
            <Link to="/register" className="font-semibold text-[#4F46E5] hover:underline">
              Create an account
            </Link>
          </p>
          <p className="text-xs">
            Staff or Moderator?{' '}
            <Link to="/admin/login" className="font-semibold text-[#2563EB] hover:underline">
              Go to Admin Login →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
