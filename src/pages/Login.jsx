import { Navigate } from 'react-router-dom'
import { Landmark, AlertTriangle, LogOut, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const {
    user,
    profile,
    isAdmin,
    loading,
    authError,
    isSupabaseConfigured,
    signInWithGoogle,
    signOut,
  } = useAuth()

  if (!loading && user && isAdmin) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* Left Brand Panel */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#072b2c] via-[#0b3b3c] to-[#0f514f] text-white px-8 py-12 sm:px-12 lg:px-16 flex flex-col justify-between">
        {/* Subtle decorative geometry */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        {/* Brand mark */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-teal-400/15 border border-teal-300/30 flex items-center justify-center text-teal-300 shadow-sm">
            <Landmark className="h-5 w-5" />
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight text-white leading-none">Fintelyx</p>
            <p className="text-[11px] font-medium uppercase tracking-widest text-teal-300 mt-1">
              Admin Portal
            </p>
          </div>
        </div>

        {/* Main copy */}
        <div className="relative z-10 max-w-md my-12 lg:my-0">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight text-white">
            Plan your financial future with confidence.
          </h1>
          <p className="mt-4 text-sm sm:text-base text-teal-100/80 leading-relaxed">
            Fintelyx unifies client onboarding, adviser assignments, structured financial
            checklists, and submission reviews inside one secure enterprise platform.
          </p>
        </div>

        {/* Subtle footer note */}
        <div className="relative z-10 flex items-center gap-2 text-xs text-teal-200/75">
          <ShieldCheck className="h-4 w-4 text-emerald-300 shrink-0" />
          <span>Role-verified access for authorized Fintelyx administrators</span>
        </div>
      </div>

      {/* Right Sign-in Panel */}
      <div className="flex items-center justify-center px-6 py-12 sm:px-12 bg-white">
        <div className="w-full max-w-sm">
          {!isSupabaseConfigured ? (
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 text-sm text-amber-800 space-y-2 shadow-xs">
              <div className="flex items-center gap-2 font-semibold text-xs">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                Environment configuration required
              </div>
              <p className="text-xs leading-relaxed">
                Add <code className="bg-amber-100 px-1 py-0.5 rounded">VITE_SUPABASE_URL</code> and{' '}
                <code className="bg-amber-100 px-1 py-0.5 rounded">VITE_SUPABASE_ANON_KEY</code> to
                a local <code className="bg-amber-100 px-1 py-0.5 rounded">.env</code> file and
                restart the dev server.
              </p>
            </div>
          ) : user && !loading && !isAdmin ? (
            <div className="space-y-4">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                  Access Restricted
                </h2>
                <p className="mt-1.5 text-sm text-slate-500">
                  This portal requires administrator privileges.
                </p>
              </div>
              <div className="rounded-lg bg-rose-50 border border-rose-200 p-4 text-xs text-rose-800 leading-relaxed space-y-2">
                <p>
                  Signed in as <span className="font-semibold">{user.email}</span> (role:{' '}
                  <span className="font-semibold">{profile?.role || 'unavailable'}</span>). Only
                  users with the <code className="bg-rose-100 px-1 rounded">admin</code> role in{' '}
                  <code className="bg-rose-100 px-1 rounded">profiles</code> can access this portal.
                </p>
                {authError && (
                  <p className="border-t border-rose-200 pt-2 text-[11px] font-mono break-words text-rose-700">
                    Error: {authError}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={signOut}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition shadow-xs"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          ) : (
            <div className="space-y-7">
              <div>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Welcome Back
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Sign in to your account to continue.
                </p>
              </div>

              {authError && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                  {authError}
                </div>
              )}

              <div className="space-y-4">
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 hover:border-teal-600/50 focus:outline-none focus:ring-2 focus:ring-teal-600/20 disabled:opacity-60 transition shadow-sm"
                >
                  <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  {loading ? 'Checking session...' : 'Continue with Google'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
