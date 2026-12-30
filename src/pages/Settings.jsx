import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  LogOut,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  UserPlus,
  UserRound,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import StatusBadge from '../components/StatusBadge'
import ConfirmDialog from '../components/ConfirmDialog'

export default function Settings() {
  const { user, profile, refreshProfile, signOut } = useAuth()
  const { density, setDensity, dateFormat, setDateFormat } = useTheme()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState(profile?.full_name || '')
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState(null)

  const [advisers, setAdvisers] = useState([])
  const [advForm, setAdvForm] = useState({ full_name: '', email: '', phone: '' })
  const [advSaving, setAdvSaving] = useState(false)
  const [advStatus, setAdvStatus] = useState(null)
  const [editingAdvId, setEditingAdvId] = useState(null)
  const [editAdvForm, setEditAdvForm] = useState({ full_name: '', email: '', phone: '' })
  const [pendingDeleteAdv, setPendingDeleteAdv] = useState(null)
  const [deletingAdv, setDeletingAdv] = useState(false)
  const [deleteAdvError, setDeleteAdvError] = useState(null)

  const loadAdvisers = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, email, phone, role, adviser_code, is_active, created_at')
      .eq('role', 'adviser')
      .order('created_at', { ascending: true })
    if (!error) {
      setAdvisers(data ?? [])
    }
  }

  useEffect(() => {
    loadAdvisers()
  }, [])

  const generateNextAdviserCode = (list) => {
    let maxNum = 0
    for (const a of list) {
      const m = String(a.adviser_code || '').match(/ADV-(\d+)/i)
      if (m) maxNum = Math.max(maxNum, Number(m[1]))
    }
    return `ADV-${String(Math.max(maxNum + 1, list.length + 1)).padStart(4, '0')}`
  }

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
    if (advisers.some((a) => (a.email || '').toLowerCase() === email)) {
      setAdvStatus({ type: 'error', message: 'An adviser with this email already exists.' })
      return
    }

    setAdvSaving(true)
    try {
      const adviser_code = generateNextAdviserCode(advisers)
      const { error } = await supabase.from('profiles').insert({
        full_name: name,
        email,
        phone,
        role: 'adviser',
        adviser_code,
        is_active: true,
      })
      if (error) throw error
      setAdvForm({ full_name: '', email: '', phone: '' })
      setAdvStatus({ type: 'success', message: `Added ${name} (${adviser_code}).` })
      await loadAdvisers()
    } catch (err) {
      setAdvStatus({ type: 'error', message: err.message || 'Could not add adviser.' })
    } finally {
      setAdvSaving(false)
    }
  }

  const toggleAdviserActive = async (adv) => {
    const nextActive = adv.is_active === false
    const { error } = await supabase
      .from('profiles')
      .update({ is_active: nextActive })
      .eq('id', adv.id)
    if (!error) {
      await loadAdvisers()
    }
  }

  const startEditAdviser = (adv) => {
    setAdvStatus(null)
    setEditingAdvId(adv.id)
    setEditAdvForm({
      full_name: adv.full_name || '',
      email: adv.email || '',
      phone: adv.phone || '',
    })
  }

  const saveEditAdviser = async (e) => {
    e.preventDefault()
    if (!editingAdvId) return
    setAdvStatus(null)
    const name = editAdvForm.full_name.trim()
    const email = editAdvForm.email.trim().toLowerCase()
    const phone = editAdvForm.phone.trim()

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setAdvStatus({ type: 'error', message: 'Enter a valid adviser name and email address.' })
      return
    }
    if (advisers.some((a) => a.id !== editingAdvId && (a.email || '').toLowerCase() === email)) {
      setAdvStatus({ type: 'error', message: 'Another adviser already uses this email address.' })
      return
    }

    setAdvSaving(true)
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: name, email, phone })
      .eq('id', editingAdvId)
    setAdvSaving(false)
    if (error) {
      setAdvStatus({ type: 'error', message: error.message || 'Could not update adviser.' })
      return
    }
    setEditingAdvId(null)
    setAdvStatus({ type: 'success', message: `Updated ${name}.` })
    await loadAdvisers()
  }

  const confirmDeleteAdviser = async () => {
    if (!pendingDeleteAdv || deletingAdv) return
    setDeletingAdv(true)
    setDeleteAdvError(null)
    setAdvStatus(null)
    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', pendingDeleteAdv.id)
        .eq('role', 'adviser')
      if (error) throw error
      const deletedName = pendingDeleteAdv.full_name || 'adviser'
      if (editingAdvId === pendingDeleteAdv.id) {
        setEditingAdvId(null)
      }
      setPendingDeleteAdv(null)
      setAdvStatus({
        type: 'success',
        message: `Deleted ${deletedName} and removed their adviser-client assignments. Client records were preserved.`,
      })
      await loadAdvisers()
    } catch (err) {
      setDeleteAdvError(err.message || 'Could not delete adviser.')
    } finally {
      setDeletingAdv(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!user) return
    setSaving(true)
    setStatus(null)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: fullName.trim() })
        .eq('id', user.id)
      if (error) throw error
      await refreshProfile()
      setStatus({ type: 'success', message: 'Profile updated successfully.' })
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Failed to update profile.' })
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  const initials = (profile?.full_name || user?.email || 'A')
    .split(/[\s.@]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
          Workspace Preferences
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-body">Settings</h1>
        <p className="mt-1 text-sm text-muted">
          Configure appearance, profile details, display density, and your active session.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-5">
          {/* Profile */}
          <section className="rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] space-y-5">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand text-sm font-bold text-white">
                  {initials}
                </div>
                <div>
                  <p className="text-sm font-bold text-body">Profile</p>
                  <p className="text-xs text-muted">{user?.email}</p>
                </div>
              </div>
              <StatusBadge status={profile?.role || 'admin'} />
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-body mb-1.5">
                  <UserRound className="h-3.5 w-3.5 text-accent" />
                  Display Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-lg border border-border bg-workspace px-3.5 py-2.5 text-sm text-body focus:border-brand focus:bg-surface focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-body mb-1.5">Email</label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full rounded-lg border border-border bg-workspace px-3.5 py-2.5 text-sm text-muted cursor-not-allowed"
                />
              </div>

              {status && (
                <div
                  className={`flex items-center gap-2 rounded-lg p-3 text-xs font-medium ${
                    status.type === 'success'
                      ? 'bg-success-soft text-success border border-success/20'
                      : 'bg-danger-soft text-danger border border-danger/20'
                  }`}
                >
                  {status.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" />
                  )}
                  <span>{status.message}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-60 transition cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </section>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-5 space-y-5">
          {/* C. Display Preferences */}
          <section className="rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] space-y-4">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <SlidersHorizontal className="h-4 w-4 text-brand" />
              <h2 className="text-sm font-bold text-body">Display Preferences</h2>
            </div>

            <div>
              <label className="block text-xs font-semibold text-body mb-2">
                Table Density
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {['comfortable', 'compact'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setDensity(opt)}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold capitalize transition cursor-pointer ${
                      density === opt
                        ? 'border-brand bg-brand-soft text-brand'
                        : 'border-border bg-surface text-muted hover:border-accent'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-body mb-1.5">
                Date &amp; Time Format
              </label>
              <select
                value={dateFormat}
                onChange={(e) => setDateFormat(e.target.value)}
                className="w-full rounded-lg border border-border bg-workspace px-3 py-2 text-xs font-medium text-body focus:border-brand focus:outline-none"
              >
                <option value="medium">Standard (27 Dec 2026, 19:50)</option>
                <option value="short">Compact (27/12/2026 19:50)</option>
                <option value="full">Detailed (Sunday, 27 December 2026)</option>
              </select>
            </div>
          </section>

          {/* D. Session */}
          <section className="rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] space-y-4">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <ShieldCheck className="h-4 w-4 text-brand" />
              <h2 className="text-sm font-bold text-body">Session</h2>
            </div>

            <div className="rounded-lg bg-workspace border border-border p-3.5 text-xs space-y-1">
              <p className="font-semibold text-body">
                {import.meta.env.VITE_DEMO_MODE === 'true'
                  ? 'Demo Mode Active'
                  : 'Local Workspace Session'}
              </p>
              <p className="text-muted">
                All data and session preferences are stored locally in your browser.
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-danger/25 bg-danger-soft px-4 py-2.5 text-xs font-semibold text-danger hover:opacity-90 transition cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </section>
        </div>
      </div>

      {/* E. Adviser Management */}
      <section className="rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] space-y-5">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <UserPlus className="h-4 w-4 text-brand" />
          <div>
            <h2 className="text-sm font-bold text-body">Adviser Management</h2>
            <p className="text-xs text-muted">
              Add advisers with auto-generated ADV codes and manage Active / Inactive status.
            </p>
          </div>
        </div>

        <form onSubmit={handleAddAdviser} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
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
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-60 transition cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              {advSaving ? 'Adding...' : 'Add Adviser'}
            </button>
          </div>
        </form>

        {advStatus && (
          <div
            className={`flex items-center gap-2 rounded-lg p-3 text-xs font-medium ${
              advStatus.type === 'success'
                ? 'bg-success-soft text-success border border-success/20'
                : 'bg-danger-soft text-danger border border-danger/20'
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

        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="min-w-full divide-y divide-border text-xs">
            <thead className="bg-workspace text-left text-[11px] font-semibold uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-2.5">Adviser ID</th>
                <th className="px-4 py-2.5">Name</th>
                <th className="px-4 py-2.5">Email</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {advisers.map((adv, idx) => {
                const code = adv.adviser_code || `ADV-${String(idx + 1).padStart(4, '0')}`
                const isActive = adv.is_active !== false
                return (
                  <tr key={adv.id} className="hover:bg-workspace/60">
                    <td className="px-4 py-2.5 font-mono text-muted">{code}</td>
                    <td className="px-4 py-2.5 font-semibold text-body">{adv.full_name}</td>
                    <td className="px-4 py-2.5 text-muted">{adv.email || '—'}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-flex rounded px-2 py-0.5 text-[11px] font-medium border ${
                          isActive
                            ? 'bg-success-soft text-success border-success/30'
                            : 'bg-surface-alt text-muted border-border'
                        }`}
                      >
                        {isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEditAdviser(adv)}
                          className="rounded border border-border px-2.5 py-1 text-[11px] font-medium text-brand hover:bg-brand-soft cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleAdviserActive(adv)}
                          className="rounded border border-border px-2.5 py-1 text-[11px] font-medium text-body hover:bg-surface-alt cursor-pointer"
                        >
                          {isActive ? 'Set Inactive' : 'Set Active'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteAdvError(null)
                            setPendingDeleteAdv(adv)
                          }}
                          className="rounded border border-danger/25 px-2.5 py-1 text-[11px] font-medium text-danger hover:bg-danger-soft cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {advisers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-muted">
                    No advisers have been added yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {editingAdvId && (
          <form
            onSubmit={saveEditAdviser}
            className="rounded-lg border border-border bg-workspace p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <div className="md:col-span-4">
              <label className="block text-xs font-semibold text-body mb-1">Edit Full Name</label>
              <input
                type="text"
                required
                value={editAdvForm.full_name}
                onChange={(e) => setEditAdvForm((f) => ({ ...f, full_name: e.target.value }))}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs text-body focus:border-brand focus:outline-none"
              />
            </div>
            <div className="md:col-span-4">
              <label className="block text-xs font-semibold text-body mb-1">Edit Email</label>
              <input
                type="email"
                required
                value={editAdvForm.email}
                onChange={(e) => setEditAdvForm((f) => ({ ...f, email: e.target.value }))}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs text-body focus:border-brand focus:outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-body mb-1">Phone</label>
              <input
                type="tel"
                value={editAdvForm.phone}
                onChange={(e) => setEditAdvForm((f) => ({ ...f, phone: e.target.value }))}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs text-body focus:border-brand focus:outline-none"
              />
            </div>
            <div className="md:col-span-2 flex gap-1.5">
              <button
                type="submit"
                disabled={advSaving}
                className="flex-1 rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-60 cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditingAdvId(null)}
                className="rounded-lg border border-border bg-surface px-2.5 py-2 text-xs font-medium text-body hover:bg-surface-alt cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(pendingDeleteAdv)}
        title="Delete adviser"
        recordLabel={
          pendingDeleteAdv
            ? `${pendingDeleteAdv.full_name}${pendingDeleteAdv.email ? ` (${pendingDeleteAdv.email})` : ''}`
            : ''
        }
        description="This will remove the adviser profile and their adviser-client assignments. Assigned clients, responses, submission history, and activity logs will be preserved."
        confirmLabel="Delete Adviser"
        loading={deletingAdv}
        error={deleteAdvError}
        onConfirm={confirmDeleteAdviser}
        onCancel={() => {
          setPendingDeleteAdv(null)
          setDeleteAdvError(null)
        }}
      />
    </div>
  )
}
