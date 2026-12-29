/**
 * Custom editorial vector illustration for the 404 Not Found page.
 */
export default function NotFoundIllustration() {
  return (
    <svg
      viewBox="0 0 360 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="mx-auto h-52 w-auto"
      role="img"
      aria-label="Lost Compass Illustration"
    >
      <circle cx="180" cy="110" r="90" className="fill-indigo-50 dark:fill-indigo-950/40" />
      <circle
        cx="180"
        cy="110"
        r="68"
        className="fill-white stroke-slate-200 dark:fill-slate-900 dark:stroke-slate-700"
        strokeWidth="2"
      />
      <path
        d="M150 140L168 92L216 74L198 122L150 140Z"
        fill="#4F46E5"
        fillOpacity="0.14"
        stroke="#4F46E5"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="183" cy="107" r="7" fill="#10B981" />
      <rect x="64" y="158" width="76" height="32" rx="16" fill="#0F172A" />
      <text
        x="102"
        y="179"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="13"
        fontWeight="700"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        404 LOST
      </text>
      <rect x="228" y="34" width="84" height="30" rx="15" fill="#2563EB" />
      <text
        x="270"
        y="53"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="12"
        fontWeight="700"
        fontFamily="Inter, sans-serif"
      >
        NOT FOUND
      </text>
    </svg>
  );
}
