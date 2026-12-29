import { useEffect, useMemo, useState } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Users,
  X,
  AlertCircle,
  LayoutGrid,
  List,
  Download,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { formatDate } from '../lib/formatters'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import ConfirmDialog from '../components/ConfirmDialog'

export default function Clients() {
  const [clients, setClients] = useState([])
  const [advisers, setAdvisers] = useState([])
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [adviserFilter, setAdviserFilter] = useState('all')
  const [sortBy, setSortBy] = useState('created_desc')
  const [viewMode, setViewMode] = useState('list')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingClient, setEditingClient] = useState(null)
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    adviser_id: '',
  })
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [clientsRes, profilesRes, assignmentsRes] = await Promise.all([
        supabase
          .from('client_profiles')
          .select('id, user_id, full_name, email, phone, status, completion, last_activity_at, created_at')
          .order('created_at', { ascending: false }),
        supabase
          .from('profiles')
          .select('id, full_name, role')
          .in('role', ['admin', 'adviser'])
          .order('full_name', { ascending: true }),
        supabase.from('adviser_client_assignments').select('adviser_id, client_id, assigned_at'),
      ])
      const firstErr = clientsRes.error || profilesRes.error || assignmentsRes.error
      if (firstErr) throw firstErr
      setClients(clientsRes.data ?? [])
      setAdvisers(profilesRes.data ?? [])
      setAssignments(assignmentsRes.data ?? [])
    } catch (err) {
      setError(err.message || 'Failed to load clients.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const adviserMap = useMemo(() => {
    const map = new Map()
    advisers.forEach((a) => map.set(a.id, a))
    return map
  }, [advisers])

  const clientAdviserMap = useMemo(() => {
    const map = new Map()
    assignments.forEach((a) => {
      if (!map.has(a.client_id)) {
        map.set(a.client_id, a.adviser_id)
      }
    })
    return map
  }, [assignments])

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = clients.filter((c) => {
      const matchesStatus = statusFilter === 'all' || c.status === statusFilter
      const assignedAdviserId = clientAdviserMap.get(c.id)
      const matchesAdviser =
        adviserFilter === 'all' ||
        (adviserFilter === 'unassigned' ? !assignedAdviserId : assignedAdviserId === adviserFilter)
      const matchesQuery =
        !q ||
        c.full_name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q)
      return matchesStatus && matchesAdviser && matchesQuery
    })

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'name_asc':
          return a.full_name.localeCompare(b.full_name)
        case 'completion_desc':
          return (b.completion || 0) - (a.completion || 0)
        case 'completion_asc':
          return (a.completion || 0) - (b.completion || 0)
        case 'activity_desc':
          return new Date(b.last_activity_at || 0) - new Date(a.last_activity_at || 0)
        default:
          return new Date(b.created_at || 0) - new Date(a.created_at || 0)
      }
    })
  }, [clients, search, statusFilter, adviserFilter, sortBy, clientAdviserMap])

  const handleExportCsv = () => {
    const headers = ['Full Name', 'Email', 'Phone', 'Status', 'Adviser', 'Completion %', 'Last Activity']
    const rows = filteredClients.map((c) => {
      const advId = clientAdviserMap.get(c.id)
      const adv = advId ? adviserMap.get(advId) : null
      return [
        c.full_name,
        c.email,
        c.phone || '',
        c.status,
        adv?.full_name || adv?.role || 'Unassigned',
        c.completion || 0,
        c.last_activity_at || '',
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    })
    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'fintelyx-clients.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  const openCreateModal = () => {
    setEditingClient(null)
    setForm({
      full_name: '',
      email: '',
      phone: '',
      adviser_id: advisers[0]?.id || '',
    })
    setFormError(null)
    setModalOpen(true)
  }

  const openEditModal = (client) => {
    setEditingClient(client)
    setForm({
      full_name: client.full_name,
      email: client.email,
      phone: client.phone || '',
      adviser_id: clientAdviserMap.get(client.id) || advisers[0]?.id || '',
    })
    setFormError(null)
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFormError(null)
    try {
      const { error: rpcError } = await supabase.rpc('save_client_profile', {
        p_client_id: editingClient?.id ?? null,
        p_full_name: form.full_name,
        p_email: form.email,
        p_phone: form.phone,
        p_adviser_id: form.adviser_id,
      })
      if (rpcError) throw rpcError
      setModalOpen(false)
      await loadData()
    } catch (err) {
      setFormError(err.message || 'Failed to save client profile.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = (client) => {
    setDeleteError(null)
    setPendingDelete(client)
  }

  const confirmDelete = async () => {
    if (!pendingDelete || deleting) return
    setDeleting(true)
    setDeleteError(null)
    const { error: deleteErrorRes } = await supabase
      .from('client_profiles')
      .delete()
      .eq('id', pendingDelete.id)
    setDeleting(false)
    if (deleteErrorRes) {
      setDeleteError(deleteErrorRes.message || 'Could not delete client.')
      return
    }
    setPendingDelete(null)
    await loadData()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
            Client Directory
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-body">
            Client Management
          </h1>
          <p className="mt-1 text-sm text-muted">
            {clients.length} total client profile{clients.length === 1 ? '' : 's'} with onboarding
            status and questionnaire progress.
          </p>
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredClients.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce8e3] bg-surface px-3.5 py-2 text-xs font-semibold text-body shadow-[var(--shadow-card)] hover:bg-workspace disabled:opacity-50 transition cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={openCreateModal}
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

      {/* Filter Toolbar */}
      <div className="rounded-xl border border-[#dce8e3] bg-surface p-4 shadow-[var(--shadow-card)] flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by client name, email, or phone..."
            className="w-full rounded-md border border-border bg-workspace pl-8 pr-3 py-1.5 text-xs focus:border-teal-600 focus:bg-surface focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-body focus:border-teal-600 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="complete">Complete</option>
          </select>
          <select
            value={adviserFilter}
            onChange={(e) => setAdviserFilter(e.target.value)}
            className="rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-body focus:border-teal-600 focus:outline-none"
          >
            <option value="all">All Advisers</option>
            <option value="unassigned">Unassigned</option>
            {advisers.map((a) => (
              <option key={a.id} value={a.id}>
                {a.full_name || a.id.slice(0, 8)}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-body focus:border-teal-600 focus:outline-none"
          >
            <option value="created_desc">Newest First</option>
            <option value="name_asc">Name (A–Z)</option>
            <option value="completion_desc">Completion (High–Low)</option>
            <option value="completion_asc">Completion (Low–High)</option>
            <option value="activity_desc">Recent Activity</option>
          </select>
          <div className="inline-flex rounded-md border border-border bg-workspace p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`rounded p-1.5 transition ${
                viewMode === 'list' ? 'bg-surface text-brand shadow-xs' : 'text-muted hover:text-body'
              }`}
              title="List view"
              aria-label="List view"
            >
              <List className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`rounded p-1.5 transition ${
                viewMode === 'grid' ? 'bg-surface text-brand shadow-xs' : 'text-muted hover:text-body'
              }`}
              title="Grid view"
              aria-label="Grid view"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="rounded-md border border-border bg-surface p-10 text-center text-xs text-muted">
          Loading clients...
        </div>
      ) : filteredClients.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No clients found"
          description="Add a client profile or adjust your search and filter criteria."
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filteredClients.map((client) => {
            const adviserId = clientAdviserMap.get(client.id)
            const adviser = adviserId ? adviserMap.get(adviserId) : null
            return (
              <div
                key={client.id}
                className="rounded-md border border-border bg-surface p-4 hover:border-teal-500/50 transition flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-body truncate">
                      {client.full_name}
                    </h3>
                    <p className="text-xs text-muted truncate">{client.email}</p>
                  </div>
                  <StatusBadge status={client.status} />
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between text-muted">
                    <span>Adviser</span>
                    <span className="font-medium text-body">
                      {adviser ? adviser.full_name || adviser.role : 'Unassigned'}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-muted mb-1">
                      <span>Checklist Completion</span>
                      <span className="font-semibold text-body tabular-nums">
                        {client.completion || 0}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-sm bg-surface-alt overflow-hidden">
                      <div
                        className="h-full bg-teal-600"
                        style={{ width: `${Math.min(100, Math.max(0, client.completion || 0))}%` }}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2.5 border-t border-border">
                  <span className="text-[11px] text-muted">
                    Active {formatDate(client.last_activity_at)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(client)}
                      className="rounded px-2 py-1 text-[11px] font-medium text-brand hover:bg-brand-soft"
                    >
                      View / Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(client)}
                      className="rounded p-1 text-muted hover:bg-rose-50 hover:text-rose-600"
                      title="Delete client"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border border-border bg-surface">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-workspace text-left text-[11px] font-semibold uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-2.5">Client</th>
                <th className="px-4 py-2.5">Assigned Adviser</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Checklist Completion</th>
                <th className="px-4 py-2.5">Last Activity</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredClients.map((client) => {
                const adviserId = clientAdviserMap.get(client.id)
                const adviser = adviserId ? adviserMap.get(adviserId) : null
                return (
                  <tr key={client.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-2.5">
                      <p className="font-semibold text-body">{client.full_name}</p>
                      <p className="text-[11px] text-muted">{client.email}</p>
                    </td>
                    <td className="px-4 py-2.5 text-body">
                      {adviser ? adviser.full_name || adviser.role : 'Unassigned'}
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={client.status} />
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-20 rounded-sm bg-surface-alt overflow-hidden">
                          <div
                            className="h-full bg-teal-600"
                            style={{ width: `${Math.min(100, Math.max(0, client.completion || 0))}%` }}
                          />
                        </div>
                        <span className="font-medium text-body tabular-nums">
                          {client.completion || 0}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-muted">
                      {formatDate(client.last_activity_at)}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(client)}
                          className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-brand hover:bg-brand-soft"
                        >
                          <Pencil className="h-3 w-3" /> Details
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(client)}
                          className="rounded p-1 text-muted hover:bg-rose-50 hover:text-rose-600"
                          title="Delete client"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-md bg-surface p-5 shadow-lg border border-border">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-border">
              <h2 className="text-sm font-semibold text-body">
                {editingClient ? 'Edit Client Profile' : 'Add New Client'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded p-1 text-muted hover:bg-surface-alt hover:text-body"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {formError && (
              <div className="mb-3 rounded-md border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-body mb-1">Full Name</label>
                <input
                  required
                  type="text"
                  value={form.full_name}
                  onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
                  className="w-full rounded-md border border-border-strong px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-body mb-1">Email</label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full rounded-md border border-border-strong px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-body mb-1">Phone</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  className="w-full rounded-md border border-border-strong px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-body mb-1">
                  Assigned Adviser
                </label>
                <select
                  required
                  value={form.adviser_id}
                  onChange={(e) => setForm((f) => ({ ...f, adviser_id: e.target.value }))}
                  className="w-full rounded-md border border-border-strong px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
                >
                  <option value="">Select adviser...</option>
                  {advisers.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.full_name || a.id.slice(0, 8)} ({a.role})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-body hover:bg-workspace"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-md bg-brand px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-dark disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete client profile"
        recordLabel={pendingDelete ? `${pendingDelete.full_name} (${pendingDelete.email})` : ''}
        description="This will remove the client's assignments, responses, and submissions."
        confirmLabel="Delete Client"
        loading={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={() => {
          setPendingDelete(null)
          setDeleteError(null)
        }}
      />
    </div>
  )
}
