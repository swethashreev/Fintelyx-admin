import { useState, useRef, useEffect } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Link2,
  ClipboardList,
  FileCheck2,
  Activity,
  Settings,
  LogOut,
  Menu,
  X,
  Search,
  Bell,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  Landmark,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/advisers', label: 'Advisers', icon: UserCheck },
  { to: '/clients', label: 'Clients', icon: Users },
  { to: '/assignments', label: 'Assignments', icon: Link2 },
  { to: '/checklists', label: 'Financial Checklists', icon: ClipboardList },
  { to: '/submissions', label: 'Submissions', icon: FileCheck2 },
  { to: '/activity', label: 'Activity Logs', icon: Activity },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function Layout() {
  const { profile, user, signOut } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  const handleGlobalSearchSubmit = (e) => {
    e.preventDefault()
    if (!globalSearch.trim()) return
    navigate('/clients')
  }

  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Admin'
  const initials = displayName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const sidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-sidebar text-white/80 select-none border-r border-white/8">
      {/* Brand */}
      <div
        className={`flex h-14 items-center px-4 border-b border-white/10 ${
          collapsed && !isMobile ? 'justify-center px-0' : 'justify-between'
        }`}
      >
        {(!collapsed || isMobile) && (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-7 w-7 rounded-md bg-accent/15 border border-accent/40 flex items-center justify-center text-accent-light shrink-0">
              <Landmark className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0">
              <p className="font-sans text-[15px] font-semibold text-white tracking-tight leading-none">
                Fintelyx
              </p>
              <p className="text-[9px] font-semibold text-accent-light/90 uppercase tracking-[0.2em] mt-1">
                Admin Operations
              </p>
            </div>
          </div>
        )}
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded p-1 text-white/65 hover:bg-white/10 hover:text-white"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="rounded p-1 text-white/60 hover:bg-white/10 hover:text-white transition"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-1 subtle-scroll">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            title={collapsed && !isMobile ? label : undefined}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition ${
                isActive
                  ? 'bg-brand-dark text-white border-l-2 border-accent'
                  : 'text-white/70 hover:bg-white/8 hover:text-white border-l-2 border-transparent'
              } ${collapsed && !isMobile ? 'justify-center px-0' : ''}`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {(!collapsed || isMobile) && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Bottom logout */}
      <div className="border-t border-white/10 p-2.5">
        <button
          type="button"
          onClick={handleLogout}
          title={collapsed && !isMobile ? 'Logout' : undefined}
          className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-white/70 hover:bg-white/10 hover:text-white transition ${
            collapsed && !isMobile ? 'justify-center px-0' : ''
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-workspace flex">
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:fixed lg:inset-y-0 lg:flex lg:flex-col transition-all duration-200 z-30 ${
          collapsed ? 'lg:w-16' : 'lg:w-60'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-50 w-60 max-w-[80vw] flex flex-col">
            {sidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          collapsed ? 'lg:pl-16' : 'lg:pl-60'
        }`}
      >
        {/* Compact Topbar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-surface px-4 sm:px-6">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-md p-1.5 text-muted hover:bg-workspace hover:text-brand"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>

            <form onSubmit={handleGlobalSearchSubmit} className="relative w-full max-w-sm hidden sm:block">
              <Search className="h-3.5 w-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search clients, advisers, sections..."
                className="w-full rounded-lg border border-border bg-workspace/60 pl-8 pr-3 py-1.5 text-xs text-brand placeholder:text-muted/80 focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
            </form>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/activity')}
              className="relative rounded-lg p-1.5 text-muted hover:bg-workspace hover:text-brand transition"
              title="Activity notifications"
              aria-label="Activity notifications"
            >
              <Bell className="h-4 w-4" />
            </button>

            <div className="h-6 w-px bg-border" />

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2 rounded-lg py-1 px-1.5 hover:bg-workspace transition"
              >
                <div className="h-7 w-7 rounded-lg bg-brand text-accent-light text-[11px] font-semibold flex items-center justify-center">
                  {initials}
                </div>
                <div className="hidden md:block text-left leading-tight">
                  <p className="text-xs font-semibold text-body max-w-[140px] truncate">
                    {displayName}
                  </p>
                  <p className="text-[10px] text-muted capitalize">
                    {profile?.role || 'admin'}
                  </p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-muted hidden md:block" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-1.5 w-48 rounded-md border border-border bg-surface shadow-md py-1 z-40">
                  <div className="px-3 py-2 border-b border-border">
                    <p className="text-xs font-semibold text-body truncate">{displayName}</p>
                    <p className="text-[11px] text-muted truncate">{user?.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      navigate('/settings')
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-xs text-body hover:bg-workspace"
                  >
                    <Settings className="h-3.5 w-3.5 text-muted" />
                    Account Settings
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-3 py-2 text-xs text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-5 lg:p-6 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
