import { useEffect, useMemo, useState } from 'react'
import { Link2, Plus, Trash2, AlertCircle, Search } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { formatDateTime } from '../lib/formatters'
import EmptyState from '../components/EmptyState'
import ConfirmDialog from '../components/ConfirmDialog'

export default function Assignments() {
  const [assignments, setAssignments] = useState([])
  const [clients, setClients] = useState([])
  const [advisers, setAdvisers] = useState([])
  const [selectedClient, setSelectedClient] = useState('')
  const [selectedAdviser, setSelectedAdviser] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [pendingRemoval, setPendingRemoval] = useState(null)
  const [removing, setRemoving] = useState(false)
  const [removeError, setRemoveError] = useState(null)

  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [assignRes, clientsRes, advisersRes] = await Promise.all([
        supabase
          .from('adviser_client_assignments')
          .select('adviser_id, client_id, assigned_at')
          .order('assigned_at', { ascending: false }),
        supabase.from('client_profiles').select('id, full_name, email').order('full_name'),
        supabase
          .from('profiles')
          .select('id, full_name, role')
          .in('role', ['admin', 'adviser'])
          .order('full_name'),
      ])
      const firstErr = assignRes.error || clientsRes.error || advisersRes.error
      if (firstErr) throw firstErr
      setAssignments(assignRes.data ?? [])
      setClients(clientsRes.data ?? [])
      setAdvisers(advisersRes.data ?? [])
    } catch (err) {
      setError(err.message || 'Failed to load assignments.')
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

  const adviserMap = useMemo(() => {
    const m = new Map()
    advisers.forEach((a) => m.set(a.id, a))
    return m
  }, [advisers])

  const filteredAssignments = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return assignments
    return assignments.filter((row) => {
      const c = clientMap.get(row.client_id)
      const a = adviserMap.get(row.adviser_id)
      return (
        (c?.full_name || '').toLowerCase().includes(q) ||
        (c?.email || '').toLowerCase().includes(q) ||
        (a?.full_name || '').toLowerCase().includes(q)
      )
    })
  }, [assignments, search, clientMap, adviserMap])

  const handleAssign = async (e) => {
    e.preventDefault()
    if (!selectedClient || !selectedAdviser) return
    setSubmitting(true)
    setError(null)
    try {
      const { error: insertErr } = await supabase.from('adviser_client_assignments').insert({
        client_id: selectedClient,
        adviser_id: selectedAdviser,
      })
      if (insertErr) throw insertErr
      setSelectedClient('')
      setSelectedAdviser('')
      await loadData()
    } catch (err) {
      setError(err.message || 'Could not create assignment.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleRemove = (assignment) => {
    setRemoveError(null)
    setPendingRemoval(assignment)
  }

  const confirmRemove = async () => {
    if (!pendingRemoval || removing) return
    setRemoving(true)
    setRemoveError(null)
    const { error: delErr } = await supabase
      .from('adviser_client_assignments')
      .delete()
      .eq('adviser_id', pendingRemoval.adviser_id)
      .eq('client_id', pendingRemoval.client_id)
    setRemoving(false)
    if (delErr) {
      setRemoveError(delErr.message || 'Could not remove assignment.')
      return
    }
    setPendingRemoval(null)
    await loadData()
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
          Ownership Mapping
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-body">
          Adviser–Client Assignments
        </h1>
        <p className="mt-1 text-sm text-muted">
          Link clients to their primary adviser or administrator for onboarding oversight.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-[#c53030]/25 bg-[#fdf2f2] px-4 py-3 text-xs text-[#c53030]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form
        onSubmit={handleAssign}
        className="rounded-xl border border-[#dce8e3] bg-surface p-5 shadow-[var(--shadow-card)] flex flex-col md:flex-row gap-4 items-end"
      >
        <div className="flex-1 w-full">
          <label className="block text-xs font-semibold text-body mb-1.5">Client</label>
          <select
            required
            value={selectedClient}
            onChange={(e) => setSelectedClient(e.target.value)}
            className="w-full rounded-lg border border-[#dce8e3] bg-workspace/60 px-3 py-2 text-xs text-body focus:border-[#006b5e] focus:bg-surface focus:outline-none"
          >
            <option value="">Select client...</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.full_name} ({c.email})
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1 w-full">
          <label className="block text-xs font-semibold text-body mb-1.5">
            Adviser / Admin
          </label>
          <select
            required
            value={selectedAdviser}
            onChange={(e) => setSelectedAdviser(e.target.value)}
            className="w-full rounded-lg border border-[#dce8e3] bg-workspace/60 px-3 py-2 text-xs text-body focus:border-[#006b5e] focus:bg-surface focus:outline-none"
          >
            <option value="">Select adviser...</option>
            {advisers.map((a) => (
              <option key={a.id} value={a.id}>
                {a.full_name || a.id.slice(0, 8)} ({a.role})
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-5 py-2 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-60 transition w-full md:w-auto justify-center cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Assign
        </button>
      </form>

      <div className="rounded-xl border border-[#dce8e3] bg-surface p-4 shadow-[var(--shadow-card)]">
        <div className="relative max-w-sm">
          <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter assignments by client or adviser..."
            className="w-full rounded-lg border border-[#dce8e3] bg-workspace/60 pl-9 pr-3 py-2 text-xs text-body focus:border-[#006b5e] focus:bg-surface focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="rounded-md border border-border bg-surface p-10 text-center text-xs text-muted">
          Loading assignments...
        </div>
      ) : filteredAssignments.length === 0 ? (
        <EmptyState
          icon={Link2}
          title="No assignments found"
          description="Assign an adviser to a client using the form above."
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-border bg-surface">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-workspace text-left text-[11px] font-semibold uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-2.5">Client</th>
                <th className="px-4 py-2.5">Adviser</th>
                <th className="px-4 py-2.5">Assigned At</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAssignments.map((row) => {
                const client = clientMap.get(row.client_id)
                const adviser = adviserMap.get(row.adviser_id)
                return (
                  <tr key={`${row.adviser_id}-${row.client_id}`} className="hover:bg-slate-50/80">
                    <td className="px-4 py-2.5">
                      <p className="font-semibold text-body">
                        {client?.full_name || row.client_id.slice(0, 8)}
                      </p>
                      <p className="text-[11px] text-muted">{client?.email || ''}</p>
                    </td>
                    <td className="px-4 py-2.5 text-body">
                      {adviser?.full_name || row.adviser_id.slice(0, 8)}
                    </td>
                    <td className="px-4 py-2.5 text-muted">
                      {formatDateTime(row.assigned_at)}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemove(row)}
                        className="rounded p-1 text-muted hover:bg-rose-50 hover:text-rose-600"
                        title="Remove assignment"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingRemoval)}
        title="Remove assignment"
        recordLabel={
          pendingRemoval
            ? `${clientMap.get(pendingRemoval.client_id)?.full_name || 'Client'} ↔ ${adviserMap.get(pendingRemoval.adviser_id)?.full_name || 'Adviser'}`
            : ''
        }
        description="Remove this adviser–client assignment? You can re-assign the client at any time."
        confirmLabel="Remove"
        loading={removing}
        error={removeError}
        onConfirm={confirmRemove}
        onCancel={() => {
          setPendingRemoval(null)
          setRemoveError(null)
        }}
      />
    </div>
  )
}
