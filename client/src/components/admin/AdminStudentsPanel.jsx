import { useCallback, useEffect, useState } from 'react';
import { Search, ShieldAlert, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import Avatar from '../common/Avatar';
import ConfirmDialog from '../common/ConfirmDialog';
import { TableSkeleton } from '../common/Skeleton';
import { adminService } from '../../services/portalServices';
import { formatDate, getErrorMessage } from '../../utils/formatters';

/**
 * Administrative student roster allowing search, activity inspection, and
 * activation/suspension toggles.
 */
export default function AdminStudentsPanel() {
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [targetUser, setTargetUser] = useState(null);
  const [toggling, setToggling] = useState(false);

  const loadStudents = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getStudents({ q: q.trim() || undefined });
      setUsers(res.users || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    const timer = setTimeout(loadStudents, 150);
    return () => clearTimeout(timer);
  }, [loadStudents]);

  const handleToggle = async () => {
    if (!targetUser) return;
    try {
      setToggling(true);
      const res = await adminService.toggleUserStatus(targetUser._id);
      toast.success(res.message);
      setTargetUser(null);
      await loadStudents();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="surface-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Registered Campus Students ({users.length})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Search students and manage portal access permissions.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, roll ID, department..."
            className="input-field py-2 pl-9 text-xs"
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={6} />
      ) : (
        <>
          {/* Mobile Student Cards */}
          <div className="space-y-3 md:hidden">
            {users.map((student) => (
              <div key={student._id} className="surface-card flex items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar user={student} size="md" />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-sm text-slate-900 dark:text-white">
                      {student.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {student.studentId} • {student.reportsCount} reports
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTargetUser(student)}
                  className="btn-secondary shrink-0 px-3 py-1.5 text-xs"
                >
                  {student.isActive ? 'Suspend' : 'Activate'}
                </button>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="surface-card hidden overflow-x-auto p-4 md:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-400 dark:border-slate-800">
                  <th className="py-3 pr-4">Student</th>
                  <th className="py-3 pr-4">Student ID</th>
                  <th className="py-3 pr-4">Department</th>
                  <th className="py-3 pr-4">Activity</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((student) => (
                  <tr key={student._id}>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <Avatar user={student} size="sm" />
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {student.name}
                          </p>
                          <p className="text-xs text-slate-500">{student.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {student.studentId}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-300">
                      {student.department}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-300">
                      {student.reportsCount} reports • {student.claimsCount} claims
                      <div className="text-[11px] text-slate-400">
                        Joined {formatDate(student.createdAt)}
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          student.isActive
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                        }`}
                      >
                        {student.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setTargetUser(student)}
                        className="btn-secondary px-3 py-1.5 text-xs"
                      >
                        {student.isActive ? (
                          <>
                            <ShieldAlert className="h-3.5 w-3.5 text-rose-500" /> Suspend
                          </>
                        ) : (
                          <>
                            <UserCheck className="h-3.5 w-3.5 text-[#10B981]" /> Activate
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <ConfirmDialog
        isOpen={Boolean(targetUser)}
        onClose={() => setTargetUser(null)}
        onConfirm={handleToggle}
        loading={toggling}
        variant={targetUser?.isActive ? 'danger' : 'emerald'}
        title={targetUser?.isActive ? 'Suspend Student Account' : 'Reactivate Student Account'}
        message={
          targetUser?.isActive
            ? `Suspend ${targetUser?.name} (${targetUser?.studentId}) from submitting reports or claims?`
            : `Restore portal access for ${targetUser?.name}?`
        }
        confirmText={targetUser?.isActive ? 'Suspend Account' : 'Activate Account'}
      />
    </div>
  );
}
