import { Link } from 'react-router-dom'
import { ArrowRight, BriefcaseBusiness, ShieldCheck, UserRound } from 'lucide-react'
import BrandLogo from '../components/client/BrandLogo'

export default function WelcomePage() {
  return (
    <div className="min-h-screen bg-ivory flex flex-col">
      {/* Top editorial navy header bar */}
      <header className="bg-navy text-white border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5 sm:px-8">
          <BrandLogo variant="light" />
          <div className="hidden sm:flex items-center gap-2 text-xs text-white/70">
            <ShieldCheck className="h-4 w-4 text-gold-light" aria-hidden="true" />
            <span>Unified Fintelyx Platform</span>
          </div>
        </div>
      </header>

      {/* Main welcome content */}
      <main className="flex-1 flex items-center justify-center px-6 py-14 sm:px-8 lg:py-20">
        <div className="w-full max-w-5xl">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-dark">
              Welcome to Fintelyx
            </p>
            <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-navy sm:text-5xl">
              Choose your portal to continue
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-muted sm:text-base">
              Access your dedicated workspace securely. Select the Admin Portal if you are an
              administrator or adviser, or the Client Portal to complete and review your financial
              discovery checklist.
            </p>
          </div>

          {/* Portal Selection Cards */}
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:gap-8">
            {/* Admin Portal Card */}
            <Link
              to="/login"
              className="group relative flex flex-col justify-between rounded-2xl border border-warm-border bg-white p-8 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-brand/50 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-brand"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-sidebar text-white shadow-sm">
                    <BriefcaseBusiness className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <span className="rounded-full bg-teal-sidebar/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-teal-sidebar">
                    Admin &amp; Adviser
                  </span>
                </div>

                <h2 className="mt-6 font-serif text-2xl font-semibold text-navy">Admin Portal</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-muted">
                  Manage clients, adviser assignments, checklist templates, submitted responses,
                  analytics dashboards, and platform activity logs.
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-warm-border pt-5">
                <span className="text-sm font-semibold text-teal-brand group-hover:text-teal-sidebar transition-colors">
                  Continue to Admin Login
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-sidebar/10 text-teal-sidebar transition-transform duration-200 group-hover:translate-x-1 group-hover:bg-teal-sidebar group-hover:text-white">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </Link>

            {/* Client Portal Card */}
            <Link
              to="/client/login"
              className="group relative flex flex-col justify-between rounded-2xl border border-warm-border bg-white p-8 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/70 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-gold-light shadow-sm">
                    <UserRound className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <span className="rounded-full bg-gold-soft px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold-dark">
                    Client Access
                  </span>
                </div>

                <h2 className="mt-6 font-serif text-2xl font-semibold text-navy">Client Portal</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-muted">
                  Complete your 12-section financial discovery checklist at your own pace, save
                  drafts securely, review entries, and submit for your advisory session.
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-warm-border pt-5">
                <span className="text-sm font-semibold text-gold-dark group-hover:text-navy transition-colors">
                  Continue to Client Login
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold-soft text-gold-dark transition-transform duration-200 group-hover:translate-x-1 group-hover:bg-navy group-hover:text-gold-light">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-warm-border bg-white/70 px-6 py-5 text-center text-xs text-slate-muted">
        FINTELYX &nbsp;|&nbsp; Confidential &ndash; For Authorized Users Only &nbsp;|&nbsp; &copy;
        Fintelyx 2026
      </footer>
    </div>
  )
}
