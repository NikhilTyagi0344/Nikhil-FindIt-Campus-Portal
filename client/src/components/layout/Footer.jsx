import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, MapPin } from 'lucide-react';
import Logo from '../common/Logo';

/**
 * Clean, responsive footer summarizing campus recovery channels, quick portal links,
 * and academic attribution.
 */
export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo size="md" showTagline />
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Lost Something? Let&apos;s Find It Together. FindIt connects students, campus
              helpdesks, and security staff with privacy-first claim verification and
              weighted Smart Matching.
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800">
                <Sparkles className="h-3.5 w-3.5 text-[#10B981]" />
                Local Smart Matching
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800">
                <ShieldCheck className="h-3.5 w-3.5 text-[#4F46E5]" />
                Private Ownership Proof
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800">
                <MapPin className="h-3.5 w-3.5 text-[#2563EB]" />
                12 Campus Zones
              </span>
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Portal Directory
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/browse" className="hover:text-[#4F46E5]">
                  Browse All Items
                </Link>
              </li>
              <li>
                <Link to="/lost-items" className="hover:text-[#4F46E5]">
                  Lost Items Feed
                </Link>
              </li>
              <li>
                <Link to="/found-items" className="hover:text-[#4F46E5]">
                  Found Items Feed
                </Link>
              </li>
              <li>
                <Link to="/report/lost" className="hover:text-[#4F46E5]">
                  Report Lost Item
                </Link>
              </li>
              <li>
                <Link to="/report/found" className="hover:text-[#4F46E5]">
                  Report Found Item
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Campus Support
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/about" className="hover:text-[#4F46E5]">
                  About &amp; Smart Matching
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-[#4F46E5]">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/feedback" className="hover:text-[#4F46E5]">
                  Feedback &amp; Recovery Stories
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#4F46E5]">
                  Student Portal Login
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-[#4F46E5]">
                  Administrator Sign In
                </Link>
              </li>
              <li className="pt-1 text-xs text-slate-500 dark:text-slate-500">
                Helpdesk: Campus Security Desk (Main Gate)
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
          <p>
            © {new Date().getFullYear()} FindIt Campus Lost &amp; Found Portal • Built by{' '}
            <span className="font-semibold text-slate-700 dark:text-slate-200">Nikhil Tyagi</span>
          </p>
          <p>Local MERN Stack Assessment Edition • Privacy-First Architecture</p>
        </div>
      </div>
    </footer>
  );
}
