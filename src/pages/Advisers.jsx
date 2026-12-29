import { useEffect, useMemo, useState } from 'react'
import { UserCheck, Search, AlertCircle, Users, Shield, Plus, X, CheckCircle2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { formatDate, shortId } from '../lib/formatters'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'

export default function Advisers() {
  const [profiles, setProfiles] = useState([])
  const [assignments, setAssignments] = useState([])
  const [roleFilter, setRoleFilter] = useState('adviser')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [addOpen, setAddOpen] = useState(false)
  const [advForm, setAdvForm] = useState({ full_name: '', email: '', phone: '' })
  const [advSaving, setAdvSaving] = useState(false)
  const [advStatus, setAdvStatus] = useState(null)

  const loadProfiles = async () => {
    setLoading(true)
    setError(null)
    try {
      const [profilesRes, assignmentsRes] = await Promise.all([
        supabase
          .from('profiles')
          .select('id, full_name, email, phone, role, adviser_code, is_active, created_at, updated_at')
          .order('created_at', { ascending: false }),
        supabase.from('adviser_client_assignments').select('adviser_id, client_id'),
      ])
      const firstErr = profilesRes.error || assignmentsRes.error
      if (firstErr) throw firstErr
      setProfiles(profilesRes.data ?? [])
      setAssignments(assignmentsRes.data ?? [])
    } catch (err) {
      setError(err.message || 'Failed to load profiles.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProfiles()
  }, [])

  const handleAddAdviser = async (e) => {
    e.preventDefault()
    setAdvStatus(null)
    const name = advForm.full_name.trim()
    const email = advForm.email.trim().toLowerCase()
    const phone = advForm.phone.trim()

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setAdvStatus({ type: 'error', message: 'Enter a valid adviser name and email address.' })
      return
    }
    const existingAdvisers = profiles.filter((p) => p.role === 'adviser')
    if (existingAdvisers.some((a) => (a.email || '').toLowerCase() === email)) {
      setAdvStatus({ type: 'error', message: 'An adviser with this email already exists.' })
      return
    }
    let maxNum = 0
    for (const a of existingAdvisers) {
      const m = String(a.adviser_code || '').match(/ADV-(\d+)/i)
      if (m) maxNum = Math.max(maxNum, Number(m[1]))
    }
    const adviser_code = `ADV-${String(Math.max(maxNum + 1, existingAdvisers.length + 1)).padStart(4, '0')}`

    setAdvSaving(true)
    const { error: insErr } = await supabase.from('profiles').insert({
      full_name: name,
      email,
      phone,
      role: 'adviser',
      adviser_code,
      is_active: true,
    })
    setAdvSaving(false)
    if (insErr) {
      setAdvStatus({ type: 'error', message: insErr.message || 'Could not add adviser.' })
      return
    }
    setAdvForm({ full_name: '', email: '', phone: '' })
    setAddOpen(false)
    setAdvStatus({ type: 'success', message: `Added ${name} (${adviser_code}).` })
    await loadProfiles()
  }

  const assignmentCounts = useMemo(() => {
    const counts = {}
    assignments.forEach((a) => {
      counts[a.adviser_id] = (counts[a.adviser_id] || 0) + 1
    })
    return counts
  }, [assignments])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return profiles.filter((p) => {
      const matchesRole = roleFilter === 'all' || p.role === roleFilter
      const matchesQuery =
        !q ||
        (p.full_name || '').toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      return matchesRole && matchesQuery
    })
  }, [profiles, roleFilter, search])

  const totalAdvisers = profiles.filter((p) => p.role === 'adviser').length
  const totalAdmins = profiles.filter((p) => p.role === 'admin').length

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#006b5e]">
            Advisory Team
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-body">
            Adviser Management
          </h1>
          <p className="mt-1 text-sm text-muted">
            Directory of team profiles and active client assignment counts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setAdvStatus(null)
            setAddOpen((v) => !v)
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white shadow-[var(--shadow-card)] hover:bg-brand-dark transition self-start sm:self-auto cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Adviser
        </button>
      </div>

      {advStatus && (
        <div
          className={`flex items-center gap-2 rounded-lg p-3 text-xs font-medium ${
            advStatus.type === 'success'
              ? 'bg-success-soft text-success border border-success/25'
              : 'bg-danger-soft text-danger border border-danger/25'
          }`}
        >
          {advStatus.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{advStatus.message}</span>
        </div>
      )}

      {addOpen && (
        <form
          onSubmit={handleAddAdviser}
          className="rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] space-y-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-body">New Adviser</h2>
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="rounded p-1 text-muted hover:bg-surface-alt hover:text-body cursor-pointer"
              aria-label="Close form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-4">
              <label className="block text-xs font-semibold text-body mb-1">Full Name</label>
              <input
                type="text"
                required
                placeholder="e.g., Meera Nair"
                value={advForm.full_name}
                onChange={(e) => setAdvForm((f) => ({ ...f, full_name: e.target.value }))}
                className="w-full rounded-lg border border-border bg-workspace px-3 py-2 text-xs text-body focus:border-brand focus:bg-surface focus:outline-none"
              />
            </div>
            <div className="md:col-span-4">
              <label className="block text-xs font-semibold text-body mb-1">Email Address</label>
              <input
                type="email"
                required
                placeholder="adviser@fintelyx.demo"
                value={advForm.email}
                onChange={(e) => setAdvForm((f) => ({ ...f, email: e.target.value }))}
                className="w-full rounded-lg border border-border bg-workspace px-3 py-2 text-xs text-body focus:border-brand focus:bg-surface focus:outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-body mb-1">Phone (optional)</label>
              <input
                type="tel"
                placeholder="+91 98000 00000"
                value={advForm.phone}
                onChange={(e) => setAdvForm((f) => ({ ...f, phone: e.target.value }))}
                className="w-full rounded-lg border border-border bg-workspace px-3 py-2 text-xs text-body focus:border-brand focus:bg-surface focus:outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={advSaving}
                className="w-full rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-60 cursor-pointer"
              >
                {advSaving ? 'Saving...' : 'Save Adviser'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Summary strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#dce8e3] bg-surface p-5 shadow-[var(--shadow-card)] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-muted uppercase tracking-wider">
              Advisers
            </p>
            <p className="text-3xl font-bold text-body mt-2 tabular-nums">{totalAdvisers}</p>
          </div>
          <span className="rounded-lg bg-[#e5f1ed] p-2.5 text-[#006b5e]">
            <UserCheck className="h-5 w-5" />
          </span>
        </div>
        <div className="rounded-xl border border-[#dce8e3] bg-surface p-5 shadow-[var(--shadow-card)] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-muted uppercase tracking-wider">
              Administrators
            </p>
            <p className="text-3xl font-bold text-body mt-2 tabular-nums">{totalAdmins}</p>
          </div>
          <span className="rounded-lg bg-[#e5f1ed] p-2.5 text-body">
            <Shield className="h-5 w-5" />
          </span>
        </div>
        <div className="rounded-xl border border-[#dce8e3] bg-surface p-5 shadow-[var(--shadow-card)] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-muted uppercase tracking-wider">
              Total Assignments
            </p>
            <p className="text-3xl font-bold text-body mt-2 tabular-nums">
              {assignments.length}
            </p>
          </div>
          <span className="rounded-lg bg-[#e5f1ed] p-2.5 text-[#006b5e]">
            <Users className="h-5 w-5" />
          </span>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-[#c53030]/25 bg-[#fdf2f2] px-4 py-3 text-xs text-[#c53030]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Toolbar */}
      <div className="rounded-xl border border-[#dce8e3] bg-surface p-4 shadow-[var(--shadow-card)] flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or user ID..."
            className="w-full rounded-lg border border-[#dce8e3] bg-workspace/60 pl-9 pr-3 py-2 text-xs text-body focus:border-[#006b5e] focus:bg-surface focus:outline-none"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-lg border border-[#dce8e3] bg-surface px-3 py-2 text-xs font-medium text-body focus:border-[#006b5e] focus:outline-none"
        >
          <option value="adviser">Advisers only</option>
          <option value="admin">Admins only</option>
          <option value="client">Clients only</option>
          <option value="all">All roles</option>
        </select>
      </div>

      {loading ? (
        <div className="rounded-xl border border-[#dce8e3] bg-surface p-12 text-center text-sm text-muted shadow-[var(--shadow-card)]">
          Loading profiles...
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={UserCheck}
          title="No matching users"
          description="No profiles matched the selected role or search filter."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#dce8e3] bg-surface shadow-[var(--shadow-card)]">
          <table className="min-w-full divide-y divide-[#dce8e3] text-xs">
            <thead className="bg-workspace text-left text-[11px] font-semibold uppercase tracking-wider text-muted">
              <tr>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">User ID</th>
                <th className="px-6 py-3">Role</th>
                <th className="px-6 py-3">Assigned Clients</th>
                <th className="px-6 py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#dce8e3]">
              {filtered.map((person, idx) => (
                <tr key={person.id} className="hover:bg-workspace/70 transition">
                  <td className="px-6 py-3.5 font-semibold text-body">
                    {person.full_name || 'Unnamed User'}
                  </td>
                  <td className="px-6 py-3.5 font-mono text-muted">
                    {person.adviser_code ||
                      (person.role === 'adviser'
                        ? `ADV-${String(idx + 1).padStart(4, '0')}`
                        : `${shortId(person.id)}…`)}
                  </td>
                  <td className="px-6 py-3.5">
                    <StatusBadge status={person.role} />
                  </td>
                  <td className="px-6 py-3.5 font-semibold text-body tabular-nums">
                    {assignmentCounts[person.id] || 0}
                  </td>
                  <td className="px-6 py-3.5 text-muted">
                    {formatDate(person.created_at)}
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
