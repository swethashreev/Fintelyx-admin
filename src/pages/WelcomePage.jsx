import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, BarChart3, CheckCircle2, Landmark, ShieldCheck } from 'lucide-react'

export default function WelcomePage() {
  return (
    <div className="min-h-screen bg-[#f7faf9] text-[#263a35] flex flex-col">
      {/* Header */}
      <header className="border-b border-[#dce8e3] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 sm:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0d2c26] text-[#7cc4b5]">
              <Landmark className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-lg font-bold tracking-tight text-[#0d2c26]">Fintelyx</span>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-[#71827c]">
            <ShieldCheck className="h-4 w-4 text-[#006b5e]" aria-hidden="true" />
            <span className="hidden sm:inline">Analytics &amp; Financial Discovery Platform</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center">
        <div className="mx-auto w-full max-w-6xl px-6 py-14 sm:px-8 lg:py-20">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dce8e3] bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#006b5e] shadow-[var(--shadow-card)]">
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              Unified Financial Workspace
            </span>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-[#0d2c26] sm:text-5xl">
              Clear financial insights, in one place.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#71827c] sm:text-base">
              Choose your portal to access client onboarding analytics, 12-section financial
              checklists, submission tracking, and portfolio discovery tools.
            </p>
          </div>

          {/* Portal Cards */}
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:gap-8">
            <Link
              to="/login"
              className="group flex flex-col justify-between rounded-xl border border-[#dce8e3] bg-white p-8 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#006b5e] hover:shadow-[var(--shadow-card-hover)]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-[#0d2c26] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
                    Admin Portal
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-[#71827c] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0d2c26]" />
                </div>
                <h2 className="mt-5 text-2xl font-bold tracking-tight text-[#0d2c26]">
                  Operations &amp; Analytics
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#71827c]">
                  Track KPIs, manage client records and adviser assignments, review 12-section
                  checklists, monitor submissions, and audit platform activity.
                </p>
                <ul className="mt-5 space-y-2 text-xs text-[#263a35]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#006b5e]" />
                    KPI dashboard &amp; submission analytics
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#006b5e]" />
                    Client management &amp; checklist tracking
                  </li>
                </ul>
              </div>
              <div className="mt-7 flex items-center justify-between border-t border-[#dce8e3] pt-4 text-sm font-semibold text-[#0d2c26]">
                <span>Open Admin Portal</span>
                <ArrowRight className="h-4 w-4 text-[#006b5e] transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            <Link
              to="/client/login"
              className="group flex flex-col justify-between rounded-xl border border-[#dce8e3] bg-white p-8 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#7cc4b5] hover:shadow-[var(--shadow-card-hover)]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-[#e5f1ed] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#006b5e]">
                    Client Portal
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-[#71827c] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0d2c26]" />
                </div>
                <h2 className="mt-5 text-2xl font-bold tracking-tight text-[#0d2c26]">
                  Financial Discovery
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#71827c]">
                  Complete your structured 12-section questionnaire, monitor completion progress,
                  review all entered financial figures, and submit with confidence.
                </p>
                <ul className="mt-5 space-y-2 text-xs text-[#263a35]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#006b5e]" />
                    Visual progress across 12 sections
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#006b5e]" />
                    Guided review &amp; submission workflow
                  </li>
                </ul>
              </div>
              <div className="mt-7 flex items-center justify-between border-t border-[#dce8e3] pt-4 text-sm font-semibold text-[#0d2c26]">
                <span>Open Client Portal</span>
                <ArrowRight className="h-4 w-4 text-[#006b5e] transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#dce8e3] bg-white px-6 py-4 text-center text-xs text-[#71827c]">
        Fintelyx Financial Platform &nbsp;·&nbsp; &copy; 2026
      </footer>
    </div>
  )
}
