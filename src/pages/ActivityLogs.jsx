import { useEffect, useMemo, useState } from 'react'
import { Activity, RefreshCw, AlertCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { formatDateTime, shortId } from '../lib/formatters'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'

export default function ActivityLogs() {
  const [logs, setLogs] = useState([])
  const [actionFilter, setActionFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadLogs = async () => {
    setLoading(true)
    setError(null)
    const { data, error: fetchErr } = await supabase
      .from('activity_logs')
      .select('id, actor_id, client_id, action, details, created_at')
      .order('created_at', { ascending: false })
      .limit(100)
    if (fetchErr) {
      setError(fetchErr.message)
    } else {
      setLogs(data ?? [])
    }
    setLoading(false)
  }

  useEffect(() => {
    loadLogs()
  }, [])

  const actions = useMemo(() => {
    return Array.from(new Set(logs.map((l) => l.action))).sort()
  }, [logs])

  const filtered = useMemo(() => {
    if (actionFilter === 'all') return logs
    return logs.filter((l) => l.action === actionFilter)
  }, [logs, actionFilter])

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-slate-900">Activity Logs</h1>
          <p className="text-xs text-slate-500">
            Audit trail of the latest 100 events recorded in{' '}
            <code className="bg-slate-200/70 px-1 rounded text-[11px]">activity_logs</code>.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-teal-600 focus:outline-none"
          >
            <option value="all">All actions</option>
            {actions.map((action) => (
              <option key={action} value={action}>
                {action}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={loadLogs}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-md border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
          Loading activity logs...
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No activity logs"
          description="Actions performed in the Admin and Client portals will appear here."
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Action</th>
                <th className="px-4 py-2.5">Actor</th>
                <th className="px-4 py-2.5">Client</th>
                <th className="px-4 py-2.5">Details</th>
                <th className="px-4 py-2.5 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-2.5">
                    <StatusBadge status={log.action} />
                  </td>
                  <td className="px-4 py-2.5 font-mono text-slate-500">
                    {shortId(log.actor_id)}…
                  </td>
                  <td className="px-4 py-2.5 font-mono text-slate-500">
                    {log.client_id ? `${shortId(log.client_id)}…` : '—'}
                  </td>
                  <td className="px-4 py-2.5 text-slate-600 max-w-xs truncate">
                    {JSON.stringify(log.details ?? {})}
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-500 whitespace-nowrap">
                    {formatDateTime(log.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
