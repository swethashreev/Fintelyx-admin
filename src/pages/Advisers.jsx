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
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold tracking-tight text-slate-900">
          Adviser Management
        </h1>
        <p className="text-xs text-slate-500">
          Directory of accounts in <code className="bg-slate-200/70 px-1 rounded text-[11px]">profiles</code> with live client assignment counts.
        </p>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-md border border-slate-200 bg-white p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
              Advisers
            </p>
            <p className="text-xl font-bold text-slate-900 mt-1 tabular-nums">{totalAdvisers}</p>
          </div>
          <span className="rounded bg-sky-50 p-2 text-sky-700">
            <UserCheck className="h-4 w-4" />
          </span>
        </div>
        <div className="rounded-md border border-slate-200 bg-white p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
              Administrators
            </p>
            <p className="text-xl font-bold text-slate-900 mt-1 tabular-nums">{totalAdmins}</p>
          </div>
          <span className="rounded bg-teal-50 p-2 text-teal-700">
            <Shield className="h-4 w-4" />
          </span>
        </div>
        <div className="rounded-md border border-slate-200 bg-white p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
              Total Assignments
            </p>
            <p className="text-xl font-bold text-slate-900 mt-1 tabular-nums">
              {assignments.length}
            </p>
          </div>
          <span className="rounded bg-emerald-50 p-2 text-emerald-700">
            <Users className="h-4 w-4" />
          </span>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Toolbar */}
      <div className="rounded-md border border-slate-200 bg-white p-3 flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or user ID..."
            className="w-full rounded-md border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs focus:border-teal-600 focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-teal-600 focus:outline-none"
        >
          <option value="adviser">Advisers only</option>
          <option value="admin">Admins only</option>
          <option value="client">Clients only</option>
          <option value="all">All roles</option>
        </select>
      </div>

      {loading ? (
        <div className="rounded-md border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
          Loading profiles...
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={UserCheck}
          title="No matching users"
          description="No profiles matched the selected role or search filter."
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Name</th>
                <th className="px-4 py-2.5">User ID</th>
                <th className="px-4 py-2.5">Role</th>
                <th className="px-4 py-2.5">Assigned Clients</th>
                <th className="px-4 py-2.5">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((person) => (
                <tr key={person.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-2.5 font-semibold text-slate-900">
                    {person.full_name || 'Unnamed User'}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-slate-500">
                    {shortId(person.id)}…
                  </td>
                  <td className="px-4 py-2.5">
                    <StatusBadge status={person.role} />
                  </td>
                  <td className="px-4 py-2.5 font-medium text-slate-700 tabular-nums">
                    {assignmentCounts[person.id] || 0}
                  </td>
                  <td className="px-4 py-2.5 text-slate-500">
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
