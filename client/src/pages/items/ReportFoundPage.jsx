import ItemForm from '../../components/items/ItemForm';

/**
 * Page 11: Report Found Item page with handover desk tracking and verification prompt.
 */
export default function ReportFoundPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
          Found Report
        </span>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-[#0F172A] dark:text-white">
          Report a Found Item
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Log an item you discovered on campus and set an optional verification prompt for the owner.
        </p>
      </div>

      <ItemForm reportType="found" mode="create" />
    </div>
  );
}
