import { useEffect, useMemo, useState } from 'react'
import { UserCheck, Search, AlertCircle, Users, Shield } from 'lucide-react'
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

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const [profilesRes, assignmentsRes] = await Promise.all([
          supabase
            .from('profiles')
            .select('id, full_name, role, created_at, updated_at')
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
    load()
  }, [])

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
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#006b5e]">
          Advisory Team
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0d2c26]">
          Adviser Management
        </h1>
        <p className="mt-1 text-sm text-[#71827c]">
          Directory of team profiles and active client assignment counts.
        </p>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#dce8e3] bg-white p-5 shadow-[var(--shadow-card)] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-[#71827c] uppercase tracking-wider">
              Advisers
            </p>
            <p className="text-3xl font-bold text-[#0d2c26] mt-2 tabular-nums">{totalAdvisers}</p>
          </div>
          <span className="rounded-lg bg-[#e5f1ed] p-2.5 text-[#006b5e]">
            <UserCheck className="h-5 w-5" />
          </span>
        </div>
        <div className="rounded-xl border border-[#dce8e3] bg-white p-5 shadow-[var(--shadow-card)] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-[#71827c] uppercase tracking-wider">
              Administrators
            </p>
            <p className="text-3xl font-bold text-[#0d2c26] mt-2 tabular-nums">{totalAdmins}</p>
          </div>
          <span className="rounded-lg bg-[#e5f1ed] p-2.5 text-[#0d2c26]">
            <Shield className="h-5 w-5" />
          </span>
        </div>
        <div className="rounded-xl border border-[#dce8e3] bg-white p-5 shadow-[var(--shadow-card)] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-[#71827c] uppercase tracking-wider">
              Total Assignments
            </p>
            <p className="text-3xl font-bold text-[#0d2c26] mt-2 tabular-nums">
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
      <div className="rounded-xl border border-[#dce8e3] bg-white p-4 shadow-[var(--shadow-card)] flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#71827c] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or user ID..."
            className="w-full rounded-lg border border-[#dce8e3] bg-[#f7faf9]/60 pl-9 pr-3 py-2 text-xs text-[#263a35] focus:border-[#006b5e] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-lg border border-[#dce8e3] bg-white px-3 py-2 text-xs font-medium text-[#263a35] focus:border-[#006b5e] focus:outline-none"
        >
          <option value="adviser">Advisers only</option>
          <option value="admin">Admins only</option>
          <option value="client">Clients only</option>
          <option value="all">All roles</option>
        </select>
      </div>

      {loading ? (
        <div className="rounded-xl border border-[#dce8e3] bg-white p-12 text-center text-sm text-[#71827c] shadow-[var(--shadow-card)]">
          Loading profiles...
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={UserCheck}
          title="No matching users"
          description="No profiles matched the selected role or search filter."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#dce8e3] bg-white shadow-[var(--shadow-card)]">
          <table className="min-w-full divide-y divide-[#dce8e3] text-xs">
            <thead className="bg-[#f7faf9] text-left text-[11px] font-semibold uppercase tracking-wider text-[#71827c]">
              <tr>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">User ID</th>
                <th className="px-6 py-3">Role</th>
                <th className="px-6 py-3">Assigned Clients</th>
                <th className="px-6 py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#dce8e3]">
              {filtered.map((person) => (
                <tr key={person.id} className="hover:bg-[#f7faf9]/70 transition">
                  <td className="px-6 py-3.5 font-semibold text-[#0d2c26]">
                    {person.full_name || 'Unnamed User'}
                  </td>
                  <td className="px-6 py-3.5 font-mono text-[#71827c]">
                    {shortId(person.id)}…
                  </td>
                  <td className="px-6 py-3.5">
                    <StatusBadge status={person.role} />
                  </td>
                  <td className="px-6 py-3.5 font-semibold text-[#0d2c26] tabular-nums">
                    {assignmentCounts[person.id] || 0}
                  </td>
                  <td className="px-6 py-3.5 text-[#71827c]">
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
