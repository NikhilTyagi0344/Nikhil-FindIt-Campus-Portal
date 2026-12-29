import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTheme } from '../../context/ThemeContext';
import { adminService } from '../../services/portalServices';
import { getErrorMessage } from '../../utils/formatters';

const CHART_COLORS = [
  '#4F46E5',
  '#2563EB',
  '#10B981',
  '#F59E0B',
  '#EC4899',
  '#8B5CF6',
  '#06B6D4',
  '#64748B',
];

/**
 * Interactive Recharts analytics tab powering Monthly Reports, Category Distribution,
 * Campus Hotspot charts, and direct CSV dataset exports.
 */
export default function AdminAnalyticsPanel({ analytics }) {
  const { isDark } = useTheme();
  const [trendMode, setTrendMode] = useState('bar');
  const axisColor = isDark ? '#94A3B8' : '#64748B';
  const gridColor = isDark ? '#1E293B' : '#E2E8F0';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
    borderColor: isDark ? '#334155' : '#E2E8F0',
    borderRadius: '12px',
    color: isDark ? '#F8FAFC' : '#0F172A',
    fontSize: '12px',
  };

  const handleExport = async (type) => {
    try {
      await adminService.downloadCsv(type);
      toast.success(`Downloaded ${type} CSV report.`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      {/* CSV Export Bar */}
      <div className="surface-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Export Live Database Reports (CSV)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Download sanitized snapshots directly from MongoDB for administrative auditing.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleExport('items')}
            className="btn-secondary px-3 py-2 text-xs"
          >
            <Download className="h-3.5 w-3.5 text-[#4F46E5]" /> Items CSV
          </button>
          <button
            type="button"
            onClick={() => handleExport('claims')}
            className="btn-secondary px-3 py-2 text-xs"
          >
            <Download className="h-3.5 w-3.5 text-[#10B981]" /> Claims CSV
          </button>
          <button
            type="button"
            onClick={() => handleExport('logs')}
            className="btn-secondary px-3 py-2 text-xs"
          >
            <Download className="h-3.5 w-3.5 text-[#2563EB]" /> Audit Logs CSV
          </button>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Monthly Reports Bar / Area Chart */}
        <div className="surface-card p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Monthly Lost, Found &amp; Returned Trends
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Aggregated across recent reporting months in MongoDB.
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 p-0.5 text-xs dark:border-slate-700">
              <button
                type="button"
                onClick={() => setTrendMode('bar')}
                className={`rounded-lg px-2.5 py-1 font-semibold ${
                  trendMode === 'bar'
                    ? 'bg-[#4F46E5] text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                }`}
              >
                Bars
              </button>
              <button
                type="button"
                onClick={() => setTrendMode('area')}
                className={`rounded-lg px-2.5 py-1 font-semibold ${
                  trendMode === 'area'
                    ? 'bg-[#4F46E5] text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                }`}
              >
                Area
              </button>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {trendMode === 'area' ? (
                <AreaChart data={analytics?.monthlyReports || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="month" stroke={axisColor} fontSize={12} />
                  <YAxis stroke={axisColor} fontSize={12} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Area type="monotone" dataKey="lost" name="Lost" stroke="#F43F5E" fill="#F43F5E" fillOpacity={0.18} />
                  <Area type="monotone" dataKey="found" name="Found" stroke="#4F46E5" fill="#4F46E5" fillOpacity={0.2} />
                  <Area type="monotone" dataKey="returned" name="Returned" stroke="#10B981" fill="#10B981" fillOpacity={0.25} />
                </AreaChart>
              ) : (
                <BarChart data={analytics?.monthlyReports || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="month" stroke={axisColor} fontSize={12} />
                  <YAxis stroke={axisColor} fontSize={12} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="lost" name="Lost" fill="#F43F5E" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="found" name="Found" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="returned" name="Returned" fill="#10B981" radius={[6, 6, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Distribution PieChart */}
        <div className="surface-card p-5 lg:col-span-5">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Category Distribution
          </h3>
          <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
            Proportion of campus reports by item classification.
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics?.categoryDistribution || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={52}
                  outerRadius={84}
                  paddingAngle={3}
                >
                  {(analytics?.categoryDistribution || []).map((entry, idx) => (
                    <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Campus Hotspot Locations */}
        <div className="surface-card p-5 lg:col-span-12">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Top Campus Hotspot Zones
          </h3>
          <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
            Buildings and zones with highest reported lost and found volume.
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.locationHotspots || []} layout="vertical" margin={{ left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis type="number" stroke={axisColor} fontSize={12} allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="location"
                  stroke={axisColor}
                  fontSize={11}
                  width={150}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="reports" name="Reports" fill="#2563EB" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
