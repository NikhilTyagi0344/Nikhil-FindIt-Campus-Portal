import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, HelpCircle, Search } from 'lucide-react';

const FAQ_ITEMS = [
  {
    q: 'How do I report a lost or found item on FindIt?',
    a: 'Sign in with your student account, click "Report Lost" or "Report Found" in the top bar, fill out item details (name, category, colour, brand, campus location, and description), and optionally drag-and-drop up to 4 photos.',
  },
  {
    q: 'Why does my new student report show "Pending Review"?',
    a: 'To prevent spam and inappropriate listings, student reports pass through a quick administrator approval queue before appearing publicly. You can still view your report in My Reports and inspect immediate Smart Matches right away.',
  },
  {
    q: 'How does FindIt Smart Matching work without external AI?',
    a: 'FindIt evaluates opposite-type reports locally using a transparent 100-point weighted formula: Item Name (30%), Category (25%), Colour (15%), Campus Location Proximity (15%), Brand (10%), and Description Keywords (5%).',
  },
  {
    q: 'Who can see my private ownership proof when I claim an item?',
    a: 'Ownership evidence (serial numbers, secret markings, lockscreen descriptions, and uploaded receipts) is strictly private. Only you and authorized Campus Administrators can view your proof — never public visitors or unrelated students.',
  },
  {
    q: 'Where do I collect my verified item once my claim is approved?',
    a: 'Each item card displays its designated Campus Handover Desk (for example, Campus Security Desk at Main Gate or Central Library Circulation Desk). Bring your student ID card once your claim status turns Approved.',
  },
  {
    q: 'Can I edit or delete a report if I find my item later?',
    a: 'Yes! Open My Reports or the Item Details page to edit details, upload new photos, mark the case as "Returned", or permanently delete your listing.',
  },
  {
    q: 'What image formats and file sizes are supported?',
    a: 'FindIt supports JPG, JPEG, PNG, and WEBP photos up to 5 MB per file (up to 4 photos per item listing and 1 proof photo per claim), persisted locally on the server.',
  },
];

/**
 * Page 20: Interactive searchable FAQ accordion answering common campus workflows.
 */
export default function FaqPage() {
  const [query, setQuery] = useState('');
  const [openIndex, setOpenIndex] = useState(0);

  const filtered = FAQ_ITEMS.filter(
    (entry) =>
      entry.q.toLowerCase().includes(query.toLowerCase()) ||
      entry.a.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-300">
          <HelpCircle className="h-3.5 w-3.5" /> Help Center
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-[#0F172A] sm:text-4xl dark:text-white">
          Frequently Asked Questions
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Everything you need to know about reporting, smart matching, and secure handovers.
        </p>

        <div className="relative mx-auto mt-6 max-w-lg">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter FAQ topics (e.g. claim, privacy, photos, matching)..."
            className="input-field pl-10"
          />
        </div>
      </div>

      <div className="mt-8 space-y-3">
        {filtered.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q} className="surface-card overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <span className="font-display text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                  {item.q}
                </span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${
                    isOpen ? 'rotate-180 text-[#4F46E5]' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="surface-card mt-10 flex flex-col items-center justify-between gap-4 p-6 sm:flex-row">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Ready to post or look for an item?
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Visit the campus directory or file a new lost/found report in seconds.
          </p>
        </div>
        <div className="flex gap-2.5">
          <Link to="/browse" className="btn-secondary text-xs">
            Browse Directory
          </Link>
          <Link to="/report/lost" className="btn-primary text-xs">
            Report Lost Item
          </Link>
        </div>
      </div>
    </div>
  );
}
