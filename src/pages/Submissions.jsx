import { useEffect, useMemo, useState } from 'react'
import {
  FileCheck2,
  Eye,
  X,
  AlertCircle,
  CheckCircle2,
  Search,
  Lock,
  Code2,
  Table2,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { formatDateTime, shortId } from '../lib/formatters'
import {
  computeSectionSummary,
  formatINR,
  isSensitiveKey,
  maskSensitiveValue,
} from '../lib/financialCalculations'
import { IMPORTANT_DISCLOSURE_TEXT } from '../data/checklistSections'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'

function formatDisplayValue(key, value) {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (isSensitiveKey(key)) return maskSensitiveValue(value)
  if (typeof value === 'object') return JSON.stringify(value)
  const k = String(key || '').toLowerCase()
  if (
    typeof value === 'number' &&
    (k.includes('amount') ||
      k.includes('value') ||
      k.includes('gross') ||
      k.includes('net') ||
      k.includes('emi') ||
      k.includes('balance') ||
      k.includes('premium') ||
      k.includes('sum_assured') ||
      k.includes('corpus') ||
      k.includes('sip_required'))
  ) {
    return formatINR(value)
  }
  return String(value)
}

export default function Submissions() {
  const { user } = useAuth()
  const [submissions, setSubmissions] = useState([])
  const [responses, setResponses] = useState([])
  const [clients, setClients] = useState([])
  const [sections, setSections] = useState([])
  const [tab, setTab] = useState('responses')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [selected, setSelected] = useState(null)
  const [showRawJson, setShowRawJson] = useState(false)
  const [reviewHistory, setReviewHistory] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [reviewNote, setReviewNote] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)
  const [reviewSuccess, setReviewSuccess] = useState(null)

  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [subsRes, respRes, clientsRes, sectionsRes] = await Promise.all([
        supabase
          .from('submission_records')
          .select('id, client_id, section_id, response_id, submitted_by, snapshot, submitted_at')
          .order('submitted_at', { ascending: false }),
        supabase
          .from('client_financial_responses')
          .select('id, client_id, section_id, answers, status, saved_at, submitted_at')
          .order('saved_at', { ascending: false }),
        supabase.from('client_profiles').select('id, full_name, email'),
        supabase.from('financial_checklist_sections').select('id, section_number, title'),
      ])
      const firstErr = subsRes.error || respRes.error || clientsRes.error || sectionsRes.error
      if (firstErr) throw firstErr
      // Deduplicate responses by (client_id, section_id), keeping the latest record
      const seenPairs = new Set()
      const uniqueResponses = []
      for (const r of respRes.data ?? []) {
        const key = `${r.client_id}::${r.section_id}`
        if (seenPairs.has(key)) continue
        seenPairs.add(key)
        uniqueResponses.push(r)
      }

      setSubmissions(subsRes.data ?? [])
      setResponses(uniqueResponses)
      setClients(clientsRes.data ?? [])
      setSections(sectionsRes.data ?? [])
    } catch (err) {
      setError(err.message || 'Failed to load submissions.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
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

  const loadReviewHistory = async (item) => {
    setLoadingHistory(true)
    const { data } = await supabase
      .from('activity_logs')
      .select('id, actor_id, details, created_at')
      .eq('client_id', item.client_id)
      .eq('action', 'submission_reviewed')
      .order('created_at', { ascending: false })
      .limit(20)

    const filtered = (data ?? []).filter(
      (log) =>
        log.details?.submission_id === item.id ||
        log.details?.response_id === (item.response_id ?? item.id) ||
        log.details?.section_id === item.section_id
    )
    setReviewHistory(filtered)
    setLoadingHistory(false)
  }

  const openInspector = (item) => {
    setSelected(item)
    setShowRawJson(false)
    setReviewNote('')
    setReviewSuccess(null)
    loadReviewHistory(item)
  }

  const filteredSubmissions = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return submissions
    return submissions.filter((sub) => {
      const c = clientMap.get(sub.client_id)
      const s = sectionMap.get(sub.section_id)
      return (
        (c?.full_name || '').toLowerCase().includes(q) ||
        (c?.email || '').toLowerCase().includes(q) ||
        (s?.title || '').toLowerCase().includes(q)
      )
    })
  }, [submissions, search, clientMap, sectionMap])

  const filteredResponses = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return responses
    return responses.filter((resp) => {
      const c = clientMap.get(resp.client_id)
      const s = sectionMap.get(resp.section_id)
      return (
        (c?.full_name || '').toLowerCase().includes(q) ||
        (s?.title || '').toLowerCase().includes(q)
      )
    })
  }, [responses, search, clientMap, sectionMap])

  const handleLogReview = async (e) => {
    e.preventDefault()
    if (!selected || !user) return
    setSubmittingReview(true)
    setReviewSuccess(null)
    setError(null)
    try {
      const { error: logErr } = await supabase.from('activity_logs').insert({
        actor_id: user.id,
        client_id: selected.client_id,
        action: 'submission_reviewed',
        details: {
          submission_id: selected.id,
          response_id: selected.response_id ?? selected.id,
          section_id: selected.section_id,
          note: reviewNote.trim(),
        },
      })
      if (logErr) throw logErr
      setReviewSuccess('Review logged in activity_logs.')
      setReviewNote('')
      await loadReviewHistory(selected)
    } catch (err) {
      setError(err.message || 'Failed to log review.')
    } finally {
      setSubmittingReview(false)
    }
  }

  const selectedSection = selected ? sectionMap.get(selected.section_id) : null
  const selectedPayload = selected ? selected.snapshot ?? selected.answers ?? {} : {}
  const summaryItems = selectedSection
    ? computeSectionSummary(selectedSection.section_number, selectedPayload)
    : []

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            Review Workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-body">
            Submissions &amp; Reviews
          </h1>
          <p className="mt-1 text-sm text-muted">
            Inspect client submissions, financial summaries, and audit-logged review notes.
          </p>
        </div>
        <div className="inline-flex rounded-lg border border-[#dce8e3] bg-surface p-1 shadow-[var(--shadow-card)] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setTab('responses')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              tab === 'responses' ? 'bg-brand text-white' : 'text-muted hover:text-body'
            }`}
          >
            Current Responses ({responses.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('submissions')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              tab === 'submissions' ? 'bg-brand text-white' : 'text-muted hover:text-body'
            }`}
          >
            Submission History ({submissions.length})
          </button>
        </div>
      </div>

      {/* Filter bar */}
      <div className="rounded-xl border border-[#dce8e3] bg-surface p-4 shadow-[var(--shadow-card)]">
        <div className="relative max-w-sm">
          <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by client name or section..."
            className="w-full rounded-lg border border-[#dce8e3] bg-workspace/60 pl-9 pr-3 py-2 text-xs text-body focus:border-[#006b5e] focus:bg-surface focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-[#c53030]/25 bg-[#fdf2f2] px-4 py-3 text-xs text-[#c53030]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-[#dce8e3] bg-surface p-12 text-center text-sm text-muted shadow-[var(--shadow-card)]">
          Loading submission records...
        </div>
      ) : tab === 'submissions' ? (
        filteredSubmissions.length === 0 ? (
          <EmptyState
            icon={FileCheck2}
            title="No submission records found"
            description="Submitted client sections will appear here."
          />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-[var(--shadow-card)]">
            <table className="min-w-full divide-y divide-border text-xs">
              <thead className="bg-workspace text-left text-[11px] font-semibold uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-6 py-3">Client</th>
                  <th className="px-6 py-3">Section</th>
                  <th className="px-6 py-3">Response ID</th>
                  <th className="px-6 py-3">Submitted At</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredSubmissions.map((sub) => {
                  const client = clientMap.get(sub.client_id)
                  const section = sectionMap.get(sub.section_id)
                  return (
                    <tr key={sub.id} className="hover:bg-workspace/70 transition">
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-body">
                          {client?.full_name || 'Unknown Client'}
                        </p>
                        <p className="text-[11px] text-muted">{client?.email || sub.client_id}</p>
                      </td>
                      <td className="px-6 py-3.5 text-body">
                        {section
                          ? `Section ${section.section_number}: ${section.title}`
                          : sub.section_id}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-muted" title={sub.response_id}>
                        {sub.response_id || '—'}
                      </td>
                      <td className="px-6 py-3.5 text-muted whitespace-nowrap">
                        {formatDateTime(sub.submitted_at)}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openInspector(sub)}
                          className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-semibold text-brand hover:bg-brand-soft transition cursor-pointer"
                        >
                          <Eye className="h-3 w-3" /> Review
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )
      ) : filteredResponses.length === 0 ? (
        <EmptyState
          icon={FileCheck2}
          title="No client responses found"
          description="Draft and submitted responses will appear here."
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-border bg-surface">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-workspace text-left text-[11px] font-semibold uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-2.5">Client</th>
                <th className="px-4 py-2.5">Checklist Section</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Saved At</th>
                <th className="px-4 py-2.5 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredResponses.map((resp) => {
                const client = clientMap.get(resp.client_id)
                const section = sectionMap.get(resp.section_id)
                return (
                  <tr key={resp.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-2.5 font-semibold text-body">
                      {client?.full_name || shortId(resp.client_id)}
                    </td>
                    <td className="px-4 py-2.5 text-body">
                      {section
                        ? `S${section.section_number}: ${section.title}`
                        : shortId(resp.section_id)}
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={resp.status} />
                    </td>
                    <td className="px-4 py-2.5 text-muted">
                      {formatDateTime(resp.saved_at)}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          openInspector({
                            ...resp,
                            snapshot: resp.answers,
                            response_id: resp.id,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-[11px] font-medium text-brand hover:bg-brand-soft"
                      >
                        <Eye className="h-3 w-3" /> Review
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Structured Review Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-3xl rounded-md bg-surface p-5 shadow-lg border border-border max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-start justify-between pb-3 border-b border-border gap-3">
              <div>
                <h2 className="text-sm font-semibold text-body">
                  {selectedSection
                    ? `Section ${selectedSection.section_number}: ${selectedSection.title}`
                    : 'Submission Snapshot'}
                </h2>
                <p className="text-[11px] text-muted font-mono">
                  response_id: {selected.response_id ?? selected.id}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowRawJson((v) => !v)}
                  className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-[11px] font-medium text-muted hover:bg-workspace"
                >
                  {showRawJson ? (
                    <>
                      <Table2 className="h-3 w-3" /> Structured
                    </>
                  ) : (
                    <>
                      <Code2 className="h-3 w-3" /> Raw JSON
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded p-1 text-muted hover:bg-surface-alt"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Calculated Financial Summary */}
            {summaryItems.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {summaryItems.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-md border border-brand/30 bg-brand-soft/60 px-3 py-2"
                  >
                    <p className="text-[10px] font-medium uppercase tracking-wide text-teal-800">
                      {item.label}
                    </p>
                    <p className="text-sm font-bold text-body mt-0.5 tabular-nums">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Section 12 Verbatim Disclosure */}
            {selectedSection?.section_number === 12 && (
              <div className="rounded-md border border-border bg-workspace p-3.5 text-xs text-body whitespace-pre-line leading-relaxed">
                <p className="font-semibold text-body mb-1.5">Important Disclosure</p>
                {IMPORTANT_DISCLOSURE_TEXT}
              </div>
            )}

            {/* Body: Structured Table or Raw JSON */}
            {showRawJson ? (
              <pre className="rounded-md bg-slate-950 text-slate-100 p-3.5 text-[11px] overflow-x-auto max-h-72">
                {JSON.stringify(selectedPayload, null, 2)}
              </pre>
            ) : Object.keys(selectedPayload).length === 0 ? (
              <p className="text-xs text-muted py-4 text-center">No answers recorded.</p>
            ) : (
              <div className="space-y-4">
                {Object.entries(selectedPayload).map(([key, value]) => {
                  if (key === 'rows' && Array.isArray(value) && value.length > 0) {
                    const hiddenCols = new Set(['id', 'is_fixed', 'isFixed', 'cell_type', 'cell_options', 'cell_placeholder', 'cellType', 'cellOptions', 'cellPlaceholder'])
                    const cols = Array.from(
                      new Set(
                        value.flatMap((row) =>
                          row && typeof row === 'object' ? Object.keys(row).filter((k) => !hiddenCols.has(k)) : []
                        )
                      )
                    )
                    return (
                      <div key={key} className="overflow-x-auto rounded-md border border-border">
                        <table className="min-w-full divide-y divide-border text-xs">
                          <thead className="bg-workspace text-left text-[11px] font-semibold uppercase tracking-wider text-muted">
                            <tr>
                              {cols.map((col) => (
                                <th key={col} className="px-2.5 py-2 whitespace-nowrap">
                                  {col.replace(/_/g, ' ')}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {value.map((row, idx) => (
                              <tr key={row?.id || idx} className="hover:bg-workspace/70">
                                {cols.map((col) => (
                                  <td key={col} className="px-2.5 py-2 text-body whitespace-nowrap tabular-nums">
                                    {formatDisplayValue(col, row?.[col])}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )
                  }
                  if (key === 'meta' && value && typeof value === 'object') {
                    return (
                      <div key={key} className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 rounded-md border border-border bg-workspace p-3 text-xs">
                        {Object.entries(value).map(([mk, mv]) => (
                          <div key={mk}>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                              {mk.replace(/_/g, ' ')}
                            </p>
                            <p className="mt-0.5 text-body font-medium">{mv || '—'}</p>
                          </div>
                        ))}
                      </div>
                    )
                  }
                  return null
                })}

                <div className="overflow-x-auto rounded-md border border-border">
                  <table className="min-w-full divide-y divide-border text-xs">
                    <thead className="bg-workspace text-left text-[11px] font-semibold uppercase tracking-wider text-muted">
                      <tr>
                        <th className="px-3 py-2 w-1/3">Field</th>
                        <th className="px-3 py-2">Submitted Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {Object.entries(selectedPayload)
                        .filter(([key]) => key !== 'rows' && key !== 'meta')
                        .map(([key, value]) => (
                          <tr key={key} className="hover:bg-workspace/70">
                            <td className="px-3 py-2 font-medium text-body">
                              <span className="inline-flex items-center gap-1.5">
                                {key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                                {isSensitiveKey(key) && (
                                  <Lock
                                    className="h-3 w-3 text-amber-600"
                                    title="Masked sensitive identifier"
                                  />
                                )}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-body break-words tabular-nums">
                              {formatDisplayValue(key, value)}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Previous Review Notes */}
            <div className="border-t border-border pt-3.5 space-y-2">
              <h3 className="text-xs font-semibold text-body">Previous Review Notes</h3>
              {loadingHistory ? (
                <p className="text-[11px] text-muted">Loading review history...</p>
              ) : reviewHistory.length === 0 ? (
                <p className="text-[11px] text-muted">No review notes recorded yet.</p>
              ) : (
                <div className="space-y-1.5">
                  {reviewHistory.map((log) => (
                    <div
                      key={log.id}
                      className="rounded-md border border-border bg-workspace px-3 py-2 text-xs"
                    >
                      <p className="text-body">{log.details?.note || '—'}</p>
                      <p className="text-[10px] text-muted mt-1">
                        By {shortId(log.actor_id)}… · {formatDateTime(log.created_at)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add Review Note Form */}
            <form onSubmit={handleLogReview} className="space-y-2.5 border-t border-border pt-3.5">
              <label className="block text-[11px] font-semibold text-body">
                Record Admin Review Note (stored in activity_logs)
              </label>
              <textarea
                required
                rows={3}
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Enter review findings or follow-up notes..."
                className="w-full rounded-md border border-border-strong px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
              />
              {reviewSuccess && (
                <div className="flex items-center gap-2 text-xs text-success">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{reviewSuccess}</span>
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-body hover:bg-workspace"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="rounded-md bg-brand px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-dark disabled:opacity-60"
                >
                  {submittingReview ? 'Logging...' : 'Record Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
