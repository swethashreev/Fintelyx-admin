import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  FileCheck2,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Settings,
  UserCircle2,
  X,
} from 'lucide-react'
import Button from '../../components/client/Button'
import Card from '../../components/client/Card'
import ConfirmModal from '../../components/client/ConfirmModal'
import ClientLayout from '../../components/client/ClientLayout'
import ProgressBar from '../../components/client/ProgressBar'
import SectionIcon from '../../components/client/SectionIcon'
import StatusBadge from '../../components/client/StatusBadge'
import { useClientPortal } from '../../context/ClientPortalContext'
import { formatRelativeDate } from '../../data/client/questionnaireSchema'

export default function ClientDashboardPage() {
  const {
    user,
    answers,
    recentActivity,
    submission,
    progressSummary,
    resetToEmpty,
    loadSampleData,
  } = useClientPortal()
  const navigate = useNavigate()
  const [resetModalOpen, setResetModalOpen] = useState(false)
  const [devDrawerOpen, setDevDrawerOpen] = useState(false)

  const displayName = answers['personal-profile']?.fullName || user?.fullName || 'Client'
  const firstName = displayName.split(' ')[0]

  const continueTarget = progressSummary.nextIncompleteSectionId
    ? `/client/questionnaire/${progressSummary.nextIncompleteSectionId}`
    : '/client/review'

  const pendingItems = progressSummary.incompleteSections

  return (
    <ClientLayout
      pageTitle="Client Dashboard"
      pageSubtitle="Overview of your financial planning onboarding checklist"
    >
      {/* Welcome Summary Card (unified white-card + forest-green accent matching Admin Dashboard) */}
      <section className="rounded-xl border border-[#dce8e3] bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-md border border-[#dce8e3] bg-[#e5f1ed] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#006b5e]">
              <span>{submission ? 'Submission Complete (Demo)' : user?.onboardingStage || 'Discovery & Data Gathering'}</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-body sm:text-3xl">
              Welcome back, {firstName}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {submission
                ? `Your demo financial planning questionnaire was submitted on ${formatRelativeDate(
                    submission.submittedAt
                  )}. Reference ID: ${submission.referenceId}.`
                : pendingItems.length > 0
                ? `You have completed ${progressSummary.completedCount} of ${progressSummary.totalSections} checklist sections. Continue where you left off to prepare your financial plan.`
                : 'All 12 checklist sections are complete and ready for your final review and demo submission.'}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row lg:shrink-0">
            {submission ? (
              <Button variant="primary" size="lg" onClick={() => navigate('/client/confirmation')}>
                View Confirmation
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <>
                <Button variant="primary" size="lg" onClick={() => navigate(continueTarget)}>
                  {pendingItems.length > 0 ? 'Continue Questionnaire' : 'Review & Submit'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => navigate('/client/review')}
                >
                  Review Answers
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Checklist Progress Bar inside Card */}
        <div className="mt-7 border-t border-[#dce8e3] pt-5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-medium text-body">
              Financial Checklist Completion
            </span>
            <span className="text-sm font-bold text-[#006b5e] tabular-nums">
              {progressSummary.percentage}%
            </span>
          </div>
          <ProgressBar
            value={progressSummary.percentage}
            height="h-2.5"
            className="bg-white/15"
            label="Financial checklist completion percentage"
          />
        </div>
      </section>

      {/* Summary Metric Cards */}
      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3" aria-label="Progress metrics">
        <Card padding="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">Completed</span>
            <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
          </div>
          <p className="mt-3 font-sans text-2xl font-semibold text-brand tabular-nums">
            {progressSummary.completedCount}
          </p>
          <p className="mt-1 text-xs text-muted">sections completed</p>
        </Card>

        <Card padding="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">In Progress</span>
            <Clock3 className="h-4 w-4 text-warning" aria-hidden="true" />
          </div>
          <p className="mt-3 font-sans text-2xl font-semibold text-brand tabular-nums">
            {progressSummary.inProgressCount}
          </p>
          <p className="mt-1 text-xs text-muted">Drafts started</p>
        </Card>

        <Card padding="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">Pending</span>
            <FileCheck2 className="h-4 w-4 text-muted" aria-hidden="true" />
          </div>
          <p className="mt-3 font-sans text-2xl font-semibold text-brand tabular-nums">
            {progressSummary.pendingCount}
          </p>
          <p className="mt-1 text-xs text-muted">Not started yet</p>
        </Card>
      </section>

      {/* Main Two-Column Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Pending Sections & All 12 Quick Links */}
        <div className="space-y-6 lg:col-span-7">
          <Card>
            <div className="flex flex-col gap-2 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-sans text-lg font-semibold text-brand">
                  {pendingItems.length > 0 ? 'Pending Sections' : 'All Sections Completed'}
                </h3>
                <p className="text-xs text-muted">
                  {pendingItems.length > 0
                    ? `${pendingItems.length} remaining sections require your attention.`
                    : 'Every section has been filled. Proceed to Review & Submit.'}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/client/questionnaire')}>
                Open Checklist
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>

            {pendingItems.length === 0 ? (
              <div className="py-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success-soft text-success">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="mt-3 text-sm font-medium text-brand">
                  You are ready for final review
                </p>
                <p className="mt-1 text-xs text-muted">
                  Review your 12-section summary before submitting your demo questionnaire.
                </p>
                <Button
                  className="mt-4"
                  size="sm"
                  onClick={() => navigate('/client/review')}
                >
                  Go to Review & Submit
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-border/70">
                {pendingItems.slice(0, 6).map(({ section, status }) => (
                  <li
                    key={section.id}
                    className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-workspace text-brand border border-border">
                        <SectionIcon name={section.icon} className="h-4 w-4 text-brand" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-brand">
                          {section.number}. {section.title}
                        </p>
                        <p className="truncate text-xs text-muted">
                          Est. {section.estimatedMinutes} min
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <StatusBadge status={status} />
                      <Button
                        variant="subtle"
                        size="sm"
                        onClick={() => navigate(`/client/questionnaire/${section.id}`)}
                      >
                        {status === 'in_progress' ? 'Resume' : 'Start'}
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {pendingItems.length > 6 && (
              <div className="mt-3 border-t border-border/70 pt-3 text-center">
                <button
                  type="button"
                  onClick={() => navigate('/client/questionnaire')}
                  className="text-xs font-medium text-brand hover:text-brand cursor-pointer"
                >
                  View all {pendingItems.length} pending sections →
                </button>
              </div>
            )}
          </Card>

          {/* Recently Saved Information */}
          <Card>
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h3 className="font-sans text-lg font-semibold text-brand">
                  Recently Saved Information
                </h3>
                <p className="text-xs text-muted">
                  Latest updates stored locally in this browser session
                </p>
              </div>
              <CalendarClock className="h-4.5 w-4.5 text-brand" aria-hidden="true" />
            </div>

            {recentActivity.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted">
                No saved updates yet. Open any questionnaire section to start saving drafts.
              </p>
            ) : (
              <ul className="divide-y divide-border/70">
                {recentActivity.slice(0, 5).map((entry) => (
                  <li
                    key={entry.id}
                    className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-brand">{entry.sectionTitle}</p>
                      <p className="text-xs text-muted">{entry.action}</p>
                    </div>
                    <span className="shrink-0 text-[11px] text-muted tabular-nums">
                      {formatRelativeDate(entry.timestamp)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        {/* Right: Client Profile Summary & Advisor */}
        <div className="space-y-6 lg:col-span-5">
          <Card>
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-accent/40 bg-workspace text-brand">
                  <UserCircle2 className="h-6 w-6 text-brand" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-sans text-lg font-semibold text-brand">Client Profile</h3>
                  <p className="text-xs text-muted">Fictional Demo Record</p>
                </div>
              </div>
              <StatusBadge status={submission ? 'submitted' : 'in_progress'} />
            </div>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4 border-b border-border/60 pb-2.5">
                <dt className="text-xs text-muted">Full Name</dt>
                <dd className="font-medium text-brand text-right">{displayName}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-border/60 pb-2.5">
                <dt className="text-xs text-muted">Client ID</dt>
                <dd className="font-medium text-brand tabular-nums">{user?.clientId || 'FX-DEMO-1048'}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-border/60 pb-2.5">
                <dt className="text-xs text-muted">Engagement</dt>
                <dd className="font-medium text-brand text-right">
                  {user?.planType || 'Comprehensive Financial Plan'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-border/60 pb-2.5">
                <dt className="flex items-center gap-1.5 text-xs text-muted">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" /> Email
                </dt>
                <dd className="truncate font-medium text-brand text-xs">
                  {answers['personal-profile']?.email || user?.email}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-border/60 pb-2.5">
                <dt className="flex items-center gap-1.5 text-xs text-muted">
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" /> Phone
                </dt>
                <dd className="font-medium text-brand tabular-nums text-xs">
                  {answers['personal-profile']?.phone || user?.phone}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="flex items-center gap-1.5 text-xs text-muted">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> Location
                </dt>
                <dd className="font-medium text-brand text-xs">
                  {answers['personal-profile']?.cityOfResidence || user?.city || '—'}
                </dd>
              </div>
            </dl>

            <Button
              variant="secondary"
              size="sm"
              fullWidth
              className="mt-5"
              onClick={() => navigate('/client/questionnaire/personal-profile')}
            >
              Update Profile Details
            </Button>
          </Card>

          <Card className="bg-workspace/70">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand">
              Assigned Advisor (Demo)
            </p>
            <h3 className="mt-1.5 font-sans text-lg font-semibold text-brand">
              {user?.advisor?.name || 'Rohan Kulkarni, CFP'}
            </h3>
            <p className="text-xs text-muted">
              {user?.advisor?.title || 'Senior Wealth Advisor (Demo)'}
            </p>
            <div className="mt-4 space-y-1.5 text-xs text-body">
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                {user?.advisor?.email || 'advisor.demo@fintelyx.demo'}
              </p>
              <p className="flex items-center gap-2 tabular-nums">
                <Phone className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                {user?.advisor?.phone || '+91 80 4000 0199'}
              </p>
            </div>
          </Card>
        </div>
      </div>

      {/* Discreet Floating Developer Drawer */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2">
        {devDrawerOpen && (
          <div
            role="dialog"
            aria-label="Developer Controls"
            className="w-64 rounded-lg border border-border bg-surface p-4 shadow-[var(--shadow-modal)]"
          >
            <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-border">
              <p className="text-xs font-semibold text-body">Developer Controls</p>
              <button
                type="button"
                onClick={() => setDevDrawerOpen(false)}
                aria-label="Close developer controls"
                className="rounded p-0.5 text-muted hover:bg-surface-alt hover:text-body cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="text-[11px] leading-relaxed text-muted mb-3">
              Restore the sample draft or clear all locally saved answers.
            </p>
            <div className="flex flex-col gap-2">
              <Button
                variant="subtle"
                size="sm"
                fullWidth
                onClick={() => {
                  loadSampleData()
                  setDevDrawerOpen(false)
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Restore Sample Draft
              </Button>
              <Button
                variant="danger"
                size="sm"
                fullWidth
                onClick={() => {
                  setDevDrawerOpen(false)
                  setResetModalOpen(true)
                }}
              >
                Clear Draft
              </Button>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => setDevDrawerOpen((o) => !o)}
          aria-expanded={devDrawerOpen}
          aria-label="Developer Controls"
          title="Developer Controls"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-muted shadow-[var(--shadow-card)] hover:border-brand hover:text-brand transition cursor-pointer"
        >
          <Settings className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <ConfirmModal
        open={resetModalOpen}
        title="Clear all draft answers?"
        description="This will remove all locally saved questionnaire entries and reset your progress to 0% in this browser."
        confirmLabel="Clear Draft"
        confirmVariant="danger"
        onCancel={() => setResetModalOpen(false)}
        onConfirm={() => {
          resetToEmpty()
          setResetModalOpen(false)
        }}
      />
    </ClientLayout>
  )
}
