import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Users,
  Activity,
  UserCheck,
  Clock,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  ArrowUpRight,
  Plus,
} from 'lucide-react'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'
import { supabase } from '../lib/supabase'
import { formatDateTime, formatStatusLabel } from '../lib/formatters'
import StatusBadge from '../components/StatusBadge'
import AddClientModal from '../components/AddClientModal'

const STATUS_COLORS = {
  pending: '#94a3b8',
  in_progress: '#f59e0b',
  complete: '#0d9488',
}

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [addClientOpen, setAddClientOpen] = useState(false)
  const [stats, setStats] = useState({
    totalClients: 0,
    activeClients: 0,
    totalAdvisers: 0,
    pendingSubmissions: 0,
    completedChecklists: 0,
    avgCompletion: 0,
    totalSubmissions: 0,
  })
  const [statusChart, setStatusChart] = useState([])
  const [sectionChart, setSectionChart] = useState([])
  const [recentLogs, setRecentLogs] = useState([])

  const loadDashboard = async () => {
    setLoading(true)
    setError(null)
    try {
      const [clientsRes, profilesRes, sectionsRes, submissionsRes, logsRes] = await Promise.all([
        supabase.from('client_profiles').select('id, status, completion'),
        supabase.from('profiles').select('id, role'),
        supabase
          .from('financial_checklist_sections')
          .select('id, section_number, title, is_published')
          .order('section_number', { ascending: true }),
        supabase.from('submission_records').select('id, section_id, submitted_at'),
        supabase
          .from('activity_logs')
          .select('id, action, client_id, actor_id, created_at')
          .order('created_at', { ascending: false })
          .limit(6),
      ])

      const firstError =
        clientsRes.error ||
        profilesRes.error ||
        sectionsRes.error ||
        submissionsRes.error ||
        logsRes.error
      if (firstError) throw firstError

      const clients = clientsRes.data ?? []
      const profiles = profilesRes.data ?? []
      const sections = sectionsRes.data ?? []
      const submissions = submissionsRes.data ?? []

      const avgCompletion =
        clients.length > 0
          ? Math.round(clients.reduce((sum, c) => sum + Number(c.completion || 0), 0) / clients.length)
          : 0

      setStats({
        totalClients: clients.length,
        activeClients: clients.filter((c) => c.status === 'in_progress').length,
        totalAdvisers: profiles.filter((p) => p.role === 'adviser').length,
        pendingSubmissions: clients.filter((c) => c.status === 'pending').length,
        completedChecklists: clients.filter((c) => c.status === 'complete').length,
        avgCompletion,
        totalSubmissions: submissions.length,
      })

      const countsByStatus = { pending: 0, in_progress: 0, complete: 0 }
      clients.forEach((c) => {
        const key = c.status || 'pending'
        countsByStatus[key] = (countsByStatus[key] || 0) + 1
      })
      setStatusChart(
        Object.entries(countsByStatus).map(([status, value]) => ({
          name: formatStatusLabel(status),
          status,
          value,
        }))
      )

      const submissionCounts = {}
      submissions.forEach((sub) => {
        submissionCounts[sub.section_id] = (submissionCounts[sub.section_id] || 0) + 1
      })
      setSectionChart(
        sections.map((s) => ({
          name: `S${s.section_number}`,
          title: s.title,
          submissions: submissionCounts[s.id] || 0,
        }))
      )

      setRecentLogs(logsRes.data ?? [])
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const kpis = [
    {
      label: 'Total Clients',
      value: stats.totalClients,
      sub: `${stats.avgCompletion}% avg completion`,
      icon: Users,
      accent: 'text-teal-700 bg-teal-50',
      to: '/clients',
    },
    {
      label: 'Active Clients',
      value: stats.activeClients,
      sub: 'Currently in progress',
      icon: Activity,
      accent: 'text-amber-700 bg-amber-50',
      to: '/clients',
    },
    {
      label: 'Total Advisers',
      value: stats.totalAdvisers,
      sub: 'Assigned advisory staff',
      icon: UserCheck,
      accent: 'text-sky-700 bg-sky-50',
      to: '/advisers',
    },
    {
      label: 'Pending Submissions',
      value: stats.pendingSubmissions,
      sub: 'Awaiting client action',
      icon: Clock,
      accent: 'text-slate-700 bg-slate-100',
      to: '/submissions',
    },
    {
      label: 'Completed Checklists',
      value: stats.completedChecklists,
      sub: `${stats.totalSubmissions} total records`,
      icon: CheckCircle2,
      accent: 'text-emerald-700 bg-emerald-50',
      to: '/submissions',
    },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-slate-900">
            Executive Dashboard
          </h1>
          <p className="text-xs text-slate-500">
            Live financial planning analytics from the shared Fintelyx Supabase database.
          </p>
        </div>
        <div className="flex flex-col items-stretch sm:items-end gap-1.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setAddClientOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#0b3b3c] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0f4f50] transition"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Client
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Compact KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {kpis.map(({ label, value, sub, icon: Icon, accent, to }) => (
          <Link
            key={label}
            to={to}
            className="rounded-md border border-slate-200 bg-white p-3.5 hover:border-teal-500/60 transition flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide truncate">
                {label}
              </p>
              <span className={`rounded p-1.5 ${accent}`}>
                <Icon className="h-3.5 w-3.5" />
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums leading-none">
              {loading ? '—' : value}
            </p>
            <p className="mt-1.5 text-[11px] text-slate-500 truncate">{sub}</p>
          </Link>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="rounded-md border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Client Status Distribution</h2>
              <p className="text-[11px] text-slate-500">Onboarding stage breakdown</p>
            </div>
          </div>
          <div className="h-56">
            {stats.totalClients === 0 && !loading ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No client records yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusChart}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={76}
                    paddingAngle={2}
                  >
                    {statusChart.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_COLORS[entry.status] || '#64748b'}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="flex justify-center gap-3 mt-1 flex-wrap border-t border-slate-100 pt-2.5">
            {statusChart.map((item) => (
              <div key={item.status} className="flex items-center gap-1.5 text-[11px] text-slate-600">
                <span
                  className="h-2 w-2 rounded-xs"
                  style={{ backgroundColor: STATUS_COLORS[item.status] || '#64748b' }}
                />
                <span>
                  {item.name}: <strong className="text-slate-900">{item.value}</strong>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 rounded-md border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Checklist Submission Activity
              </h2>
              <p className="text-[11px] text-slate-500">
                Submitted records per financial checklist section
              </p>
            </div>
            <Link
              to="/submissions"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 hover:text-teal-800"
            >
              Details <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="h-64">
            {sectionChart.length === 0 && !loading ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No checklist sections found.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sectionChart} margin={{ top: 6, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    formatter={(value) => [value, 'Submissions']}
                    labelFormatter={(label, payload) =>
                      payload?.[0]?.payload?.title
                        ? `${label}: ${payload[0].payload.title}`
                        : label
                    }
                  />
                  <Bar dataKey="submissions" fill="#0d9488" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="rounded-md border border-slate-200 bg-white overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">Recent Client Activity</h2>
          <Link
            to="/activity"
            className="text-[11px] font-medium text-teal-700 hover:underline"
          >
            View all logs
          </Link>
        </div>
        {recentLogs.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">No activity logs recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-xs">
              <thead className="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-2">Action</th>
                  <th className="px-4 py-2">Client ID</th>
                  <th className="px-4 py-2 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5">
                      <StatusBadge status={log.action} />
                    </td>
                    <td className="px-4 py-2.5 font-mono text-slate-500">
                      {log.client_id ? log.client_id.slice(0, 8) : '—'}
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-400">
                      {formatDateTime(log.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AddClientModal
        open={addClientOpen}
        onClose={() => setAddClientOpen(false)}
        onSaved={loadDashboard}
      />
    </div>
  )
}
