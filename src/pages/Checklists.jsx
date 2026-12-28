import { useEffect, useState } from 'react'
import {
  ClipboardList,
  Plus,
  Pencil,
  Eye,
  EyeOff,
  X,
  AlertCircle,
  Download,
  ListChecks,
  CheckCircle2,
  Lock,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { formatDate } from '../lib/formatters'
import { CHECKLIST_SECTIONS, IMPORTANT_DISCLOSURE_TEXT } from '../data/checklistSections'
import EmptyState from '../components/EmptyState'

export default function Checklists() {
  const [sections, setSections] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)
  const [loadingTemplate, setLoadingTemplate] = useState(false)

  const [viewingSection, setViewingSection] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({
    section_number: 1,
    title: '',
    is_published: true,
    form_schema: '[]',
  })
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)

  const loadSections = async () => {
    setLoading(true)
    setError(null)
    const { data, error: fetchErr } = await supabase
      .from('financial_checklist_sections')
      .select('id, section_number, title, form_schema, is_published, created_at, updated_at')
      .order('section_number', { ascending: true })
    if (fetchErr) {
      setError(fetchErr.message)
    } else {
      setSections(data ?? [])
    }
    setLoading(false)
  }

  useEffect(() => {
    loadSections()
  }, [])

  // Non-destructive loader: only inserts sections that do NOT already exist.
  // Never overwrites or deletes existing published/custom sections.
  const handleLoadMissingTemplates = async () => {
    setError(null)
    setNotice(null)
    const existingNumbers = new Set(sections.map((s) => Number(s.section_number)))
    const missing = CHECKLIST_SECTIONS.filter((t) => !existingNumbers.has(t.section_number))

    if (missing.length === 0) {
      setNotice(
        'All 12 section numbers already exist in Supabase. No existing configurations were modified.'
      )
      return
    }

    const confirmed = window.confirm(
      `Found ${missing.length} missing checklist section(s) (numbers: ${missing
        .map((m) => m.section_number)
        .join(', ')}). Insert only the missing sections without modifying existing ones?`
    )
    if (!confirmed) return

    setLoadingTemplate(true)
    try {
      const payload = missing.map((m) => ({
        section_number: m.section_number,
        title: m.title,
        is_published: m.is_published,
        form_schema: m.form_schema,
      }))
      const { error: insErr } = await supabase
        .from('financial_checklist_sections')
        .insert(payload)
      if (insErr) throw insErr
      setNotice(
        `Added ${missing.length} missing section(s). Existing sections were left untouched.`
      )
      await loadSections()
    } catch (err) {
      setError(err.message || 'Failed to load official checklist template.')
    } finally {
      setLoadingTemplate(false)
    }
  }

  const openCreate = () => {
    const used = new Set(sections.map((s) => s.section_number))
    let nextNum = 1
    while (used.has(nextNum) && nextNum <= 12) nextNum += 1
    setEditing(null)
    setForm({
      section_number: Math.min(nextNum, 12),
      title: '',
      is_published: true,
      form_schema: '[]',
    })
    setFormError(null)
    setModalOpen(true)
  }

  const openEdit = (section) => {
    setEditing(section)
    setForm({
      section_number: section.section_number,
      title: section.title,
      is_published: section.is_published,
      form_schema: JSON.stringify(section.form_schema ?? [], null, 2),
    })
    setFormError(null)
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setFormError(null)
    let parsedSchema
    try {
      parsedSchema = JSON.parse(form.form_schema)
      if (!Array.isArray(parsedSchema)) {
        throw new Error('form_schema must be a JSON array.')
      }
    } catch (err) {
      setFormError(`Invalid form_schema JSON: ${err.message}`)
      return
    }

    setSaving(true)
    try {
      const payload = {
        section_number: Number(form.section_number),
        title: form.title.trim(),
        is_published: Boolean(form.is_published),
        form_schema: parsedSchema,
      }
      if (editing) {
        const { error: updErr } = await supabase
          .from('financial_checklist_sections')
          .update(payload)
          .eq('id', editing.id)
        if (updErr) throw updErr
      } else {
        const { error: insErr } = await supabase
          .from('financial_checklist_sections')
          .insert(payload)
        if (insErr) throw insErr
      }
      setModalOpen(false)
      await loadSections()
    } catch (err) {
      setFormError(err.message || 'Failed to save checklist section.')
    } finally {
      setSaving(false)
    }
  }

  const togglePublished = async (section) => {
    setError(null)
    const { error: updErr } = await supabase
      .from('financial_checklist_sections')
      .update({ is_published: !section.is_published })
      .eq('id', section.id)
    if (updErr) {
      setError(updErr.message)
      return
    }
    await loadSections()
  }

  const publishedCount = sections.filter((s) => s.is_published).length
  const officialTemplateMatch = (sectionNumber) =>
    CHECKLIST_SECTIONS.find((t) => t.section_number === Number(sectionNumber)) ?? null

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#006b5e]">
            Questionnaire Configuration
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0d2c26]">
            Financial Checklists
          </h1>
          <p className="mt-1 text-sm text-[#71827c]">
            {sections.length} of 12 sections configured ({publishedCount} published) in{' '}
            <code className="bg-[#ebeff5] px-1.5 py-0.5 rounded text-[11px] text-[#263a35]">
              financial_checklist_sections
            </code>
            .
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleLoadMissingTemplates}
            disabled={loadingTemplate || loading}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition"
            title="Safely inserts only missing sections (never overwrites existing ones)"
          >
            <Download className="h-3.5 w-3.5" />
            {loadingTemplate ? 'Loading...' : 'Load Missing Official Sections'}
          </button>
          <button
            type="button"
            onClick={openCreate}
            disabled={sections.length >= 12}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0d2c26] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#155b50] disabled:opacity-50 transition"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Section
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{notice}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-md border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
          Loading checklist sections...
        </div>
      ) : sections.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No checklist sections configured"
          description="Use 'Load Missing Official Sections' to safely initialize all 12 official Fintelyx checklist sections."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {sections.map((section) => {
            const fields = Array.isArray(section.form_schema) ? section.form_schema : []
            return (
              <div
                key={section.id}
                className="rounded-md border border-slate-200 bg-white p-4 hover:border-teal-500/50 transition flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="inline-flex items-center rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                      Section {section.section_number}
                    </span>
                    <span
                      className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium border ${
                        section.is_published
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      {section.is_published ? 'Published' : 'Hidden'}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900">{section.title}</h3>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {fields.length} field(s) · Updated {formatDate(section.updated_at)}
                  </p>
                </div>
                <div className="flex items-center justify-end gap-1.5 pt-2.5 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setViewingSection(section)}
                    className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-teal-700 hover:bg-teal-50"
                  >
                    <ListChecks className="h-3 w-3" /> Fields
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePublished(section)}
                    className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
                  >
                    {section.is_published ? (
                      <>
                        <EyeOff className="h-3 w-3" /> Unpublish
                      </>
                    ) : (
                      <>
                        <Eye className="h-3 w-3" /> Publish
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(section)}
                    className="inline-flex items-center gap-1 rounded bg-[#0d2c26] px-2 py-1 text-[11px] font-medium text-white hover:bg-[#155b50]"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Visual Field & Options Viewer Modal */}
      {viewingSection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-3xl rounded-md bg-white p-5 shadow-lg border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Section {viewingSection.section_number}: {viewingSection.title}
                </h2>
                <p className="text-[11px] text-slate-500">
                  Visual field and predefined option definitions
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingSection(null)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {officialTemplateMatch(viewingSection.section_number)?.reference_notes && (
              <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 space-y-1">
                <p className="font-semibold">Reference Benchmarks (Non-advisory)</p>
                {officialTemplateMatch(viewingSection.section_number).reference_notes.map(
                  (note, i) => (
                    <p key={i}>• {note}</p>
                  )
                )}
              </div>
            )}

            {Number(viewingSection.section_number) === 12 && (
              <div className="mb-4 rounded-md border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                <p className="font-semibold text-slate-900 mb-1.5">Official Disclosure Text</p>
                {IMPORTANT_DISCLOSURE_TEXT}
              </div>
            )}

            {Array.isArray(viewingSection.form_schema) && viewingSection.form_schema.length > 0 ? (
              <div className="overflow-x-auto rounded-md border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-xs">
                  <thead className="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-3 py-2">Field Label</th>
                      <th className="px-3 py-2">Key</th>
                      <th className="px-3 py-2">Type</th>
                      <th className="px-3 py-2">Options / Flags</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {viewingSection.form_schema.map((field, idx) => (
                      <tr key={field.key || idx} className="hover:bg-slate-50/70">
                        <td className="px-3 py-2 font-medium text-slate-900">
                          <span className="inline-flex items-center gap-1.5">
                            {field.label || field.name || '—'}
                            {field.required && <span className="text-rose-500">*</span>}
                            {field.sensitive && (
                              <Lock
                                className="h-3 w-3 text-amber-600"
                                title="Sensitive field (masked in review)"
                              />
                            )}
                          </span>
                        </td>
                        <td className="px-3 py-2 font-mono text-[11px] text-slate-500">
                          {field.key || '—'}
                        </td>
                        <td className="px-3 py-2 text-slate-600">{field.type || 'text'}</td>
                        <td className="px-3 py-2 text-[11px] text-slate-600">
                          {Array.isArray(field.options) && field.options.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {field.options.map((opt) => (
                                <span
                                  key={opt}
                                  className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700"
                                >
                                  {opt}
                                </span>
                              ))}
                            </div>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-6 text-center">
                No fields are defined in this section&apos;s <code className="bg-slate-100 px-1 rounded">form_schema</code> yet.
              </p>
            )}

            <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setViewingSection(null)}
                className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = viewingSection
                  setViewingSection(null)
                  openEdit(target)
                }}
                className="rounded-md bg-[#0d2c26] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#155b50]"
              >
                Edit JSON Schema
              </button>
            </div>
          </div>
        </div>
      )}

      {/* JSON Schema Editor Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-xl rounded-md bg-white p-5 shadow-lg border border-slate-200">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-900">
                {editing ? `Edit Section ${editing.section_number}` : 'New Checklist Section'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100"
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
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">
                    Number (1–12)
                  </label>
                  <input
                    required
                    type="number"
                    min={1}
                    max={12}
                    value={form.section_number}
                    onChange={(e) => setForm((f) => ({ ...f, section_number: e.target.value }))}
                    className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">Title</label>
                  <input
                    required
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm((f) => ({ ...f, is_published: e.target.checked }))}
                  className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                Published to clients and advisers
              </label>
              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">
                  Form Schema (JSON array)
                </label>
                <textarea
                  rows={8}
                  value={form.form_schema}
                  onChange={(e) => setForm((f) => ({ ...f, form_schema: e.target.value }))}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-[11px] focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-md bg-[#0d2c26] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#155b50] disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Section'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
