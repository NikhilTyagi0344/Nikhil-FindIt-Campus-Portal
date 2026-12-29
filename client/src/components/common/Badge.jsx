import { STATUS_BADGE_MAP } from '../../utils/constants';

/**
 * Renders standardized status, report-type, and approval pills using the
 * shared FindIt palette tokens.
 */
export default function Badge({ variant = 'active', label, className = '' }) {
  const preset = STATUS_BADGE_MAP[variant] || {
    label: label || variant,
    className:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight ${preset.className} ${className}`}
    >
      {label || preset.label}
    </span>
  );
}
