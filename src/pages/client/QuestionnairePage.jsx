import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  CircleDashed,
  Clock3,
  Info,
  Save,
  ShieldAlert,
} from 'lucide-react'
import Button from '../../components/client/Button'
import Card from '../../components/client/Card'
import ClientLayout from '../../components/client/ClientLayout'
import ExcelMatrixTable from '../../components/client/ExcelMatrixTable'
import FormField from '../../components/client/FormField'
import ProgressBar from '../../components/client/ProgressBar'
import SectionIcon from '../../components/client/SectionIcon'
import StatusBadge from '../../components/client/StatusBadge'
import { useClientPortal } from '../../context/ClientPortalContext'
import {
  CHECKLIST_META_FIELDS,
  QUESTIONNAIRE_SECTIONS,
  formatCurrencyINR,
  getSectionById,
  isFieldVisible,
  validateSection,
} from '../../data/client/questionnaireSchema'

export default function QuestionnairePage() {
  const { sectionId } = useParams()
  const navigate = useNavigate()
  const {
    answers,
    submission,
    financialTotals,
    progressSummary,
    updateField,
    updateMetaField,
    updateTableCell,
    addTableRow,
    removeTableRow,
    saveSectionDraft,
    markSectionComplete,
  } = useClientPortal()

  const activeSection = getSectionById(sectionId) || QUESTIONNAIRE_SECTIONS[0]
  const currentIndex = QUESTIONNAIRE_SECTIONS.findIndex((s) => s.id === activeSection.id)
  const isFirst = currentIndex === 0
  const isLast = currentIndex === QUESTIONNAIRE_SECTIONS.length - 1

  const [errorsBySection, setErrorsBySection] = useState({})
  const [toastMessage, setToastMessage] = useState('')

  const errors = errorsBySection[activeSection.id] || {}

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [activeSection.id])

  useEffect(() => {
    if (!toastMessage) return undefined
    const timer = window.setTimeout(() => setToastMessage(''), 3200)
    return () => window.clearTimeout(timer)
  }, [toastMessage])

  const sectionAnswers = answers[activeSection.id] || {}
  const activeStatus =
    progressSummary.sectionStatuses[currentIndex]?.status || 'pending'

  const clearErrorKey = (key) => {
    if (!errors[key] && !errors._table) return
    setErrorsBySection((prev) => {
      const nextSectionErrors = { ...(prev[activeSection.id] || {}) }
      delete nextSectionErrors[key]
      if (activeSection.id === 'personal-profile') delete nextSectionErrors._table
      return { ...prev, [activeSection.id]: nextSectionErrors }
    })
  }

  const handleFieldChange = (fieldName, value) => {
    updateField(activeSection.id, fieldName, value)
    clearErrorKey(fieldName)
  }

  const handleCellChange = (rowId, columnKey, value) => {
    if (!activeSection.table) return
    updateTableCell(activeSection.id, activeSection.table.key, rowId, columnKey, value)
    clearErrorKey(`${rowId}.${columnKey}`)
  }

  const handleSaveDraft = () => {
    saveSectionDraft(activeSection.id)
    setToastMessage(`Draft saved for "${activeSection.shortTitle}".`)
  }

  const handleSaveAndExit = () => {
    saveSectionDraft(activeSection.id)
    navigate('/client/dashboard')
  }

  const handlePrevious = () => {
    if (isFirst) return
    saveSectionDraft(activeSection.id)
    setErrorsBySection((prev) => ({ ...prev, [activeSection.id]: {} }))
    navigate(`/client/questionnaire/${QUESTIONNAIRE_SECTIONS[currentIndex - 1].id}`)
  }

  const handleNext = () => {
    const validationErrors = validateSection(activeSection, sectionAnswers)
    if (Object.keys(validationErrors).length > 0) {
      setErrorsBySection((prev) => ({ ...prev, [activeSection.id]: validationErrors }))
      setToastMessage('')
      return
    }

    setErrorsBySection((prev) => ({ ...prev, [activeSection.id]: {} }))
    markSectionComplete(activeSection.id)

    if (isLast) {
      navigate('/client/review')
    } else {
      navigate(`/client/questionnaire/${QUESTIONNAIRE_SECTIONS[currentIndex + 1].id}`)
    }
  }

  const handleJumpToSection = (targetId) => {
    if (targetId === activeSection.id) return
    setErrorsBySection((prev) => ({ ...prev, [targetId]: {} }))
    navigate(`/client/questionnaire/${targetId}`)
  }

  const errorEntries = Object.entries(errors)
  const errorCount = errorEntries.length
  const visiblePrimaryFields = (activeSection.fields || []).filter((f) =>
    isFieldVisible(f, sectionAnswers)
  )
  const visibleTrailingFields = (activeSection.trailingFields || []).filter((f) =>
    isFieldVisible(f, sectionAnswers)
  )

  return (
    <ClientLayout
      pageTitle="Financial Planning Questionnaire"
      pageSubtitle={`Section ${activeSection.number} of ${QUESTIONNAIRE_SECTIONS.length} · ${activeSection.shortTitle}`}
      headerAction={
        <Button variant="secondary" size="sm" onClick={handleSaveAndExit}>
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          Save & Exit
        </Button>
      }
    >
      {/* Top compact progress strip */}
      <Card padding="p-4 sm:p-5" className="mb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-xs font-semibold text-gold-light tabular-nums">
              {activeSection.number}/{QUESTIONNAIRE_SECTIONS.length}
            </span>
            <div>
              <p className="text-sm font-semibold text-navy">
                Overall Progress: {progressSummary.percentage}% Complete
              </p>
              <p className="text-xs text-slate-muted">
                {progressSummary.completedCount} completed · {progressSummary.inProgressCount} in
                progress · {progressSummary.pendingCount} pending
              </p>
            </div>
          </div>

          <Button variant="ghost" size="sm" onClick={() => navigate('/client/review')}>
            Jump to Review
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
        <ProgressBar
          value={progressSummary.percentage}
          height="h-2"
          className="mt-3.5"
          label="Questionnaire overall completion"
        />

        {/* Mobile section selector */}
        <div className="mt-4 lg:hidden">
          <label htmlFor="mobile-section-select" className="sr-only">
            Jump to questionnaire section
          </label>
          <select
            id="mobile-section-select"
            value={activeSection.id}
            onChange={(e) => handleJumpToSection(e.target.value)}
            className="w-full rounded-xl border border-warm-border-strong bg-ivory px-3.5 py-2.5 text-sm font-medium text-navy focus:border-gold focus:outline-none"
          >
            {progressSummary.sectionStatuses.map(({ section, status }) => (
              <option key={section.id} value={section.id}>
                {section.number}. {section.shortTitle} (
                {status === 'completed'
                  ? 'Complete'
                  : status === 'in_progress'
                  ? 'In Progress'
                  : 'Pending'}
                )
              </option>
            ))}
          </select>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Desktop Left Stepper Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <Card
            padding="p-3"
            className="sticky top-22 max-h-[calc(100vh-7rem)] overflow-y-auto subtle-scroll"
          >
            <p className="px-3 pt-2 pb-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-dark">
              12 Sections
            </p>
            <ol className="space-y-1">
              {progressSummary.sectionStatuses.map(({ section, status }) => {
                const isActive = section.id === activeSection.id
                return (
                  <li key={section.id}>
                    <button
                      type="button"
                      onClick={() => handleJumpToSection(section.id)}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-navy text-white shadow-xs'
                          : 'text-slate-body hover:bg-ivory'
                      }`}
                    >
                      <span className="shrink-0">
                        {status === 'completed' ? (
                          <CheckCircle2
                            className={`h-4 w-4 ${
                              isActive ? 'text-emerald-300' : 'text-emerald-deep'
                            }`}
                            aria-hidden="true"
                          />
                        ) : status === 'in_progress' ? (
                          <Clock3
                            className={`h-4 w-4 ${
                              isActive ? 'text-gold-light' : 'text-amber-deep'
                            }`}
                            aria-hidden="true"
                          />
                        ) : (
                          <CircleDashed
                            className={`h-4 w-4 ${
                              isActive ? 'text-white/60' : 'text-slate-muted/70'
                            }`}
                            aria-hidden="true"
                          />
                        )}
                      </span>
                      <span className="min-w-0 flex-1 truncate font-medium">
                        {section.number}. {section.shortTitle}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </Card>
        </aside>

        {/* Main Active Section Form */}
        <div className="min-w-0 lg:col-span-9">
          {submission && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-gold/40 bg-gold-soft/60 px-4 py-3 text-xs leading-relaxed text-navy">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
              <span>
                Your demo questionnaire is already submitted ({submission.referenceId}). Editing is
                currently paused — return to the confirmation screen if you would like to reopen it.
              </span>
            </div>
          )}

          {/* Separate Prototype Disclaimer OUTSIDE Legal Disclosure wording on Sec 12 */}
          {activeSection.disclosureParagraphs && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-gold/40 bg-gold-soft/55 px-4 py-3 text-xs leading-relaxed text-navy">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
              <span>
                <strong>Prototype Notice (Outside Original Disclosure):</strong> This client portal
                runs locally in your browser using fictional demo data stored in{' '}
                <code className="rounded bg-white/80 px-1 py-0.5 text-[11px]">localStorage</code>.
                No information is transmitted to Fintelyx servers.
              </span>
            </div>
          )}

          <Card padding="p-5 sm:p-8">
            {/* Section Heading */}
            <div className="flex flex-col gap-3 border-b border-warm-border pb-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold/30 bg-gold-soft/60 text-gold-dark">
                  <SectionIcon name={activeSection.icon} className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-dark">
                    Section {activeSection.number} of {QUESTIONNAIRE_SECTIONS.length} · ~
                    {activeSection.estimatedMinutes} min
                  </p>
                  <h2 className="mt-1 font-serif text-xl font-semibold text-navy sm:text-2xl">
                    {activeSection.number}. {activeSection.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-body">
                    {activeSection.description}
                  </p>
                </div>
              </div>
              <StatusBadge status={activeStatus} className="self-start" />
            </div>

            {/* Excel Info Banner */}
            {activeSection.infoNote && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-warm-border bg-ivory/80 px-3.5 py-2.5 text-xs leading-relaxed text-slate-body">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
                <span>{activeSection.infoNote}</span>
              </div>
            )}

            {/* Sensitive Field Safety Banner (PAN/Aadhaar, Folio/Account No.) */}
            {activeSection.sensitiveWarning && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-deep/25 bg-amber-soft px-3.5 py-2.5 text-xs leading-relaxed text-amber-deep">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{activeSection.sensitiveWarning}</span>
              </div>
            )}

            {/* Manual Formula Clarification Note */}
            {activeSection.manualNote && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-navy/10 bg-navy-soft/60 px-3.5 py-2.5 text-xs leading-relaxed text-slate-body">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy" aria-hidden="true" />
                <span>{activeSection.manualNote}</span>
              </div>
            )}

            {/* Validation Error Summary */}
            {errorCount > 0 && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-crimson-deep/25 bg-crimson-soft px-4 py-3 text-xs leading-relaxed text-crimson-deep"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold">
                    Please fix {errorCount} {errorCount === 1 ? 'item' : 'items'} before continuing:
                  </p>
                  {errors._table && <p className="mt-1">{errors._table}</p>}
                </div>
              </div>
            )}

            {/* Save Confirmation Toast */}
            {toastMessage && (
              <div
                role="status"
                className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-deep/20 bg-emerald-soft px-4 py-2.5 text-xs font-medium text-emerald-deep"
              >
                <BookmarkCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                {toastMessage}
              </div>
            )}

            {/* Document Header Meta Strip (Section 1 only) */}
            {activeSection.includeMetaHeader && (
              <div className="mt-6 rounded-2xl border border-warm-border bg-ivory/60 p-4 sm:p-5">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-dark">
                  Checklist Header
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {CHECKLIST_META_FIELDS.map((metaField) => (
                    <div key={metaField.name}>
                      <label
                        htmlFor={`meta-${metaField.name}`}
                        className="mb-1 block text-xs font-medium text-navy"
                      >
                        {metaField.label}
                      </label>
                      <input
                        id={`meta-${metaField.name}`}
                        type={metaField.type}
                        disabled={Boolean(submission)}
                        placeholder={metaField.placeholder || ''}
                        value={sectionAnswers.meta?.[metaField.name] ?? ''}
                        onChange={(e) =>
                          updateMetaField(activeSection.id, metaField.name, e.target.value)
                        }
                        className="w-full rounded-lg border border-warm-border-strong bg-white px-3 py-2 text-xs text-navy placeholder:text-slate-muted/65 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Verbatim Regulatory Disclosure Text (Section 12 only) */}
            {activeSection.disclosureParagraphs && (
              <div className="mt-6 rounded-2xl border border-warm-border-strong bg-ivory/50 p-6 sm:p-7">
                <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-navy">
                  FINTELYX INVESTMENT SERVICES LLP — IMPORTANT DISCLOSURE
                </p>
                <div className="space-y-4 text-sm leading-relaxed text-slate-body">
                  {activeSection.disclosureParagraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
                {activeSection.disclosureFooter && (
                  <p className="mt-6 border-t border-warm-border pt-4 text-center text-[11px] font-medium tracking-wide text-slate-muted">
                    {activeSection.disclosureFooter}
                  </p>
                )}
              </div>
            )}

            {/* Excel Matrix / Multi-Entry Table */}
            {activeSection.table && (
              <div className="mt-6">
                <ExcelMatrixTable
                  table={activeSection.table}
                  rows={sectionAnswers[activeSection.table.key] || []}
                  errors={errors}
                  disabled={Boolean(submission)}
                  onCellChange={handleCellChange}
                  onAddRow={() => addTableRow(activeSection.id)}
                  onRemoveRow={(rowId) =>
                    removeTableRow(activeSection.id, activeSection.table.key, rowId)
                  }
                />
              </div>
            )}

            {/* Explicit NET WORTH Readout (Section 5 Liabilities) */}
            {activeSection.showNetWorthSummary && (
              <div className="mt-6 rounded-2xl border border-gold/40 bg-navy p-5 text-white">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-light">
                      NET WORTH (Total Assets – Total Liabilities)
                    </p>
                    <p className="mt-1 text-xs text-white/70 tabular-nums">
                      Total Assets: {formatCurrencyINR(financialTotals.assets.currentValue)} − Total
                      Liabilities: {formatCurrencyINR(financialTotals.liabilities.outstandingBalance)}
                    </p>
                  </div>
                  <p className="font-serif text-2xl font-semibold text-gold-light tabular-nums sm:text-3xl">
                    {formatCurrencyINR(financialTotals.netWorth)}
                  </p>
                </div>
              </div>
            )}

            {/* Primary Scalar Fields (Risk Profiling, Estate Planning, Disclosure Sign-off) */}
            {visiblePrimaryFields.length > 0 && (
              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {visiblePrimaryFields.map((field) => (
                  <FormField
                    key={field.name}
                    field={field}
                    value={sectionAnswers[field.name]}
                    error={errors[field.name]}
                    onChange={handleFieldChange}
                    disabled={Boolean(submission)}
                  />
                ))}
              </div>
            )}

            {/* Trailing Fields (Expenses Monthly Surplus / Deficit manual entry) */}
            {visibleTrailingFields.length > 0 && (
              <div className="mt-6 rounded-2xl border border-gold/35 bg-gold-soft/35 p-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {visibleTrailingFields.map((field) => (
                    <FormField
                      key={field.name}
                      field={field}
                      value={sectionAnswers[field.name]}
                      error={errors[field.name]}
                      onChange={handleFieldChange}
                      disabled={Boolean(submission)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Bottom Navigation Controls */}
            <div className="mt-8 flex flex-col gap-3 border-t border-warm-border pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <Button variant="secondary" onClick={handlePrevious} disabled={isFirst}>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Previous
                </Button>
                {!submission && (
                  <Button variant="subtle" onClick={handleSaveDraft}>
                    <Save className="h-4 w-4" aria-hidden="true" />
                    Save Progress
                  </Button>
                )}
              </div>

              {submission ? (
                <Button onClick={() => navigate('/client/confirmation')}>
                  View Submission Confirmation
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              ) : (
                <Button onClick={handleNext}>
                  {isLast ? 'Save & Review Answers' : 'Save & Next Section'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>
    </ClientLayout>
  )
}
