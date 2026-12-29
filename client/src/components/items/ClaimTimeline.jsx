import { CheckCircle2, Clock, Undo2, XCircle } from 'lucide-react';
import { formatDateTime } from '../../utils/formatters';

/**
 * Chronological verification timeline visualizing each stage of an ownership
 * claim from submission through admin verification.
 */
export default function ClaimTimeline({ claim }) {
  const entries =
    claim?.timeline && claim.timeline.length > 0
      ? claim.timeline
      : [
          {
            status: 'pending',
            label: 'Claim Submitted',
            note: 'Private ownership evidence queued for Campus Admin review.',
            actorName: 'Claimant',
            timestamp: claim?.createdAt,
          },
          ...(claim?.status !== 'pending'
            ? [
                {
                  status: claim.status,
                  label:
                    claim.status === 'approved'
                      ? 'Verified & Approved'
                      : claim.status === 'rejected'
                        ? 'Verification Declined'
                        : 'Claim Withdrawn',
                  note: claim.adminNotes || 'Status updated.',
                  actorName: 'Campus Admin',
                  timestamp: claim.reviewedAt || claim.updatedAt,
                },
              ]
            : []),
        ];

  const iconForStatus = (status) => {
    if (status === 'approved') return <CheckCircle2 className="h-4 w-4 text-[#10B981]" />;
    if (status === 'rejected') return <XCircle className="h-4 w-4 text-rose-500" />;
    if (status === 'withdrawn') return <Undo2 className="h-4 w-4 text-slate-400" />;
    return <Clock className="h-4 w-4 text-amber-500" />;
  };

  return (
    <div className="mt-4 rounded-xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        Verification Timeline
      </p>
      <ol className="relative space-y-4 border-l border-slate-200 pl-5 dark:border-slate-700">
        {entries.map((step, index) => (
          <li key={`${step.label}-${index}`} className="relative">
            <span className="absolute -left-[29px] flex h-5 w-5 items-center justify-center rounded-full bg-white ring-4 ring-white dark:bg-slate-900 dark:ring-slate-900">
              {iconForStatus(step.status)}
            </span>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-slate-900 dark:text-white">{step.label}</p>
              <span className="text-[11px] text-slate-400">
                {formatDateTime(step.timestamp)}
              </span>
            </div>
            {step.note && (
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{step.note}</p>
            )}
            <p className="mt-0.5 text-[11px] text-slate-400">Actor: {step.actorName}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
