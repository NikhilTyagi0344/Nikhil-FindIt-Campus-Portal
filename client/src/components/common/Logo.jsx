/**
 * Bespoke FindIt brand logo combining a campus location pin, magnifying lens,
 * and emerald recovery badge.
 */
export default function Logo({ size = 'md', showTagline = false }) {
  const sizes = {
    sm: { box: 'h-8 w-8', text: 'text-lg' },
    md: { box: 'h-9 w-9', text: 'text-xl' },
    lg: { box: 'h-11 w-11', text: 'text-2xl' },
  };
  const current = sizes[size] || sizes.md;

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        className={current.box}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="16" fill="#4F46E5" />
        <path
          d="M32 13C23.163 13 16 20.163 16 29C16 40.2 32 52 32 52C32 52 48 40.2 48 29C48 20.163 40.837 13 32 13Z"
          fill="#FFFFFF"
        />
        <circle cx="30.5" cy="27.5" r="7.5" stroke="#4F46E5" strokeWidth="3.2" />
        <path
          d="M36 33L40.5 37.5"
          stroke="#2563EB"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <circle cx="46" cy="18" r="5.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
      </svg>
      <div className="leading-none">
        <span
          className={`font-display font-extrabold tracking-tight text-[#0F172A] dark:text-white ${current.text}`}
        >
          Find<span className="text-[#4F46E5] dark:text-indigo-400">It</span>
        </span>
        {showTagline && (
          <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Campus Recovery Portal
          </p>
        )}
      </div>
    </div>
  );
}
