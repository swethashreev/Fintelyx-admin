import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Home,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from 'lucide-react'
import BrandLogo from '../../components/client/BrandLogo'
import Button from '../../components/client/Button'
import { useAuth } from '../../context/AuthContext'

export default function ClientLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [authError, setAuthError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showDemoCreds, setShowDemoCreds] = useState(false)

  const { signInWithPassword, isSupabaseConfigured } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const redirectTo = location.state?.from?.pathname?.startsWith('/client/')
    ? location.state.from.pathname
    : '/client/dashboard'

  const validate = () => {
    const nextErrors = {}
    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your email address.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email format.'
    }

    if (!password) {
      nextErrors.password = 'Please enter your password.'
    }

    return nextErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setAuthError('')
    const validationErrors = validate()
    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) return

    if (!isSupabaseConfigured) {
      setAuthError('Authentication service is not configured. Please contact support.')
      return
    }

    setSubmitting(true)
    const { data, error } = await signInWithPassword(email.trim(), password, 'client')
    setSubmitting(false)

    if (error) {
      setAuthError(error.message || 'Unable to sign in. Please check your email and password.')
      return
    }

    const role = data?.profile?.role
    if (role === 'client') {
      navigate(redirectTo, { replace: true })
    } else if (role === 'admin' || role === 'adviser') {
      navigate('/dashboard', { replace: true })
    } else {
      setAuthError('Your account does not have an authorized portal role. Please contact support.')
    }
  }

  return (
    <div className="relative min-h-screen bg-workspace lg:grid lg:grid-cols-12">
      <Link
        to="/"
        title="Back to Home"
        aria-label="Back to Home"
        className="fixed top-4 right-4 z-50 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white/95 text-brand shadow-card transition-all duration-200 hover:border-accent hover:bg-brand-soft hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <Home className="h-4 w-4" aria-hidden="true" />
      </Link>
      {/* Left editorial deep forest-green panel */}
      <section className="hidden lg:col-span-5 lg:flex lg:flex-col lg:justify-between bg-[#0d2b26] px-12 py-12 text-white relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full border border-accent/15"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full border border-white/6"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <BrandLogo variant="light" />
        </div>

        <div className="relative z-10 my-auto max-w-md py-12">
          <div className="mb-6 h-px w-12 bg-accent" aria-hidden="true" />
          <h1 className="font-sans text-4xl font-semibold leading-tight tracking-tight text-white">
            Clarity and stewardship for your financial plan.
          </h1>
          <p className="mt-5 text-sm leading-relaxed text-white/75">
            Complete your structured 12-section financial discovery checklist at your own pace.
            Save drafts automatically, review every entry, and prepare for your advisory session.
          </p>

          <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-white/12 pt-8">
            <div>
              <dt className="text-[11px] uppercase tracking-[0.18em] text-accent-light/85">
                Checklist
              </dt>
              <dd className="mt-1.5 font-sans text-2xl text-white">12 Sections</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.18em] text-accent-light/85">
                Environment
              </dt>
              <dd className="mt-1.5 font-sans text-2xl text-white">Demo Prototype</dd>
            </div>
          </dl>
        </div>

        <div className="relative z-10 flex items-center gap-2.5 text-xs text-white/60">
          <ShieldCheck className="h-4 w-4 text-accent-light shrink-0" aria-hidden="true" />
          <span>Client Portal prototype · No real financial data or backend required</span>
        </div>
      </section>

      {/* Right login form area */}
      <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10 sm:px-8 lg:col-span-7">
        <div className="w-full max-w-md">
          <div className="mb-8 flex justify-center lg:hidden">
            <BrandLogo variant="dark" />
          </div>

          <div className="rounded-xl border border-[#dce8e3] bg-surface p-7 shadow-[var(--shadow-card)] sm:p-9">
            <div className="mb-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#006b5e]">
                Client Sign In
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-body">
                Welcome back
              </h2>
              <p className="mt-1.5 text-sm text-muted">
                Access your Fintelyx financial planning checklist and saved progress.
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger-soft px-3.5 py-3 text-xs leading-relaxed text-danger"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium text-brand">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                    aria-hidden="true"
                  />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (errors.email) setErrors((prev) => ({ ...prev, email: '' }))
                    }}
                    placeholder="claire.vance@fintelyx.demo"
                    className={`w-full rounded-xl border bg-surface py-2.5 pr-3.5 pl-10 text-sm text-brand placeholder:text-muted/70 focus:outline-none focus:ring-2 ${
                      errors.email
                        ? 'border-danger/60 focus:border-danger focus:ring-danger/15'
                        : 'border-border-strong hover:border-brand/35 focus:border-accent focus:ring-accent/20'
                    }`}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1.5 text-xs text-danger" role="alert">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-sm font-medium text-brand"
                >
                  Password
                </label>
                <div className="relative">
                  <LockKeyhole
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                    aria-hidden="true"
                  />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      if (errors.password) setErrors((prev) => ({ ...prev, password: '' }))
                    }}
                    placeholder="Enter password"
                    className={`w-full rounded-xl border bg-surface py-2.5 pr-11 pl-10 text-sm text-brand placeholder:text-muted/70 focus:outline-none focus:ring-2 ${
                      errors.password
                        ? 'border-danger/60 focus:border-danger focus:ring-danger/15'
                        : 'border-border-strong hover:border-brand/35 focus:border-accent focus:ring-accent/20'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-muted transition-colors hover:bg-workspace hover:text-brand cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1.5 text-xs text-danger" role="alert">
                    {errors.password}
                  </p>
                )}
              </div>

              <Button type="submit" fullWidth size="lg" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Signing In...
                  </>
                ) : (
                  <>
                    Sign In to Client Portal
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </Button>
            </form>

            {/* Collapsible Demo Credentials Panel */}
            <div className="mt-5">
              <button
                type="button"
                onClick={() => setShowDemoCreds((v) => !v)}
                aria-expanded={showDemoCreds}
                className="w-full text-center text-xs font-medium text-muted hover:text-brand transition cursor-pointer"
              >
                {showDemoCreds ? 'Hide demo credentials' : 'Show demo credentials'}
              </button>
              {showDemoCreds && (
                <div className="mt-2.5 rounded-md border border-border bg-brand-soft/60 p-4 text-xs text-body space-y-2.5">
                  <p className="font-semibold text-body">Demo Credentials</p>
                  <div className="space-y-1">
                    <p>
                      Email:{' '}
                      <code className="rounded bg-surface px-1.5 py-0.5 text-[11px] font-mono text-body">
                        claire.vance@fintelyx.demo
                      </code>
                    </p>
                    <p>
                      Password:{' '}
                      <code className="rounded bg-surface px-1.5 py-0.5 text-[11px] font-mono text-body">
                        DemoPass@2026
                      </code>
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    fullWidth
                    onClick={() => {
                      setEmail('claire.vance@fintelyx.demo')
                      setPassword('DemoPass@2026')
                      setErrors({})
                      setAuthError('')
                    }}
                  >
                    Use Demo Credentials
                  </Button>
                </div>
              )}
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-muted">
            Protected by Supabase Authentication · Questionnaire drafts remain in local{' '}
            <code className="text-[11px] text-body">localStorage</code> for now.
          </p>
        </div>
      </main>
    </div>
  )
}
