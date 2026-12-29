import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import Pagination from '../common/Pagination';
import { TableSkeleton } from '../common/Skeleton';
import { adminService } from '../../services/portalServices';
import { formatDateTime, getErrorMessage } from '../../utils/formatters';

/**
 * Filterable immutable audit trail panel powered by the ActivityLogs collection.
 */
export default function AdminLogsPanel() {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [q, setQ] = useState('');
  const [entityType, setEntityType] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadLogs = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getLogs({
        q: q.trim() || undefined,
        entityType,
        page,
        limit: 20,
      });
      setLogs(res.logs || []);
      setPagination(res.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [q, entityType, page]);

  useEffect(() => {
    const timer = setTimeout(loadLogs, 150);
    return () => clearTimeout(timer);
  }, [loadLogs]);

  return (
    <div className="space-y-4">
      <div className="surface-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {['all', 'User', 'Item', 'Claim', 'System'].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => {
                setEntityType(type);
                setPage(1);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                entityType === type
                  ? 'bg-[#4F46E5] text-white'
                  : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {type === 'all' ? 'All Entities' : type}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search audit events..."
            className="input-field py-2 pl-9 text-xs"
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={6} />
      ) : (
        <>
          <div className="space-y-2.5 md:hidden">
            {logs.map((entry) => (
              <div key={entry._id} className="surface-card space-y-1.5 p-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#4F46E5] dark:bg-slate-800 dark:text-indigo-300">
                    {entry.action}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {formatDateTime(entry.createdAt)}
                  </span>
                </div>
                <p className="text-slate-700 dark:text-slate-200">{entry.details}</p>
                <p className="text-[11px] text-slate-500">
                  {entry.actorName} ({entry.actorRole}) • {entry.entityType}
                </p>
              </div>
            ))}
          </div>

          <div className="surface-card hidden overflow-x-auto p-4 md:block">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 uppercase text-slate-400 dark:border-slate-800">
                  <th className="py-3 pr-4">Timestamp</th>
                  <th className="py-3 pr-4">Actor</th>
                  <th className="py-3 pr-4">Action</th>
                  <th className="py-3 pr-4">Entity</th>
                  <th className="py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {logs.map((entry) => (
                  <tr key={entry._id}>
                    <td className="whitespace-nowrap py-3 pr-4 text-slate-500">
                      {formatDateTime(entry.createdAt)}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-slate-800 dark:text-slate-200">
                      {entry.actorName}{' '}
                      <span className="text-[11px] font-normal text-slate-400">
                        ({entry.actorRole})
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#4F46E5] dark:bg-slate-800 dark:text-indigo-300">
                        {entry.action}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-500">{entry.entityType}</td>
                    <td className="py-3 text-slate-700 dark:text-slate-300">{entry.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
