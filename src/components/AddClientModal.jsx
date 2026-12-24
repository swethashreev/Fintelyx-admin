import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { supabase } from '../lib/supabase'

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
    setSaving(true)
    setFormError(null)
    try {
      const { error: rpcError } = await supabase.rpc('save_client_profile', {
        p_client_id: null,
        p_full_name: form.full_name,
        p_email: form.email,
        p_phone: form.phone,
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
      <div className="w-full max-w-md rounded-md bg-white p-5 shadow-lg border border-slate-200">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-900">Add New Client</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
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
            <label className="block text-[11px] font-medium text-slate-700 mb-1">Full Name</label>
            <input
              required
              type="text"
              value={form.full_name}
              onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
              className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-700 mb-1">Email</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-700 mb-1">Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-700 mb-1">
              Assigned Adviser
            </label>
            <select
              required
              value={form.adviser_id}
              onChange={(e) => setForm((f) => ({ ...f, adviser_id: e.target.value }))}
              className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            >
              <option value="">Select adviser...</option>
              {advisers.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.full_name || a.id.slice(0, 8)} ({a.role})
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-[#0b3b3c] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0f4f50] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Client'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
