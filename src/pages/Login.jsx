import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import {
  Landmark,
  AlertTriangle,
  LogOut,
  ShieldCheck,
  Eye,
  EyeOff,
  CheckCircle2,
  ArrowLeft,
  Home,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

export default function Login() {
  const {
    user,
    profile,
    canAccessPortal,
    loading,
    authError,
    isSupabaseConfigured,
    signInWithPassword,
    signOut,
  } = useAuth()

  const [mode, setMode] = useState('signin') // 'signin' | 'signup' | 'forgot'
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState(null)
  const [formSuccess, setFormSuccess] = useState(null)

  if (!loading && user && canAccessPortal) {
    return <Navigate to="/dashboard" replace />
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setFormError(null)
    setFormSuccess(null)
  }

  const handleSignIn = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setFormError(null)
    setFormSuccess(null)
    try {
      const { error } = await signInWithPassword(email.trim(), password)
      if (error) throw error
    } catch (err) {
      setFormError(err.message || 'Invalid email or password.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSignUp = async (e) => {
    e.preventDefault()
    if (!supabase) {
      setFormError('Supabase is not configured.')
      return
    }
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters long.')
      return
    }
    setSubmitting(true)
    setFormError(null)
    setFormSuccess(null)
    try {
      // Never pass or assign an admin role from the client.
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
        },
      })
      if (error) throw error
      setFormSuccess(
        'Account created. Please check your email to confirm your address. Admin Portal access requires administrator approval.'
      )
      setPassword('')
    } catch (err) {
      setFormError(err.message || 'Could not create account.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleForgotPassword = async (e) => {
    e.preventDefault()
    if (!supabase) {
      setFormError('Supabase is not configured.')
      return
    }
    setSubmitting(true)
    setFormError(null)
    setFormSuccess(null)
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/login`,
      })
      if (error) throw error
      setFormSuccess(
        'Password reset link sent. Please check your inbox for further instructions.'
      )
    } catch (err) {
      setFormError(err.message || 'Could not send password reset email.')
    } finally {
      setSubmitting(false)
    }
  }

  const activeError = formError || authError

  return (
    <div className="relative min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
      <Link
        to="/"
        title="Back to Home"
        aria-label="Back to Home"
        className="fixed top-4 right-4 z-50 flex h-9 w-9 items-center justify-center rounded-full border border-warm-border bg-white/95 text-navy shadow-card transition-all duration-200 hover:border-gold hover:bg-gold-soft hover:text-gold-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
      >
        <Home className="h-4 w-4" aria-hidden="true" />
      </Link>
      {/* Left Brand Panel */}
      <div className="relative overflow-hidden bg-navy text-white px-8 py-12 sm:px-12 lg:px-16 flex flex-col justify-between">
        {/* Subtle decorative geometry */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full border border-gold/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full border border-white/6"
        />

        {/* Brand mark */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-gold/15 border border-gold/40 flex items-center justify-center text-gold-light shadow-sm">
            <Landmark className="h-5 w-5" />
          </div>
          <div>
            <p className="font-serif text-lg font-bold tracking-tight text-white leading-none">Fintelyx</p>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-gold-light mt-1">
              Admin Portal
            </p>
          </div>
        </div>

        {/* Main copy */}
        <div className="relative z-10 max-w-md my-12 lg:my-0">
          <div className="mb-6 h-px w-12 bg-gold" aria-hidden="true" />
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight leading-tight text-white">
            Plan your financial future with confidence.
          </h1>
          <p className="mt-4 text-sm sm:text-base text-white/75 leading-relaxed">
            Fintelyx unifies client onboarding, adviser assignments, structured financial
            checklists, and submission reviews inside one secure enterprise platform.
          </p>
        </div>

        {/* Subtle footer note */}
        <div className="relative z-10 flex items-center gap-2 text-xs text-white/60">
          <ShieldCheck className="h-4 w-4 text-gold-light shrink-0" />
          <span>Role-verified access for authorized Fintelyx administrators &amp; advisers</span>
        </div>
      </div>

      {/* Right Sign-in Panel */}
      <div className="flex items-center justify-center px-6 py-12 sm:px-12 bg-ivory">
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
          ) : user && !loading && !canAccessPortal ? (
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
            <div className="space-y-6">
              <div>
                {mode !== 'signin' && (
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:text-teal-800"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back to sign in
                  </button>
                )}
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  {mode === 'signin'
                    ? 'Welcome Back'
                    : mode === 'signup'
                    ? 'Create Account'
                    : 'Reset Password'}
                </h2>
                <p className="mt-1.5 text-sm text-slate-500">
                  {mode === 'signin'
                    ? 'Sign in to pick up right where you left off.'
                    : mode === 'signup'
                    ? 'Register an account. Admin access requires approval.'
                    : 'Enter your email address to receive a reset link.'}
                </p>
              </div>

              {activeError && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                  {activeError}
                </div>
              )}

              {formSuccess && (
                <div className="flex items-start gap-2 rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
                  <span>{formSuccess}</span>
                </div>
              )}

              {mode === 'signin' && (
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-email"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Email Address
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label
                        htmlFor="login-password"
                        className="block text-xs font-medium text-slate-700"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => switchMode('forgot')}
                        className="text-xs font-medium text-teal-700 hover:text-teal-800 hover:underline"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full rounded-lg border border-slate-300 bg-white pl-3.5 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || loading}
                    className="w-full rounded-lg bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-light focus:outline-none focus:ring-2 focus:ring-gold/30 disabled:opacity-60 transition shadow-sm"
                  >
                    {submitting ? 'Signing in...' : 'Sign In'}
                  </button>
                </form>
              )}

              {mode === 'signup' && (
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div>
                    <label
                      htmlFor="signup-name"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Full Name
                    </label>
                    <input
                      id="signup-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="signup-email"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Email Address
                    </label>
                    <input
                      id="signup-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="signup-password"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="signup-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="w-full rounded-lg border border-slate-300 bg-white pl-3.5 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-lg bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-light focus:outline-none focus:ring-2 focus:ring-gold/30 disabled:opacity-60 transition shadow-sm"
                  >
                    {submitting ? 'Creating account...' : 'Create Account'}
                  </button>
                </form>
              )}

              {mode === 'forgot' && (
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div>
                    <label
                      htmlFor="forgot-email"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Email Address
                    </label>
                    <input
                      id="forgot-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-lg bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-light focus:outline-none focus:ring-2 focus:ring-gold/30 disabled:opacity-60 transition shadow-sm"
                  >
                    {submitting ? 'Sending link...' : 'Send Reset Link'}
                  </button>
                </form>
              )}

              {mode === 'signin' && (
                <>
                  {/* Prototype Demo Credentials (Admin only) */}
                  <div className="rounded-xl border border-gold/30 bg-gold-soft/45 p-4 text-xs text-slate-body space-y-2.5">
                    <p className="font-semibold text-navy">Fictional Demo Credentials</p>
                    <div className="space-y-1">
                      <p>
                        Email:{' '}
                        <code className="rounded bg-white/80 px-1.5 py-0.5 text-[11px] font-medium text-navy">
                          admin@fintelyx.demo
                        </code>
                      </p>
                      <p>
                        Password:{' '}
                        <code className="rounded bg-white/80 px-1.5 py-0.5 text-[11px] font-medium text-navy">
                          AdminDemo@2026
                        </code>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEmail('admin@fintelyx.demo')
                        setPassword('AdminDemo@2026')
                        setFormError(null)
                      }}
                      className="w-full rounded-lg border border-warm-border bg-white px-3 py-1.5 font-semibold text-navy hover:border-gold hover:bg-ivory transition cursor-pointer"
                    >
                      Use Demo Credentials
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
