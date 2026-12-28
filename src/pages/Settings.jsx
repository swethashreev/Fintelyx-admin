import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  LogOut,
  Moon,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  UserRound,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import StatusBadge from '../components/StatusBadge'

export default function Settings() {
  const { user, profile, refreshProfile, signOut } = useAuth()
  const { theme, setTheme, density, setDensity, dateFormat, setDateFormat } = useTheme()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState(profile?.full_name || '')
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState(null)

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
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-accent">
          Workspace Preferences
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-body">Settings</h1>
        <p className="mt-1 text-sm text-slate-muted">
          Configure appearance, profile details, display density, and your active session.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-5">
          {/* A. Appearance */}
          <section className="rounded-xl border border-warm-border bg-white p-6 shadow-[var(--shadow-card)] space-y-4">
            <div className="flex items-center gap-2 border-b border-warm-border pb-3">
              {theme === 'dark' ? (
                <Moon className="h-4 w-4 text-teal-accent" />
              ) : (
                <Sun className="h-4 w-4 text-navy" />
              )}
              <div>
                <h2 className="text-sm font-bold text-slate-body">Appearance</h2>
                <p className="text-xs text-slate-muted">
                  Applies across both the Admin and Client portals and persists on reload.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex items-center gap-3 rounded-lg border p-3.5 text-left transition cursor-pointer ${
                  theme === 'light'
                    ? 'border-navy bg-navy-soft text-navy'
                    : 'border-warm-border bg-white text-slate-body hover:border-teal-accent'
                }`}
              >
                <Sun className="h-4 w-4 shrink-0" />
                <div>
                  <p className="text-xs font-bold">Light Theme</p>
                  <p className="text-[11px] opacity-80">Mint-grey &amp; teal</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex items-center gap-3 rounded-lg border p-3.5 text-left transition cursor-pointer ${
                  theme === 'dark'
                    ? 'border-navy bg-navy-soft text-teal-accent'
                    : 'border-warm-border bg-white text-slate-body hover:border-teal-accent'
                }`}
              >
                <Moon className="h-4 w-4 shrink-0" />
                <div>
                  <p className="text-xs font-bold">Dark Theme</p>
                  <p className="text-[11px] opacity-80">Charcoal &amp; teal</p>
                </div>
              </button>
            </div>
          </section>

          {/* B. Profile */}
          <section className="rounded-xl border border-warm-border bg-white p-6 shadow-[var(--shadow-card)] space-y-5">
            <div className="flex items-center justify-between border-b border-warm-border pb-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-navy text-sm font-bold text-white">
                  {initials}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-body">Profile</p>
                  <p className="text-xs text-slate-muted">{user?.email}</p>
                </div>
              </div>
              <StatusBadge status={profile?.role || 'admin'} />
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-body mb-1.5">
                  <UserRound className="h-3.5 w-3.5 text-teal-accent" />
                  Display Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-lg border border-warm-border bg-ivory px-3.5 py-2.5 text-sm text-slate-body focus:border-navy focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-body mb-1.5">Email</label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full rounded-lg border border-warm-border bg-ivory px-3.5 py-2.5 text-sm text-slate-muted cursor-not-allowed"
                />
              </div>

              {status && (
                <div
                  className={`flex items-center gap-2 rounded-lg p-3 text-xs font-medium ${
                    status.type === 'success'
                      ? 'bg-emerald-soft text-emerald-deep border border-emerald-deep/20'
                      : 'bg-crimson-soft text-crimson-deep border border-crimson-deep/20'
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
                className="rounded-lg bg-navy px-5 py-2.5 text-xs font-semibold text-white hover:bg-navy-light disabled:opacity-60 transition cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </section>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-5 space-y-5">
          {/* C. Display Preferences */}
          <section className="rounded-xl border border-warm-border bg-white p-6 shadow-[var(--shadow-card)] space-y-4">
            <div className="flex items-center gap-2 border-b border-warm-border pb-3">
              <SlidersHorizontal className="h-4 w-4 text-navy" />
              <h2 className="text-sm font-bold text-slate-body">Display Preferences</h2>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-body mb-2">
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
                        ? 'border-navy bg-navy-soft text-navy'
                        : 'border-warm-border bg-white text-slate-muted hover:border-teal-accent'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-body mb-1.5">
                Date &amp; Time Format
              </label>
              <select
                value={dateFormat}
                onChange={(e) => setDateFormat(e.target.value)}
                className="w-full rounded-lg border border-warm-border bg-ivory px-3 py-2 text-xs font-medium text-slate-body focus:border-navy focus:outline-none"
              >
                <option value="medium">Standard (27 Dec 2026, 19:50)</option>
                <option value="short">Compact (27/12/2026 19:50)</option>
                <option value="full">Detailed (Sunday, 27 December 2026)</option>
              </select>
            </div>
          </section>

          {/* D. Session */}
          <section className="rounded-xl border border-warm-border bg-white p-6 shadow-[var(--shadow-card)] space-y-4">
            <div className="flex items-center gap-2 border-b border-warm-border pb-3">
              <ShieldCheck className="h-4 w-4 text-navy" />
              <h2 className="text-sm font-bold text-slate-body">Session</h2>
            </div>

            <div className="rounded-lg bg-ivory border border-warm-border p-3.5 text-xs space-y-1">
              <p className="font-semibold text-slate-body">Frontend-Only Prototype Mode</p>
              <p className="text-slate-muted">
                All data, sessions, and theme preferences are stored locally in your browser.
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-crimson-deep/25 bg-crimson-soft px-4 py-2.5 text-xs font-semibold text-crimson-deep hover:opacity-90 transition cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </section>
        </div>
      </div>
    </div>
  )
}
