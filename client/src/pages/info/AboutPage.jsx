import { Link } from 'react-router-dom';
import { Award, Cpu, Database, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { SMART_MATCH_WEIGHT_LIST } from '../../utils/constants';

/**
 * Page 19: About Page detailing FindIt's campus recovery mission, privacy model,
 * deterministic Smart Matching weights, and technical architecture.
 */
export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
      <div className="surface-card p-8 sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-300">
          <Sparkles className="h-3.5 w-3.5 text-[#10B981]" /> About FindIt
        </span>
        <h1 className="mt-4 font-display text-3xl font-extrabold text-[#0F172A] sm:text-4xl dark:text-white">
          Lost Something? Let&apos;s Find It Together.
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
          FindIt is a full-stack campus Lost &amp; Found portal engineered to replace fragmented
          noticeboards and chat groups with structured reporting, private ownership verification,
          and deterministic local Smart Matching.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              icon: Lock,
              title: 'Privacy-First Verification',
              desc: 'Claimants submit private identifying details and optional proof images seen strictly by campus administrators.',
            },
            {
              icon: Cpu,
              title: 'Zero External AI APIs',
              desc: 'Smart Matching runs instantaneously inside Node.js using weighted text, category, colour, brand, and campus-zone clustering.',
            },
            {
              icon: Database,
              title: 'Local Persistence & Auditability',
              desc: 'All users, items, claims, bookmarks, notifications, and audit logs persist in local MongoDB.',
            },
          ].map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <pillar.icon className="h-5 w-5 text-[#4F46E5]" />
              <h2 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
                {pillar.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {pillar.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Smart Matching Breakdown */}
      <div className="surface-card p-8">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Weighted Smart Matching Engine (100 Points)
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Every opposite-type listing pair is evaluated across six weighted dimensions to highlight
          high-probability campus matches automatically.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SMART_MATCH_WEIGHT_LIST.map((factor) => (
            <div
              key={factor.key}
              className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  {factor.label}
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-[#10B981] dark:bg-emerald-500/15">
                  {factor.weight}% Weight
                </span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-[#4F46E5]"
                  style={{ width: `${Math.min(100, factor.weight * 3)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Project Attribution */}
      <div className="surface-card flex flex-col justify-between gap-4 p-8 sm:flex-row sm:items-center">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-[#4F46E5] dark:bg-indigo-500/15">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Holistic MERN Stack Project — Built by Nikhil Tyagi
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Engineered using React 18, Vite, Tailwind CSS, Framer Motion, Recharts, Node.js,
              Express.js, MongoDB, Mongoose, JWT, bcrypt, and Multer local persistent storage.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-3">
          <Link to="/browse" className="btn-primary text-xs">
            <ShieldCheck className="h-4 w-4" /> Explore Portal
          </Link>
          <Link to="/faq" className="btn-secondary text-xs">
            Read FAQ
          </Link>
        </div>
      </div>
    </div>
  );
}
