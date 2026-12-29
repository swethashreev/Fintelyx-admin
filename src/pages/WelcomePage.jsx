import { Link } from 'react-router-dom'
import { Landmark } from 'lucide-react'

export default function WelcomePage() {
  return (
    <div className="min-h-screen bg-workspace text-body flex flex-col">
      {/* Compact Header */}
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-sidebar text-accent-light">
              <Landmark className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-base font-semibold tracking-tight text-body">Fintelyx</span>
          </div>
          <span className="text-xs text-muted">Financial Operations</span>
        </div>
      </header>

      {/* Operational Portal Selector */}
      <main className="flex-1 flex items-center justify-center py-10 lg:py-12">
        <div className="mx-auto w-full max-w-5xl px-6 lg:-mt-6">
          <div className="max-w-xl">
            <h1 className="text-2xl sm:text-[28px] font-semibold tracking-[-0.025em] text-body">
              Select a portal
            </h1>
            <p className="mt-2 text-sm text-muted">
              Sign in to the Admin Portal for client operations and submission review, or the
              Client Portal to complete your 12-section financial discovery checklist.
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 items-stretch">
            {/* Admin Portal */}
            <div className="flex flex-col h-full rounded-lg border border-border border-t-2 border-t-brand bg-surface p-7 shadow-[var(--shadow-card)] transition-colors hover:border-border-strong hover:border-t-brand">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-brand">
                  Internal Operations
                </p>
                <h2 className="mt-2 text-lg font-semibold text-body">Admin Portal</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  Manage client profiles, checklist sections, submissions, assignments, and audit
                  logs.
                </p>
              </div>
              <div className="mt-auto pt-6">
                <div className="pt-4 border-t border-border">
                  <Link
                    to="/login"
                    className="inline-flex h-11 w-full items-center justify-center rounded-md bg-brand px-4 text-sm font-medium text-white hover:bg-brand-dark transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  >
                    Sign in to Admin Portal
                  </Link>
                </div>
              </div>
            </div>

            {/* Client Portal */}
            <div className="flex flex-col h-full rounded-lg border border-border bg-surface p-7 shadow-[var(--shadow-card)] transition-colors hover:border-border-strong">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Client Access
                </p>
                <h2 className="mt-2 text-lg font-semibold text-body">Client Portal</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  Complete your financial discovery questionnaire, save drafts, and submit your
                  checklist for review.
                </p>
              </div>
              <div className="mt-auto pt-6">
                <div className="pt-4 border-t border-border">
                  <Link
                    to="/client/login"
                    className="inline-flex h-11 w-full items-center justify-center rounded-md border border-border-strong bg-surface px-4 text-sm font-medium text-body hover:bg-surface-alt transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  >
                    Sign in to Client Portal
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-6 text-xs text-muted">
            Having trouble signing in? Contact your workspace administrator.
          </p>
        </div>
      </main>

      <footer className="border-t border-border bg-surface px-6 py-4 text-center text-xs text-muted">
        Fintelyx &middot; &copy; 2026
      </footer>
    </div>
  )
}
