import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Flag,
  HardDrive,
  MessageSquareHeart,
  ShieldCheck,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import AnimatedCounter from '../../components/common/AnimatedCounter';
import { TableSkeleton } from '../../components/common/Skeleton';
import AdminAnalyticsPanel from '../../components/admin/AdminAnalyticsPanel';
import AdminClaimsPanel from '../../components/admin/AdminClaimsPanel';
import AdminFeedbackPanel from '../../components/admin/AdminFeedbackPanel';
import AdminFlagsPanel from '../../components/admin/AdminFlagsPanel';
import AdminLogsPanel from '../../components/admin/AdminLogsPanel';
import AdminReportsPanel from '../../components/admin/AdminReportsPanel';
import AdminStoragePanel from '../../components/admin/AdminStoragePanel';
import AdminStudentsPanel from '../../components/admin/AdminStudentsPanel';
import { adminService } from '../../services/portalServices';
import { getErrorMessage } from '../../utils/formatters';

/**
 * Page 6: Comprehensive Admin Dashboard uniting real-time analytics charts,
 * report moderation, private claim verification, student controls, and audit logs.
 */
export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('analytics');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = useCallback(async () => {
    try {
      const res = await adminService.getAnalytics();
      setAnalytics(res.analytics);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const kpis = analytics?.kpis || {};

  const tabs = [
    { id: 'analytics', label: 'Analytics & CSV', icon: BarChart3 },
    {
      id: 'reports',
      label: `Reports (${kpis.pendingItems || 0} pending)`,
      icon: FileText,
    },
    {
      id: 'claims',
      label: `Claims (${kpis.pendingClaims || 0} open)`,
      icon: ClipboardCheck,
    },
    { id: 'students', label: `Students (${kpis.totalStudents || 0})`, icon: Users },
    { id: 'flags', label: 'Flagged Listings', icon: Flag },
    { id: 'feedback', label: 'Feedback Inbox', icon: MessageSquareHeart },
    { id: 'storage', label: 'Storage Cleanup', icon: HardDrive },
    { id: 'logs', label: 'Activity Logs', icon: Activity },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      {/* Admin Header */}
      <div className="surface-card bg-[#0F172A] p-6 text-white sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" /> Administrator Control Center
            </span>
            <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
              FindIt Campus Operations &amp; Analytics
            </h1>
            <p className="mt-1 text-xs text-slate-300">
              Moderate student reports, verify private ownership evidence, and export recovery data.
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 px-5 py-3 text-right">
            <p className="text-[11px] uppercase tracking-wider text-slate-300">
              Campus Recovery Rate
            </p>
            <p className="font-display text-3xl font-extrabold text-[#10B981]">
              <AnimatedCounter value={kpis.recoveryPercentage || 0} suffix="%" />
            </p>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      {loading ? (
        <TableSkeleton rows={3} />
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            {
              label: 'Total Listings',
              value: kpis.totalItems || 0,
              sub: `${kpis.lostCount || 0} lost • ${kpis.foundCount || 0} found`,
              icon: FileText,
              color: 'text-[#4F46E5]',
            },
            {
              label: 'Pending Approvals',
              value: kpis.pendingItems || 0,
              sub: `${kpis.approvedItems || 0} currently live`,
              icon: ShieldCheck,
              color: 'text-amber-500',
            },
            {
              label: 'Ownership Claims',
              value: kpis.totalClaims || 0,
              sub: `${kpis.pendingClaims || 0} awaiting review`,
              icon: ClipboardCheck,
              color: 'text-[#2563EB]',
            },
            {
              label: 'Returned Cases',
              value: kpis.returnedItems || 0,
              sub: `${kpis.activeStudents || 0} active students`,
              icon: CheckCircle2,
              color: 'text-[#10B981]',
            },
          ].map((stat) => (
            <div key={stat.label} className="surface-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {stat.label}
                </span>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
                <AnimatedCounter value={stat.value} />
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{stat.sub}</p>
            </div>
          ))}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
              activeTab === tab.id
                ? 'bg-[#4F46E5] text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Active Admin Sub-Panel */}
      {activeTab === 'analytics' && <AdminAnalyticsPanel analytics={analytics} />}
      {activeTab === 'reports' && <AdminReportsPanel onRefreshAnalytics={loadAnalytics} />}
      {activeTab === 'claims' && <AdminClaimsPanel onRefreshAnalytics={loadAnalytics} />}
      {activeTab === 'students' && <AdminStudentsPanel />}
      {activeTab === 'flags' && <AdminFlagsPanel onRefreshAnalytics={loadAnalytics} />}
      {activeTab === 'feedback' && <AdminFeedbackPanel />}
      {activeTab === 'storage' && <AdminStoragePanel />}
      {activeTab === 'logs' && <AdminLogsPanel />}
    </div>
  );
}
