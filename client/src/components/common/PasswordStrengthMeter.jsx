import { Check, Circle } from 'lucide-react';

/**
 * Interactive password strength indicator calculating score across length,
 * uppercase, digit, and special character criteria.
 */
export default function PasswordStrengthMeter({ password = '' }) {
  if (!password) return null;

  const checks = [
    { label: 'At least 6 characters', met: password.length >= 6 },
    { label: 'Uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'Contains a number', met: /[0-9]/.test(password) },
    { label: 'Special symbol (@, #, !...)', met: /[^A-Za-z0-9]/.test(password) },
  ];

  const score = checks.filter((c) => c.met).length;
  const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const barColors = [
    'bg-rose-500',
    'bg-rose-500',
    'bg-amber-400',
    'bg-[#2563EB]',
    'bg-[#10B981]',
  ];

  return (
    <div className="mt-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-800/40">
      <div className="mb-1.5 flex items-center justify-between text-[11px]">
        <span className="font-medium text-slate-500 dark:text-slate-400">Password Strength</span>
        <span
          className={`font-bold ${
            score >= 4
              ? 'text-[#10B981]'
              : score >= 3
                ? 'text-[#2563EB]'
                : score >= 2
                  ? 'text-amber-600'
                  : 'text-rose-600'
          }`}
        >
          {labels[score]}
        </span>
      </div>

      <div className="flex gap-1.5">
        {[1, 2, 3, 4].map((level) => (
          <span
            key={level}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              score >= level ? barColors[score] : 'bg-slate-200 dark:bg-slate-700'
            }`}
          />
        ))}
      </div>

      <div className="mt-2 grid grid-cols-2 gap-1">
        {checks.map((item) => (
          <div
            key={item.label}
            className={`flex items-center gap-1 text-[10px] ${
              item.met
                ? 'font-medium text-emerald-700 dark:text-emerald-300'
                : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            {item.met ? <Check className="h-3 w-3 shrink-0" /> : <Circle className="h-2.5 w-2.5 shrink-0" />}
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
