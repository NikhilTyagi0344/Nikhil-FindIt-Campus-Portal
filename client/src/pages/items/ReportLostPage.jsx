import ItemForm from '../../components/items/ItemForm';

/**
 * Page 10: Report Lost Item page with photo drag-and-drop and instant Smart Matching.
 */
export default function ReportLostPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <span className="inline-block rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
          Lost Report
        </span>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-[#0F172A] dark:text-white">
          Report a Lost Item
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Log what went missing and immediately discover matching found items on campus.
        </p>
      </div>

      <ItemForm reportType="lost" mode="create" />
    </div>
  );
}
