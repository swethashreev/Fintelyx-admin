import { useEffect, useMemo, useState } from 'react'
import { Activity, AlertCircle, Clock, Filter, RefreshCw } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { formatDateTime } from '../lib/formatters'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'

function formatEventLabel(action) {
  if (!action) return 'Event'
  return String(action)
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
}

function formatReadableDetails(details, sectionMap) {
  if (!details || typeof details !== 'object') return '—'
  const parts = []
  if (details.section_id) {
    const sec = sectionMap.get(details.section_id)
    parts.push(sec ? `Section ${sec.section_number}: ${sec.title}` : `Section ${details.section_id}`)
  }
  if (details.note) parts.push(`Note: ${details.note}`)
  if (details.submission_id) parts.push(`Submission ${details.submission_id}`)
  if (parts.length > 0) return parts.join(' · ')
  const entries = Object.entries(details).filter(([, v]) => v !== undefined && v !== null && v !== '')
  return entries.length > 0 ? entries.map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}`).join(' · ') : 'No extra details'
}

export default function ActivityLogs() {
  const [logs, setLogs] = useState([])
  const [clients, setClients] = useState([])
  const [sections, setSections] = useState([])
  const [actionFilter, setActionFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadLogs = async () => {
    setLoading(true)
    setError(null)
    const [logsRes, clientsRes, sectionsRes] = await Promise.all([
      supabase
        .from('activity_logs')
        .select('id, actor_id, client_id, action, details, created_at')
        .order('created_at', { ascending: false })
        .limit(100),
      supabase.from('client_profiles').select('id, full_name, email'),
      supabase.from('financial_checklist_sections').select('id, section_number, title'),
    ])

    const firstErr = logsRes.error || clientsRes.error || sectionsRes.error
    if (firstErr) {
      setError(firstErr.message)
    } else {
      setLogs(logsRes.data ?? [])
      setClients(clientsRes.data ?? [])
      setSections(sectionsRes.data ?? [])
    }
    setLoading(false)
  }

  useEffect(() => {
    loadLogs()
  }, [])

  const clientMap = useMemo(() => {
    const m = new Map()
    clients.forEach((c) => m.set(c.id, c))
    return m
  }, [clients])

  const sectionMap = useMemo(() => {
    const m = new Map()
    sections.forEach((s) => m.set(s.id, s))
    return m
  }, [sections])

  const actions = useMemo(() => Array.from(new Set(logs.map((l) => l.action))).sort(), [logs])

  const filtered = useMemo(() => {
    if (actionFilter === 'all') return logs
    return logs.filter((l) => l.action === actionFilter)
  }, [logs, actionFilter])

  const submissionEvents = useMemo(
    () => logs.filter((l) => String(l.action).includes('submit')).length,
    [logs]
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-accent">
            Audit &amp; Compliance
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-body">Activity Logs</h1>
          <p className="mt-1 text-sm text-slate-muted">
            Chronological trail of recent Admin and Client workspace events.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <div className="relative">
            <Filter className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-muted" />
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="rounded-lg border border-warm-border bg-white pl-8 pr-3 py-2 text-xs font-medium text-slate-body shadow-[var(--shadow-card)] focus:border-teal-brand focus:outline-none"
            >
              <option value="all">All events</option>
              {actions.map((action) => (
                <option key={action} value={action}>
                  {formatEventLabel(action)}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={loadLogs}
            className="inline-flex items-center gap-1.5 rounded-lg border border-warm-border bg-white px-3.5 py-2 text-xs font-semibold text-slate-body shadow-[var(--shadow-card)] hover:bg-ivory transition cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-warm-border bg-white p-5 shadow-[var(--shadow-card)]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-muted">
            Total Events
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-body tabular-nums">{logs.length}</p>
        </div>
        <div className="rounded-xl border border-warm-border bg-white p-5 shadow-[var(--shadow-card)]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-muted">
            Submission Events
          </p>
          <p className="mt-2 text-3xl font-bold text-navy tabular-nums">{submissionEvents}</p>
        </div>
        <div className="rounded-xl border border-warm-border bg-white p-5 shadow-[var(--shadow-card)]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-muted">
            Event Types
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-body tabular-nums">{actions.length}</p>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-crimson-deep/25 bg-crimson-soft px-4 py-3 text-xs text-crimson-deep">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-warm-border bg-white p-12 text-center text-sm text-slate-muted shadow-[var(--shadow-card)]">
          Loading activity logs...
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No activity logs"
          description="Actions performed in the Admin and Client portals will appear here."
        />
      ) : (
        <div className="rounded-xl border border-warm-border bg-white shadow-[var(--shadow-card)] overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-warm-border">
            <h2 className="text-sm font-bold text-slate-body">Event Timeline</h2>
            <span className="text-xs text-slate-muted tabular-nums">
              Showing {filtered.length} events
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-warm-border text-xs">
              <thead className="bg-ivory text-left text-[11px] font-semibold uppercase tracking-wider text-slate-muted">
                <tr>
                  <th className="px-6 py-3">Event</th>
                  <th className="px-6 py-3">Client</th>
                  <th className="px-6 py-3">Client ID</th>
                  <th className="px-6 py-3">Details</th>
                  <th className="px-6 py-3 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-warm-border">
                {filtered.map((log) => {
                  const client = log.client_id ? clientMap.get(log.client_id) : null
                  return (
                    <tr key={log.id} className="hover:bg-ivory/70 transition">
                      <td className="px-6 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <span className="h-2 w-2 rounded-full bg-teal-accent shrink-0" />
                          <StatusBadge status={log.action} />
                        </div>
                      </td>
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-slate-body">
                          {client?.full_name || (log.client_id ? 'Unknown Client' : 'System')}
                        </p>
                        {client?.email && (
                          <p className="text-[11px] text-slate-muted">{client.email}</p>
                        )}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-slate-muted whitespace-nowrap">
                        {log.client_id || '—'}
                      </td>
                      <td className="px-6 py-3.5 text-slate-body max-w-md">
                        {formatReadableDetails(log.details, sectionMap)}
                      </td>
                      <td className="px-6 py-3.5 text-right text-slate-muted whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDateTime(log.created_at)}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
