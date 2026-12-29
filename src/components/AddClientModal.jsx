import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { validateClientForm } from '../lib/validation'

export default function AddClientModal({ open, onClose, onSaved }) {
  const [advisers, setAdvisers] = useState([])
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    adviser_id: '',
  })
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState(null)

  useEffect(() => {
    if (!open) return
    let active = true
    setFormError(null)
    setForm({ full_name: '', email: '', phone: '', adviser_id: '' })

    supabase
      .from('profiles')
      .select('id, full_name, role')
      .in('role', ['admin', 'adviser'])
      .order('full_name', { ascending: true })
      .then(({ data, error }) => {
        if (!active) return
        if (error) {
          setFormError(error.message)
          return
        }
        const list = data ?? []
        setAdvisers(list)
        if (list.length > 0) {
          setForm((f) => ({ ...f, adviser_id: list[0].id }))
        }
      })

    return () => {
      active = false
    }
  }, [open])

  if (!open) return null

  const handleSave = async (e) => {
    e.preventDefault()
    setFormError(null)
    const validation = validateClientForm(form)
    if (!validation.valid) {
      setFormError(validation.error)
      return
    }
    setSaving(true)
    try {
      const { error: rpcError } = await supabase.rpc('save_client_profile', {
        p_client_id: null,
        p_full_name: validation.normalized.full_name,
        p_email: validation.normalized.email,
        p_phone: validation.normalized.phone,
        p_adviser_id: form.adviser_id,
      })
      if (rpcError) throw rpcError
      if (onSaved) await onSaved()
      onClose()
    } catch (err) {
      setFormError(err.message || 'Failed to save client profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md rounded-md bg-surface p-5 shadow-lg border border-border">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-border">
          <h2 className="text-sm font-semibold text-body">Add New Client</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-muted hover:bg-surface-alt hover:text-body"
            aria-label="Close modal"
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
              autoComplete="name"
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
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full rounded-md border border-border-strong px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-body mb-1">Phone</label>
            <input
              type="tel"
              autoComplete="tel"
              placeholder="+91 98000 00000"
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
              onClick={onClose}
              className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-body hover:bg-workspace"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-[#0d2b26] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#155b50] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Client'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
