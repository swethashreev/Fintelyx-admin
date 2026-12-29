import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileCheck2,
  PencilLine,
  Send,
  ShieldAlert,
} from 'lucide-react'
import Button from '../../components/client/Button'
import Card from '../../components/client/Card'
import ClientLayout from '../../components/client/ClientLayout'
import ConfirmModal from '../../components/client/ConfirmModal'
import SectionIcon from '../../components/client/SectionIcon'
import StatusBadge from '../../components/client/StatusBadge'
import { useClientPortal } from '../../context/ClientPortalContext'
import {
  CHECKLIST_META_FIELDS,
  formatCurrencyINR,
  formatDisplayValue,
  getAllFieldsForSection,
  isFieldVisible,
  rowHasUserData,
  sumTableColumn,
} from '../../data/client/questionnaireSchema'

function formatTableCell(row, col) {
  const val = row[col.key]
  if (val === undefined || val === null || String(val).trim() === '') return '—'
  const effectiveType = col.type === 'dynamic' ? row.cellType || 'text' : col.type
  if (effectiveType === 'currency') return formatCurrencyINR(val)
  if (effectiveType === 'percentage') return `${val}%`
  return String(val)
}

export default function ReviewSubmitPage() {
  const { answers, submission, financialTotals, progressSummary, submitQuestionnaire } =
    useClientPortal()
  const navigate = useNavigate()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [expandedEmptyRows, setExpandedEmptyRows] = useState({})

  const handleOpenConfirm = () => {
    if (!progressSummary.isReadyToSubmit) return
    setConfirmOpen(true)
  }

  const handleConfirmSubmit = () => {
    submitQuestionnaire()
    setConfirmOpen(false)
    navigate('/client/confirmation')
  }

  const toggleShowAllRows = (sectionId) => {
    setExpandedEmptyRows((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }))
  }

  return (
    <ClientLayout
      pageTitle="Review & Submit"
      pageSubtitle="Inspect all 12 checklist sections and calculated totals before submitting"
      headerAction={
        <Button variant="secondary" size="sm" onClick={() => navigate('/client/questionnaire')}>
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Questionnaire
        </Button>
      }
    >
      {/* Readiness Summary Banner */}
      <Card padding="p-6" className="mb-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                submission || progressSummary.isReadyToSubmit
                  ? 'bg-success-soft text-success'
                  : 'bg-warning-soft text-warning'
              }`}
            >
              {submission || progressSummary.isReadyToSubmit ? (
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h2 className="font-sans text-xl font-semibold text-brand">
                {submission
                  ? 'Demo questionnaire already submitted'
                  : progressSummary.isReadyToSubmit
                  ? 'Ready for final submission'
                  : `${progressSummary.incompleteSections.length} section${
                      progressSummary.incompleteSections.length === 1 ? '' : 's'
                    } incomplete or pending submission (${progressSummary.inProgressCount} in progress, ${progressSummary.pendingCount} not started)`}
              </h2>
              <p className="mt-1 text-sm text-body">
                {submission
                  ? `Reference ID: ${submission.referenceId}. Review your submitted demo responses below.`
                  : progressSummary.isReadyToSubmit
                  ? 'All 12 sections are reviewed and pass validation. Confirm your demo submission below.'
                  : 'Open any remaining section, review or complete its details, and click Save & Next Section.'}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            {submission ? (
              <Button onClick={() => navigate('/client/confirmation')}>
                View Confirmation Receipt
              </Button>
            ) : progressSummary.isReadyToSubmit ? (
              <Button variant="gold" size="lg" onClick={handleOpenConfirm}>
                <Send className="h-4 w-4" aria-hidden="true" />
                Submit Questionnaire
              </Button>
            ) : (
              <Button
                onClick={() =>
                  navigate(
                    `/client/questionnaire/${
                      progressSummary.nextIncompleteSectionId || 'personal-profile'
                    }`
                  )
                }
              >
                Continue Checklist
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Verified Excel Totals Snapshot */}
      <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" aria-label="Financial summary totals">
        {[
          { label: 'Self Gross / mo', value: financialTotals.income.selfGross },
          { label: 'Spouse Gross / mo', value: financialTotals.income.spouseGross },
          { label: 'Monthly Expenses', value: financialTotals.expenses.amount },
          { label: 'Total Assets', value: financialTotals.assets.currentValue },
          { label: 'Total Liabilities', value: financialTotals.liabilities.outstandingBalance },
          { label: 'Net Worth', value: financialTotals.netWorth, highlight: true },
        ].map((item) => (
          <div
            key={item.label}
            className={`rounded-2xl border p-4 shadow-xs ${
              item.highlight
                ? 'border-accent/40 bg-brand text-white'
                : 'border-border bg-surface text-brand'
            }`}
          >
            <p
              className={`text-[10px] font-semibold uppercase tracking-wider ${
                item.highlight ? 'text-accent-light' : 'text-muted'
              }`}
            >
              {item.label}
            </p>
            <p className="mt-1.5 text-sm font-semibold tabular-nums">
              {formatCurrencyINR(item.value)}
            </p>
          </div>
        ))}
      </section>

      {/* Organized 12-Section Summary */}
      <div className="space-y-5">
        {progressSummary.sectionStatuses.map(({ section, status, errorCount }) => {
          const sectionData = answers[section.id] || {}
          const fields = getAllFieldsForSection(section).filter((f) =>
            isFieldVisible(f, sectionData)
          )
          const table = section.table
          const allRows = table && Array.isArray(sectionData[table.key]) ? sectionData[table.key] : []
          const populatedRows = table
            ? allRows.filter((row) => rowHasUserData(row, table) || row.isFixed === false)
            : []
          const showAll = Boolean(expandedEmptyRows[section.id])
          const rowsToDisplay = showAll ? allRows : populatedRows

          return (
            <Card key={section.id} padding="p-6">
              <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-workspace text-brand">
                    <SectionIcon name={section.icon} className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-sans text-lg font-semibold text-brand">
                      {section.number}. {section.title}
                    </h3>
                    {errorCount > 0 && status !== 'completed' && (
                      <p className="text-xs text-warning">
                        {errorCount} validation {errorCount === 1 ? 'issue' : 'issues'} to resolve
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <StatusBadge status={status} />
                  {!submission && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => navigate(`/client/questionnaire/${section.id}`)}
                    >
                      <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </Button>
                  )}
                </div>
              </div>

              {/* Checklist Meta Header (Section 1) */}
              {section.includeMetaHeader && sectionData.meta && (
                <dl className="mt-4 grid grid-cols-2 gap-4 rounded-xl border border-border bg-workspace/60 p-4 sm:grid-cols-4">
                  {CHECKLIST_META_FIELDS.map((mf) => (
                    <div key={mf.name}>
                      <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                        {mf.label}
                      </dt>
                      <dd className="mt-0.5 text-xs font-medium text-brand">
                        {sectionData.meta[mf.name] || '—'}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}

              {/* Verbatim Legal Disclosure + Separate Prototype Disclaimer (Section 12) */}
              {section.disclosureParagraphs && (
                <div className="mt-4 space-y-3">
                  <div className="flex items-start gap-2 rounded-xl border border-accent/35 bg-brand-soft/45 px-3.5 py-2.5 text-[11px] text-brand">
                    <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />
                    <span>
                      Prototype Notice (outside original disclosure): Fictional local demo data
                      stored only in browser <code>localStorage</code>.
                    </span>
                  </div>
                  <div className="rounded-xl border border-border bg-workspace/50 p-4 text-xs leading-relaxed text-body space-y-2.5">
                    {section.disclosureParagraphs.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                    {section.disclosureFooter && (
                      <p className="border-t border-border pt-2.5 text-center text-[10px] font-medium text-muted">
                        {section.disclosureFooter}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Table Summary */}
              {table && (
                <div className="mt-4">
                  <div className="mb-2 flex items-center justify-between text-xs text-muted">
                    <span>
                      Showing {rowsToDisplay.length} of {allRows.length} rows
                      {!showAll && populatedRows.length < allRows.length && ' (entered rows only)'}
                    </span>
                    {populatedRows.length < allRows.length && (
                      <button
                        type="button"
                        onClick={() => toggleShowAllRows(section.id)}
                        className="font-medium text-brand hover:text-brand cursor-pointer"
                      >
                        {showAll ? 'Hide blank rows' : `Show all ${allRows.length} template rows`}
                      </button>
                    )}
                  </div>

                  {rowsToDisplay.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border-strong bg-workspace/40 px-4 py-5 text-center text-xs text-muted">
                      No entries recorded in this section yet.
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-border">
                      <table className="min-w-full divide-y divide-border text-left text-xs">
                        <thead className="bg-workspace">
                          <tr>
                            {table.columns.map((col) => (
                              <th
                                key={col.key}
                                className="px-3 py-2.5 font-semibold text-brand whitespace-nowrap"
                              >
                                {col.label}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/70 bg-surface">
                          {rowsToDisplay.map((row) => (
                            <tr key={row.id}>
                              {table.columns.map((col) => {
                                const effectiveType =
                                  col.type === 'dynamic' ? row.cellType || 'text' : col.type
                                return (
                                  <td
                                    key={col.key}
                                    className={`px-3 py-2 whitespace-nowrap ${
                                      col.type === 'label'
                                        ? 'font-medium text-brand'
                                        : 'text-body'
                                    } ${
                                      effectiveType === 'currency' ||
                                      effectiveType === 'number' ||
                                      effectiveType === 'percentage'
                                        ? 'text-right tabular-nums'
                                        : ''
                                    }`}
                                  >
                                    {formatTableCell(row, col)}
                                  </td>
                                )
                              })}
                            </tr>
                          ))}
                        </tbody>
                        {table.totalRow && (
                          <tfoot>
                            <tr className="border-t-2 border-brand/20 bg-brand text-white">
                              {table.columns.map((col, idx) => {
                                const isSumCol = table.totalRow.sumColumns.includes(col.key)
                                return (
                                  <td
                                    key={col.key}
                                    className={`px-3 py-2.5 font-semibold whitespace-nowrap ${
                                      idx === 0
                                        ? 'text-accent-light uppercase tracking-wider'
                                        : isSumCol
                                        ? 'text-right tabular-nums text-white'
                                        : ''
                                    }`}
                                  >
                                    {idx === 0
                                      ? table.totalRow.label
                                      : isSumCol
                                      ? formatCurrencyINR(sumTableColumn(allRows, col.key))
                                      : ''}
                                  </td>
                                )
                              })}
                            </tr>
                          </tfoot>
                        )}
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Net Worth Summary under Liabilities */}
              {section.showNetWorthSummary && (
                <div className="mt-4 flex flex-col gap-1 rounded-xl border border-accent/35 bg-brand-soft/45 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-brand">
                    NET WORTH (Total Assets – Total Liabilities)
                  </span>
                  <span className="font-sans text-lg font-semibold text-brand tabular-nums">
                    {formatCurrencyINR(financialTotals.netWorth)}
                  </span>
                </div>
              )}

              {/* Scalar / Trailing Fields Summary */}
              {fields.length > 0 && (
                <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                  {fields.map((field) => {
                    const displayValue = formatDisplayValue(field, sectionData[field.name])
                    const isMissing = displayValue === 'Not provided'
                    return (
                      <div
                        key={field.name}
                        className={field.type === 'textarea' ? 'sm:col-span-2 lg:col-span-3' : ''}
                      >
                        <dt className="text-[11px] font-medium uppercase tracking-wider text-muted">
                          {field.label}
                        </dt>
                        <dd
                          className={`mt-1 text-sm break-words ${
                            isMissing ? 'italic text-muted' : 'font-medium text-brand'
                          } ${field.type === 'currency' ? 'tabular-nums' : ''}`}
                        >
                          {displayValue}
                        </dd>
                      </div>
                    )
                  })}
                </dl>
              )}
            </Card>
          )
        })}
      </div>

      {/* Bottom Submit Action Bar */}
      {!submission && (
        <Card padding="p-6" className="mt-6 bg-workspace/75">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-brand">Final Demo Submission</p>
              <p className="text-xs text-muted">
                No data leaves your browser. Submitting records a local prototype confirmation only.
              </p>
            </div>
            <Button
              variant="gold"
              size="lg"
              disabled={!progressSummary.isReadyToSubmit}
              onClick={handleOpenConfirm}
            >
              <FileCheck2 className="h-4 w-4" aria-hidden="true" />
              Confirm & Submit Demo
            </Button>
          </div>
        </Card>
      )}

      {/* Final Confirmation Modal */}
      <ConfirmModal
        open={confirmOpen}
        icon={Send}
        title="Confirm demo submission?"
        description="You are about to submit your fictional 12-section financial planning checklist. This action is stored locally in your browser to simulate the client submission flow."
        confirmLabel="Yes, Submit Questionnaire"
        cancelLabel="Return to Review"
        confirmVariant="gold"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmSubmit}
      >
        <div className="space-y-1.5 rounded-xl border border-border bg-workspace/70 p-3.5 text-xs text-body">
          <p>
            <strong className="text-brand">Sections completed:</strong>{' '}
            {progressSummary.completedCount} of {progressSummary.totalSections}
          </p>
          <p>
            <strong className="text-brand">Client name:</strong>{' '}
            {answers['personal-profile']?.fullName || 'Demo Client'}
          </p>
          <p>
            <strong className="text-brand">Calculated Net Worth:</strong>{' '}
            <span className="tabular-nums">{formatCurrencyINR(financialTotals.netWorth)}</span>
          </p>
          <p className="text-muted">
            Note: No real backend, email, or advisory filing is triggered in this prototype.
          </p>
        </div>
      </ConfirmModal>
    </ClientLayout>
  )
}
