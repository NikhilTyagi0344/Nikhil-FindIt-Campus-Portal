/**
 * Content-shaped loading skeletons preventing layout shift during async API fetches.
 */
export function ItemCardSkeleton() {
  return (
    <div className="surface-card overflow-hidden p-4 animate-pulse">
      <div className="mb-4 h-44 w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
      <div className="mb-2 flex gap-2">
        <div className="h-5 w-16 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="h-5 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="mb-2 h-5 w-4/5 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="mb-4 h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
        <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-8 w-20 rounded-lg bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="surface-card divide-y divide-slate-100 p-4 dark:divide-slate-800 animate-pulse">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center justify-between py-3.5 gap-4">
          <div className="flex items-center gap-3 flex-1">
            <div className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-slate-800" />
            <div className="space-y-2 flex-1 max-w-xs">
              <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          </div>
          <div className="h-6 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="h-8 w-24 rounded-lg bg-slate-200 dark:bg-slate-800" />
        </div>
      ))}
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 h-9 w-56 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <ItemCardSkeleton />
        <ItemCardSkeleton />
        <ItemCardSkeleton />
      </div>
    </div>
  );
}
