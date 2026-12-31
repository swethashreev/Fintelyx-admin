import { Link } from 'react-router-dom'
import { Landmark } from 'lucide-react'

const GOAL_STEPS = [
  {
    title: 'A home',
    subtitle: 'A place of your own',
    offset: 'sm:ml-0',
    width: 'w-full sm:max-w-[260px]',
  },
  {
    title: 'Education',
    subtitle: "Your child's studies",
    offset: 'sm:ml-10',
    width: 'w-full sm:max-w-[260px]',
  },
  {
    title: 'Retirement',
    subtitle: 'Comfort in later years',
    offset: 'sm:ml-20',
    width: 'w-full sm:max-w-[260px]',
  },
]

const HOW_IT_WORKS = [
  {
    title: '1. Share your details',
    description: 'Sign in and fill in your information. Save a draft and return any time.',
  },
  {
    title: '2. We review them',
    description: 'Submit your details and they are checked by our team.',
  },
  {
    title: '3. Review your summary',
    description: 'Track completion status and synced updates across your discovery sections.',
  },
]

export default function WelcomePage() {
  return (
    <div className="min-h-screen bg-surface text-body flex flex-col">
      {/* Soft Sage Hero Band */}
      <section className="bg-[#e6ede9] border-b border-border">
        <div className="mx-auto max-w-5xl px-6 pt-7 pb-14 sm:pt-8 sm:pb-20">
          {/* Top-left header */}
          <header className="flex items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-sidebar text-accent-light">
              <Landmark className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="leading-tight">
              <p className="text-base font-semibold tracking-tight text-body">Fintelyx</p>
              <p className="text-[11px] font-medium text-muted">
                AMFI Registered Mutual Fund Distributor
              </p>
            </div>
          </header>

          {/* Hero Grid */}
          <div className="mt-12 sm:mt-16 grid gap-12 md:grid-cols-12 md:items-center">
            {/* Left column */}
            <div className="md:col-span-7 max-w-xl">
              <h1 className="text-3xl sm:text-[40px] font-semibold tracking-[-0.03em] leading-[1.12] text-body">
                Welcome. Invest towards what matters to you.
              </h1>
              <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-muted">
                Tell us about your income, savings and goals, and we&apos;ll use those details to
                help organize your 12-section financial discovery and review workflow.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-3">
                <Link
                  to="/client/login"
                  className="inline-flex h-11 w-full sm:w-auto items-center justify-center rounded-md bg-brand px-6 text-sm font-medium text-white hover:bg-brand-dark transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  Client login
                </Link>
                <Link
                  to="/login"
                  className="inline-flex h-11 w-full sm:w-auto items-center justify-center rounded-md border border-brand/40 bg-transparent px-6 text-sm font-medium text-brand hover:bg-brand/5 hover:border-brand transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  Admin login
                </Link>
              </div>
            </div>

            {/* Right column: Minimal staggered goal-ladder graphic */}
            <div className="md:col-span-5" aria-label="Example financial goals">
              <div className="flex flex-col-reverse gap-7">
                {GOAL_STEPS.map((step) => (
                  <div key={step.title} className={`${step.offset} ${step.width}`}>
                    <div className="h-[2px] w-full bg-brand/80 mb-2.5" aria-hidden="true" />
                    <p className="text-sm font-semibold text-body">{step.title}</p>
                    <p className="text-xs text-muted mt-0.5">{step.subtitle}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* White "How it works" Section */}
      <main className="flex-1 bg-surface">
        <section className="mx-auto max-w-5xl px-6 py-14 sm:py-16">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-body">
            How it works
          </h2>

          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.title} className="pt-4 border-t border-border">
                <h3 className="text-sm font-semibold text-body">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-surface">
        <div className="mx-auto max-w-5xl px-6 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-muted">
          <p className="max-w-2xl leading-relaxed">
            Mutual fund and financial planning workflows are subject to market and regulatory
            considerations. Demo prototype — no real financial data or live backend.
          </p>
          <p className="shrink-0 font-medium text-body/80">
            Fintelyx &middot; AMFI Registered Mutual Fund Distributor
          </p>
        </div>
      </footer>
    </div>
  )
}
