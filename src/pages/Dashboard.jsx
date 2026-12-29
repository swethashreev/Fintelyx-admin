import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Plus,
  RefreshCw,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { supabase } from '../lib/supabase'
import { formatDateTime, formatStatusLabel } from '../lib/formatters'
import StatusBadge from '../components/StatusBadge'
import AddClientModal from '../components/AddClientModal'

const STATUS_COLORS = {
  pending: '#7cc4b5',
  in_progress: '#006b5e',
  complete: '#0d2b26',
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
  const [clientsList, setClientsList] = useState([])
  const [statusChart, setStatusChart] = useState([])
  const [sectionChart, setSectionChart] = useState([])
  const [submissionTrend, setSubmissionTrend] = useState([])
  const [latestSubmission, setLatestSubmission] = useState(null)
  const [recentLogs, setRecentLogs] = useState([])

  const loadDashboard = async () => {
    setLoading(true)
    setError(null)
    try {
      const [clientsRes, profilesRes, sectionsRes, submissionsRes, logsRes] = await Promise.all([
        supabase
          .from('client_profiles')
          .select('id, full_name, email, status, completion, last_activity_at'),
        supabase.from('profiles').select('id, role'),
        supabase
          .from('financial_checklist_sections')
          .select('id, section_number, title, is_published')
          .order('section_number', { ascending: true }),
        supabase.from('submission_records').select('id, client_id, section_id, submitted_at'),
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
          ? Math.round(
              clients.reduce((sum, c) => sum + Number(c.completion || 0), 0) / clients.length
            )
          : 0

      setClientsList(clients)
      setStats({
        totalClients: clients.length,
        activeClients: clients.filter((c) => c.status === 'in_progress').length,
        totalAdvisers: profiles.filter((p) => p.role === 'adviser').length,
        pendingSubmissions: clients.filter((c) => c.status === 'pending').length,
        completedChecklists: clients.filter((c) => c.status === 'complete').length,
        avgCompletion,
        totalSubmissions: submissions.length,
      })

      const countsByStatus = { complete: 0, in_progress: 0, pending: 0 }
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
      const byDate = {}
      const clientById = new Map(clients.map((c) => [c.id, c]))
      let newest = null

      submissions.forEach((sub) => {
        submissionCounts[sub.section_id] = (submissionCounts[sub.section_id] || 0) + 1
        if (sub.submitted_at) {
          const d = new Date(sub.submitted_at)
          const key = d.toISOString().slice(0, 10)
          const label = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
          if (!byDate[key]) byDate[key] = { key, label, count: 0 }
          byDate[key].count += 1
          if (!newest || d > new Date(newest.submitted_at)) {
            newest = sub
          }
        }
      })

      setSubmissionTrend(
        Object.values(byDate).sort((a, b) => a.key.localeCompare(b.key))
      )
      setLatestSubmission(
        newest
          ? {
              clientName: clientById.get(newest.client_id)?.full_name || 'Client',
              submittedAt: newest.submitted_at,
            }
          : null
      )
      const SHORT_SECTION_NAMES = {
        1: 'Profile',
        2: 'Income',
        3: 'Expenses',
        4: 'Assets',
        5: 'Liabilities',
        6: 'Insurance',
        7: 'Investments',
        8: 'Tax',
        9: 'Goals',
        10: 'Risk',
        11: 'Estate',
        12: 'Disclosure',
      }
      setSectionChart(
        sections.map((s) => ({
          name: SHORT_SECTION_NAMES[s.section_number] || `Section ${s.section_number}`,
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

  const completionTrend = []

  const secondaryMetrics = [
    {
      label: 'Total Clients',
      value: stats.totalClients,
      icon: Users,
      accent: 'text-body bg-brand-soft',
      meta: `${stats.activeClients} active`,
      to: '/clients',
    },
    {
      label: 'Pending Reviews',
      value: stats.pendingSubmissions,
      icon: Clock,
      accent: 'text-[#b7791f] bg-[#fef6e7]',
      meta: 'Awaiting submission',
      to: '/submissions',
    },
    {
      label: 'Completed Checklists',
      value: stats.completedChecklists,
      icon: CheckCircle2,
      accent: 'text-[#1e7e5e] bg-[#edf7f3]',
      meta: `${stats.totalSubmissions} total records`,
      to: '/submissions',
    },
    {
      label: 'In Progress',
      value: stats.activeClients,
      icon: Activity,
      accent: 'text-brand bg-brand-soft',
      meta: 'Discovery active',
      to: '/clients',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            Operations Overview
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-body">
            Financial Analytics Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted">
            Client onboarding progress, checklist completion trends, and submission activity.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce8e3] bg-surface px-3.5 py-2 text-xs font-semibold text-body shadow-[var(--shadow-card)] hover:bg-workspace disabled:opacity-60 transition cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setAddClientOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white shadow-[var(--shadow-card)] hover:bg-brand-dark transition cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Client
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-[#c53030]/25 bg-[#fdf2f2] px-4 py-3 text-xs text-[#c53030]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Top Analytics Grid: Featured Completion Trend + 2x2 KPIs */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Featured Completion Trend Card */}
        <div className="xl:col-span-7 rounded-xl border border-[#dce8e3] bg-surface p-6 shadow-[var(--shadow-card)] flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Average Portfolio Completion
              </p>
              <div className="mt-2 flex items-baseline gap-3">
                <span className="text-4xl font-bold tracking-tight text-body tabular-nums">
                  {loading ? '—' : `${stats.avgCompletion}%`}
                </span>
                <span className="inline-flex items-center rounded-full bg-surface-alt px-2.5 py-0.5 text-[11px] font-medium text-muted">
                  {stats.totalSubmissions} submissions
                </span>
              </div>
            </div>
            <Link
              to="/submissions"
              className="inline-flex items-center gap-1 rounded-lg border border-[#dce8e3] px-3 py-1.5 text-xs font-medium text-body hover:border-[#006b5e] hover:text-body transition"
            >
              View Submissions <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4">
            {submissionTrend.length === 0 ? (
              <div className="rounded-md border border-border bg-workspace px-4 py-3">
                <p className="text-xs font-medium text-body">No submission activity recorded yet</p>
                <p className="mt-0.5 text-[11px] text-muted">
                  Daily submission counts will appear once clients submit checklist sections.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {latestSubmission && (
                  <p className="text-xs text-muted">
                    Latest submission:{' '}
                    <span className="font-semibold text-body">{latestSubmission.clientName}</span>{' '}
                    &middot;{' '}
                    <span className="tabular-nums">{formatDateTime(latestSubmission.submittedAt)}</span>
                  </p>
                )}
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={submissionTrend} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                      <defs>
                        <linearGradient id="fintelyxSubTrendFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#006b5e" stopOpacity={0.22} />
                          <stop offset="100%" stopColor="#006b5e" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#dce8e3" vertical={false} />
                      <XAxis
                        dataKey="label"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: '#71827c' }}
                      />
                      <YAxis
                        allowDecimals={false}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: '#71827c' }}
                      />
                      <Tooltip
                        formatter={(value) => [value, 'Submissions']}
                        contentStyle={{
                          borderRadius: '8px',
                          border: '1px solid #dce8e3',
                          fontSize: '12px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="count"
                        name="Submissions"
                        stroke="#006b5e"
                        strokeWidth={2.5}
                        fill="url(#fintelyxSubTrendFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 2x2 Floating KPI Grid */}
        <div className="xl:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {secondaryMetrics.map(({ label, value, icon: Icon, accent, meta, to }) => (
            <Link
              key={label}
              to={to}
              className="group rounded-xl border border-[#dce8e3] bg-surface p-5 shadow-[var(--shadow-card)] hover:border-[#006b5e]/60 hover:shadow-[var(--shadow-card-hover)] transition flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${accent}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <ArrowUpRight className="h-4 w-4 text-muted opacity-0 group-hover:opacity-100 transition" />
              </div>
              <div className="mt-5">
                <p className="text-3xl font-bold tracking-tight text-body tabular-nums">
                  {loading ? '—' : value}
                </p>
                <p className="mt-1 text-xs font-semibold text-body">{label}</p>
                <p className="mt-0.5 text-[11px] text-muted">{meta}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Middle Row: Donut Distribution + Section Submissions Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 rounded-xl border border-[#dce8e3] bg-surface p-6 shadow-[var(--shadow-card)]">
          <h2 className="text-sm font-bold text-body">Client Status Breakdown</h2>
          <p className="text-xs text-muted mt-0.5">Distribution across onboarding stages</p>

          <div className="h-48 mt-4">
            {stats.totalClients === 0 && !loading ? (
              <div className="h-full flex items-center justify-center text-xs text-muted">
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
                    innerRadius={52}
                    outerRadius={76}
                    paddingAngle={3}
                  >
                    {statusChart.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_COLORS[entry.status] || '#006b5e'}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="mt-3 space-y-2 border-t border-[#dce8e3] pt-3">
            {statusChart.map((item) => (
              <div key={item.status} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-body">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: STATUS_COLORS[item.status] || '#006b5e' }}
                  />
                  {item.name}
                </span>
                <span className="font-semibold text-body tabular-nums">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8 rounded-xl border border-[#dce8e3] bg-surface p-6 shadow-[var(--shadow-card)]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-body">Submissions by Checklist Section</h2>
              <p className="text-xs text-muted mt-0.5">
                Activity across the 12 standardized financial discovery sections
              </p>
            </div>
            <Link
              to="/checklists"
              className="text-xs font-semibold text-brand hover:text-body transition"
            >
              Manage Sections
            </Link>
          </div>

          <div className="h-64">
            {sectionChart.length === 0 && !loading ? (
              <div className="h-full flex items-center justify-center text-xs text-muted">
                No checklist sections found.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sectionChart} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#dce8e3" vertical={false} />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#71827c' }}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#71827c' }}
                  />
                  <Tooltip
                    formatter={(value) => [value, 'Submissions']}
                    labelFormatter={(label, payload) =>
                      payload?.[0]?.payload?.title
                        ? `${label}: ${payload[0].payload.title}`
                        : label
                    }
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #dce8e3',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="submissions" fill="#3b8f83" radius={[4, 4, 0, 0]} maxBarSize={28} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Client Progress List + Activity Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-xl border border-[#dce8e3] bg-surface shadow-[var(--shadow-card)] overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#dce8e3]">
            <div>
              <h2 className="text-sm font-bold text-body">Client Onboarding Progress</h2>
              <p className="text-xs text-muted">Completion percentage across active profiles</p>
            </div>
            <Link to="/clients" className="text-xs font-semibold text-brand hover:underline">
              All Clients
            </Link>
          </div>

          <div className="divide-y divide-[#dce8e3]">
            {clientsList.slice(0, 5).map((client) => (
              <div
                key={client.id}
                className="flex items-center justify-between gap-4 px-6 py-3.5 hover:bg-workspace/70 transition"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-body truncate">
                    {client.full_name}
                  </p>
                  <p className="text-xs text-muted truncate">{client.email}</p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <div className="hidden sm:block w-28">
                    <div className="flex justify-between text-[11px] font-medium text-muted mb-1">
                      <span>Progress</span>
                      <span className="tabular-nums text-body">{client.completion || 0}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#dce8e3] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#006b5e] transition-all"
                        style={{ width: `${Math.min(100, Number(client.completion || 0))}%` }}
                      />
                    </div>
                  </div>
                  <StatusBadge status={client.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#dce8e3] bg-surface shadow-[var(--shadow-card)] overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#dce8e3]">
            <div>
              <h2 className="text-sm font-bold text-body">Recent Activity</h2>
              <p className="text-xs text-muted">Latest workspace events</p>
            </div>
            <Link to="/activity" className="text-xs font-semibold text-brand hover:underline">
              Full Log
            </Link>
          </div>

          {recentLogs.length === 0 ? (
            <p className="text-xs text-muted py-8 text-center">No activity logs recorded yet.</p>
          ) : (
            <div className="divide-y divide-[#dce8e3]">
              {recentLogs.map((log) => (
                <div key={log.id} className="flex items-start justify-between gap-3 px-6 py-3.5">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="mt-1 h-2 w-2 rounded-full bg-[#7cc4b5] shrink-0" />
                    <div className="min-w-0">
                      <StatusBadge status={log.action} />
                      <p className="mt-1 text-[11px] font-mono text-muted truncate">
                        {log.client_id ? log.client_id : 'System event'}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] text-muted whitespace-nowrap shrink-0">
                    {formatDateTime(log.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <AddClientModal
        open={addClientOpen}
        onClose={() => setAddClientOpen(false)}
        onSaved={loadDashboard}
      />
    </div>
  )
}
