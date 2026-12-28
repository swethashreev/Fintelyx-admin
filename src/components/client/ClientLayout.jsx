import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  X,
} from 'lucide-react'
import BrandLogo from './BrandLogo'
import ProgressBar from './ProgressBar'
import { useClientPortal } from '../../context/ClientPortalContext'

const NAV_ITEMS = [
  {
    to: '/client/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    to: '/client/questionnaire',
    label: 'Questionnaire',
    icon: ClipboardList,
  },
  {
    to: '/client/review',
    label: 'Review & Submit',
    icon: FileCheck2,
  },
]

function SidebarContent({ onNavigate }) {
  const { user, logout, progressSummary, submission } = useClientPortal()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/client/login')
    onNavigate?.()
  }

  const initials = (user?.fullName || 'CV')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="flex h-full flex-col bg-[#0d2c26] text-white/85 select-none border-r border-white/8">
      <div className="flex h-14 items-center border-b border-white/10 px-4">
        <BrandLogo variant="light" />
      </div>

      <nav className="flex-1 space-y-0.5 px-2.5 py-4" aria-label="Client portal navigation">
        <p className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
          Client Workspace
        </p>
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors border-l-2 ${
                isActive
                  ? 'bg-[#006b5e] text-white border-[#7cc4b5]'
                  : 'text-white/70 hover:bg-white/8 hover:text-white border-transparent'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}

        {submission && (
          <NavLink
            to="/client/confirmation"
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors border-l-2 ${
                isActive
                  ? 'bg-[#006b5e] text-white border-[#7cc4b5]'
                  : 'text-white/70 hover:bg-white/8 hover:text-white border-transparent'
              }`
            }
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#a6d8cc]" aria-hidden="true" />
            <span>Submission Receipt</span>
          </NavLink>
        )}

        <div className="mt-6 rounded-lg border border-white/10 bg-white/5 p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-white/70">Checklist Progress</span>
            <span className="font-semibold text-[#a6d8cc] tabular-nums">
              {progressSummary.percentage}%
            </span>
          </div>
          <ProgressBar
            value={progressSummary.percentage}
            height="h-1.5"
            className="mt-2 bg-white/12"
            label="Overall checklist completion"
          />
          <p className="mt-2 text-[11px] text-white/55">
            {progressSummary.completedCount} of {progressSummary.totalSections} sections complete
          </p>
        </div>
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="mb-2.5 flex items-center gap-2.5 rounded-lg bg-white/5 px-2.5 py-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#7cc4b5]/40 bg-[#006b5e]/40 text-xs font-semibold text-[#a6d8cc]">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">
              {user?.fullName || 'Demo Client'}
            </p>
            <p className="truncate text-[10px] text-white/55">
              {user?.clientId || 'FX-DEMO'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/12 px-3 py-2 text-xs font-medium text-white/75 transition-colors hover:bg-white/8 hover:text-white cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Sign Out
        </button>
      </div>
    </div>
  )
}

export default function ClientLayout({ children, pageTitle, pageSubtitle, headerAction }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { submission } = useClientPortal()

  return (
    <div className="min-h-screen bg-[#f7faf9] lg:flex">
      {/* Desktop persistent sidebar (matches Admin width) */}
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-60 lg:shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy/50 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] shadow-modal">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="absolute top-4 right-4 z-20 rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-warm-border bg-white/95 backdrop-blur-sm">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-warm-border text-navy hover:bg-ivory lg:hidden cursor-pointer"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="lg:hidden">
                <BrandLogo compact showSubtext={false} />
              </div>
              <div className="hidden min-w-0 lg:block">
                {pageTitle && (
                  <h1 className="truncate font-serif text-xl font-semibold text-navy">
                    {pageTitle}
                  </h1>
                )}
                {pageSubtitle && (
                  <p className="truncate text-xs text-slate-muted">{pageSubtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden items-center gap-1.5 rounded-full border border-warm-border bg-ivory px-3 py-1 text-[11px] font-medium text-slate-body sm:inline-flex">
                <Shield className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                {submission ? 'Demo Submitted' : 'Local Prototype Mode'}
              </span>
              {headerAction}
            </div>
          </div>
        </header>

        {/* Mobile page header */}
        {(pageTitle || pageSubtitle) && (
          <div className="border-b border-warm-border/70 bg-white/60 px-4 py-4 sm:px-6 lg:hidden">
            {pageTitle && (
              <h1 className="font-serif text-xl font-semibold text-navy">{pageTitle}</h1>
            )}
            {pageSubtitle && (
              <p className="mt-0.5 text-xs text-slate-muted">{pageSubtitle}</p>
            )}
          </div>
        )}

        {/* Page body */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>

        {/* Subtle footer */}
        <footer className="border-t border-warm-border/80 bg-ivory/80">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-4 text-xs text-slate-muted sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <p>
              Fintelyx Client Portal · Prototype environment using fictional sample data only.
            </p>
            <p className="text-[11px]">
              Saved locally in your browser · No backend connected
            </p>
          </div>
        </footer>
      </div>
    </div>
  )
}
