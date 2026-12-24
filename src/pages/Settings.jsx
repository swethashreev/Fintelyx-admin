import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, CheckCircle2, AlertCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import StatusBadge from '../components/StatusBadge'

export default function Settings() {
  const { user, profile, refreshProfile, signOut } = useAuth()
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

  return (
    <div className="space-y-4 max-w-2xl">
      <div>
        <h1 className="text-lg font-semibold tracking-tight text-slate-900">Settings</h1>
        <p className="text-xs text-slate-500">Manage your administrator profile and session.</p>
      </div>

      <div className="rounded-md border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">{user?.email}</p>
            <p className="text-[11px] font-mono text-slate-500">{user?.id}</p>
          </div>
          <StatusBadge status={profile?.role || 'admin'} />
        </div>

        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="block text-[11px] font-medium text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
          </div>

          {status && (
            <div
              className={`flex items-center gap-2 rounded-md p-2.5 text-xs ${
                status.type === 'success'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}
            >
              {status.type === 'success' ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>{status.message}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-[#0b3b3c] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#0f4f50] disabled:opacity-60 transition"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      <div className="rounded-md border border-slate-200 bg-white p-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Sign Out</h2>
          <p className="text-xs text-slate-500">End your current admin session on this device.</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-md border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 transition shrink-0"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  )
}
