/**
 * Original SVG hero illustration depicting FindIt's Smart Matching workflow:
 * connecting a Lost student report with a Found campus item via weighted matching.
 */
export default function HeroIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-[540px]">
      <svg
        viewBox="0 0 560 440"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full drop-shadow-sm"
        role="img"
        aria-label="FindIt Smart Matching Campus Recovery Illustration"
      >
        {/* Subtle studio canvas backdrop */}
        <rect
          x="16"
          y="16"
          width="528"
          height="408"
          rx="28"
          className="fill-white stroke-slate-200 dark:fill-slate-900 dark:stroke-slate-800"
          strokeWidth="1.5"
        />

        {/* Subtle campus blueprint grid lines */}
        <path
          d="M60 88H500M60 156H500M60 224H500M60 292H500M60 360H500"
          className="stroke-slate-100 dark:stroke-slate-800/80"
          strokeWidth="1"
        />
        <path
          d="M120 44V396M220 44V396M320 44V396M420 44V396"
          className="stroke-slate-100 dark:stroke-slate-800/80"
          strokeWidth="1"
        />

        {/* Campus location path curve */}
        <path
          d="M135 168C190 95 365 95 420 232"
          stroke="#4F46E5"
          strokeWidth="3"
          strokeDasharray="7 7"
          strokeLinecap="round"
        />

        {/* Central Smart Match Score Pill */}
        <rect x="210" y="92" width="140" height="42" rx="21" fill="#10B981" />
        <circle cx="234" cy="113" r="10" fill="#FFFFFF" fillOpacity="0.22" />
        <path
          d="M229.5 113L232.8 116.3L239 110"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x="292"
          y="118"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="13.5"
          fontWeight="700"
          fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
        >
          91% Match
        </text>

        {/* Left Card: Lost Item Report */}
        <g>
          <rect
            x="44"
            y="148"
            width="206"
            height="196"
            rx="18"
            className="fill-white stroke-slate-200 dark:fill-slate-800 dark:stroke-slate-700"
            strokeWidth="1.5"
          />
          <rect x="62" y="166" width="66" height="24" rx="12" fill="#FEE2E2" />
          <text
            x="95"
            y="182"
            textAnchor="middle"
            fill="#B91C1C"
            fontSize="11"
            fontWeight="700"
            fontFamily="Inter, sans-serif"
          >
            LOST
          </text>
          <rect
            x="62"
            y="202"
            width="170"
            height="72"
            rx="12"
            className="fill-indigo-50 dark:fill-indigo-950/60"
          />
          {/* Earbuds / Tech Vector */}
          <rect
            x="116"
            y="216"
            width="62"
            height="44"
            rx="14"
            fill="#FFFFFF"
            stroke="#4F46E5"
            strokeWidth="3"
          />
          <line x1="117" y1="234" x2="177" y2="234" stroke="#4F46E5" strokeWidth="2.5" />
          <circle cx="147" cy="245" r="3.5" fill="#10B981" />

          <text
            x="62"
            y="296"
            className="fill-slate-900 dark:fill-white"
            fontSize="13"
            fontWeight="700"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            AirPods Pro (2nd Gen)
          </text>
          <text
            x="62"
            y="316"
            className="fill-slate-500 dark:fill-slate-400"
            fontSize="11"
            fontFamily="Inter, sans-serif"
          >
            Central Library • White
          </text>
        </g>

        {/* Right Card: Found Item Report */}
        <g>
          <rect
            x="310"
            y="178"
            width="206"
            height="196"
            rx="18"
            className="fill-white stroke-indigo-200 dark:fill-slate-800 dark:stroke-indigo-500/40"
            strokeWidth="1.5"
          />
          <rect x="328" y="196" width="76" height="24" rx="12" fill="#D1FAE5" />
          <text
            x="366"
            y="212"
            textAnchor="middle"
            fill="#047857"
            fontSize="11"
            fontWeight="700"
            fontFamily="Inter, sans-serif"
          >
            FOUND
          </text>
          <rect
            x="328"
            y="232"
            width="170"
            height="72"
            rx="12"
            className="fill-blue-50 dark:fill-blue-950/50"
          />
          <rect
            x="382"
            y="246"
            width="62"
            height="44"
            rx="14"
            fill="#FFFFFF"
            stroke="#2563EB"
            strokeWidth="3"
          />
          <line x1="383" y1="264" x2="443" y2="264" stroke="#2563EB" strokeWidth="2.5" />
          <circle cx="413" cy="275" r="3.5" fill="#10B981" />

          <text
            x="328"
            y="326"
            className="fill-slate-900 dark:fill-white"
            fontSize="13"
            fontWeight="700"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            White Apple Case Found
          </text>
          <text
            x="328"
            y="346"
            className="fill-slate-500 dark:fill-slate-400"
            fontSize="11"
            fontFamily="Inter, sans-serif"
          >
            Central Library • Verified
          </text>
        </g>

        {/* Bottom Floating Security Verification Pill */}
        <rect
          x="52"
          y="362"
          width="224"
          height="38"
          rx="12"
          fill="#0F172A"
        />
        <circle cx="74" cy="381" r="7" fill="#10B981" />
        <text
          x="90"
          y="385"
          fill="#FFFFFF"
          fontSize="11.5"
          fontWeight="600"
          fontFamily="Inter, sans-serif"
        >
          Private Proof Verified at Desk
        </text>
      </svg>
    </div>
  );
}
