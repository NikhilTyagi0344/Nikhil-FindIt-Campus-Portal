/**
 * Original SVG illustration shown when filters, bookmarks, or notifications are empty.
 */
export default function EmptyStateIllustration() {
  return (
    <svg
      viewBox="0 0 220 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="mx-auto h-36 w-auto"
      aria-hidden="true"
    >
      <rect
        x="24"
        y="24"
        width="172"
        height="102"
        rx="18"
        className="fill-slate-50 stroke-slate-200 dark:fill-slate-800/70 dark:stroke-slate-700"
        strokeWidth="1.5"
      />
      <rect
        x="42"
        y="44"
        width="84"
        height="12"
        rx="6"
        className="fill-slate-200 dark:fill-slate-700"
      />
      <rect
        x="42"
        y="66"
        width="60"
        height="10"
        rx="5"
        className="fill-slate-200/80 dark:fill-slate-700/70"
      />
      <circle cx="150" cy="76" r="24" className="fill-indigo-50 stroke-[#4F46E5] dark:fill-indigo-950/60" strokeWidth="3" />
      <path d="M167 93L182 108" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" />
      <circle cx="150" cy="76" r="6" fill="#10B981" />
    </svg>
  );
}
