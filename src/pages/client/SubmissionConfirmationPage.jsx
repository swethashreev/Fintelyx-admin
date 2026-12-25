import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Info,
  LayoutDashboard,
  RotateCcw,
} from 'lucide-react'
import Button from '../../components/client/Button'
import Card from '../../components/client/Card'
import ConfirmModal from '../../components/client/ConfirmModal'
import ClientLayout from '../../components/client/ClientLayout'
import { useClientPortal } from '../../context/ClientPortalContext'
import { formatRelativeDate } from '../../data/client/questionnaireSchema'

export default function SubmissionConfirmationPage() {
  const { submission, progressSummary, reopenQuestionnaire } = useClientPortal()
  const navigate = useNavigate()
  const [reopenModalOpen, setReopenModalOpen] = useState(false)

  if (!submission) {
    return (
      <ClientLayout
        pageTitle="Submission Confirmation"
        pageSubtitle="No completed submission found for this demo session"
      >
        <Card className="mx-auto max-w-lg py-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-ivory text-gold-dark border border-warm-border">
            <ClipboardList className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-serif text-2xl font-semibold text-navy">
            Not submitted yet
          </h2>
          <p className="mt-2 text-sm text-slate-muted">
            Complete all 12 sections of your questionnaire and submit from the Review & Submit
            screen to generate a confirmation receipt.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
            <Button onClick={() => navigate('/client/review')}>Go to Review & Submit</Button>
            <Button variant="secondary" onClick={() => navigate('/client/dashboard')}>
              Back to Dashboard
            </Button>
          </div>
        </Card>
      </ClientLayout>
    )
  }

  return (
    <ClientLayout
      pageTitle="Submission Confirmation"
      pageSubtitle="Your demo financial planning questionnaire has been received"
    >
      <div className="mx-auto max-w-2xl">
        <Card padding="p-8 sm:p-10" className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-deep/20 bg-emerald-soft text-emerald-deep">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>

          <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-dark">
            Demo Submission Complete
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-navy">
            Thank you, {submission.clientName.split(' ')[0]}
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-body">
            Your sample Fintelyx financial planning questionnaire has been successfully submitted
            within this prototype environment. No live advisory record was transmitted.
          </p>

          {/* Receipt Summary Box */}
          <dl className="mt-8 grid grid-cols-1 gap-4 rounded-2xl border border-warm-border bg-ivory/75 p-5 text-left sm:grid-cols-2">
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-muted">
                Reference ID
              </dt>
              <dd className="mt-1 font-mono text-sm font-semibold text-navy tabular-nums">
                {submission.referenceId}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-muted">
                Submitted On
              </dt>
              <dd className="mt-1 text-sm font-medium text-navy tabular-nums">
                {formatRelativeDate(submission.submittedAt)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-muted">
                Client Email
              </dt>
              <dd className="mt-1 truncate text-sm font-medium text-navy">
                {submission.clientEmail}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-muted">
                Sections Submitted
              </dt>
              <dd className="mt-1 text-sm font-medium text-navy tabular-nums">
                {progressSummary.completedCount} / {submission.totalSections} Complete
              </dd>
            </div>
          </dl>

          {/* Next Steps */}
          <div className="mt-7 rounded-2xl border border-gold/25 bg-gold-soft/45 p-5 text-left">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-dark">
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
              What happens next (In Production)
            </p>
            <ol className="mt-3 space-y-2 text-xs leading-relaxed text-slate-body">
              <li>1. Your advisor reviews the submitted 12-section intake in the Admin Portal.</li>
              <li>2. Fintelyx verifies template fields and prepares preliminary planning insights.</li>
              <li>3. You receive a calendar link for your discovery review conversation.</li>
            </ol>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button size="lg" onClick={() => navigate('/client/dashboard')}>
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              Return to Dashboard
            </Button>
            <Button variant="secondary" size="lg" onClick={() => navigate('/client/review')}>
              View Submitted Summary
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setReopenModalOpen(true)}
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-muted transition-colors hover:text-navy cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reopen questionnaire for further demo edits
          </button>
        </Card>
      </div>

      <ConfirmModal
        open={reopenModalOpen}
        title="Reopen questionnaire for editing?"
        description="This clears the local demo submission receipt so you can continue modifying and re-submitting your fictional answers."
        confirmLabel="Reopen Questionnaire"
        onCancel={() => setReopenModalOpen(false)}
        onConfirm={() => {
          reopenQuestionnaire()
          setReopenModalOpen(false)
          navigate('/client/questionnaire')
        }}
      />
    </ClientLayout>
  )
}
