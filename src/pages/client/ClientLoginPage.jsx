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
  Sparkles,
} from 'lucide-react'
import BrandLogo from '../../components/client/BrandLogo'
import Button from '../../components/client/Button'
import { useAuth } from '../../context/AuthContext'
import { DEMO_CREDENTIALS } from '../../data/client/demoClientData'

export default function ClientLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [authError, setAuthError] = useState('')
  const [submitting, setSubmitting] = useState(false)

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
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.'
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
    const { data, error } = await signInWithPassword(email.trim(), password)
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

  const handleFillDemo = () => {
    setEmail(DEMO_CREDENTIALS.email)
    setPassword(DEMO_CREDENTIALS.password)
    setErrors({})
    setAuthError('')
  }

  return (
    <div className="relative min-h-screen bg-ivory lg:grid lg:grid-cols-12">
      <Link
        to="/"
        title="Back to Home"
        aria-label="Back to Home"
        className="fixed top-4 right-4 z-50 flex h-9 w-9 items-center justify-center rounded-full border border-warm-border bg-white/95 text-navy shadow-card transition-all duration-200 hover:border-gold hover:bg-gold-soft hover:text-gold-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
      >
        <Home className="h-4 w-4" aria-hidden="true" />
      </Link>
      {/* Left editorial navy panel */}
      <section className="hidden lg:col-span-5 lg:flex lg:flex-col lg:justify-between bg-navy px-12 py-12 text-white relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full border border-gold/15"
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
          <div className="mb-6 h-px w-12 bg-gold" aria-hidden="true" />
          <h1 className="font-serif text-4xl font-semibold leading-tight tracking-tight text-white">
            Clarity and stewardship for your financial plan.
          </h1>
          <p className="mt-5 text-sm leading-relaxed text-white/75">
            Complete your structured 12-section financial discovery checklist at your own pace.
            Save drafts automatically, review every entry, and prepare for your advisory session.
          </p>

          <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-white/12 pt-8">
            <div>
              <dt className="text-[11px] uppercase tracking-[0.18em] text-gold-light/85">
                Checklist
              </dt>
              <dd className="mt-1.5 font-serif text-2xl text-white">12 Sections</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.18em] text-gold-light/85">
                Environment
              </dt>
              <dd className="mt-1.5 font-serif text-2xl text-white">Demo Prototype</dd>
            </div>
          </dl>
        </div>

        <div className="relative z-10 flex items-center gap-2.5 text-xs text-white/60">
          <ShieldCheck className="h-4 w-4 text-gold-light shrink-0" aria-hidden="true" />
          <span>Client Portal prototype · No real financial data or backend required</span>
        </div>
      </section>

      {/* Right login form area */}
      <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10 sm:px-8 lg:col-span-7">
        <div className="w-full max-w-md">
          <div className="mb-8 flex justify-center lg:hidden">
            <BrandLogo variant="dark" />
          </div>

          <div className="rounded-2xl border border-warm-border bg-white p-7 shadow-card sm:p-9">
            <div className="mb-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-dark">
                Client Sign In
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-navy">
                Welcome back
              </h2>
              <p className="mt-1.5 text-sm text-slate-muted">
                Access your Fintelyx financial planning checklist and saved progress.
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-crimson-deep/25 bg-crimson-soft px-3.5 py-3 text-xs leading-relaxed text-crimson-deep"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium text-navy">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-muted"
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
                    className={`w-full rounded-xl border bg-white py-2.5 pr-3.5 pl-10 text-sm text-navy placeholder:text-slate-muted/70 focus:outline-none focus:ring-2 ${
                      errors.email
                        ? 'border-crimson-deep/60 focus:border-crimson-deep focus:ring-crimson-deep/15'
                        : 'border-warm-border-strong hover:border-navy/35 focus:border-gold focus:ring-gold/20'
                    }`}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1.5 text-xs text-crimson-deep" role="alert">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-sm font-medium text-navy"
                >
                  Password
                </label>
                <div className="relative">
                  <LockKeyhole
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-muted"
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
                    className={`w-full rounded-xl border bg-white py-2.5 pr-11 pl-10 text-sm text-navy placeholder:text-slate-muted/70 focus:outline-none focus:ring-2 ${
                      errors.password
                        ? 'border-crimson-deep/60 focus:border-crimson-deep focus:ring-crimson-deep/15'
                        : 'border-warm-border-strong hover:border-navy/35 focus:border-gold focus:ring-gold/20'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-slate-muted transition-colors hover:bg-ivory hover:text-navy cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1.5 text-xs text-crimson-deep" role="alert">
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

            {/* Demo Credentials Panel */}
            <div className="mt-6 rounded-xl border border-gold/30 bg-gold-soft/45 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-navy">
                    <Sparkles className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                    Fictional Demo Credentials
                  </p>
                  <div className="mt-2 space-y-1 text-xs text-slate-body">
                    <p>
                      Email:{' '}
                      <code className="rounded bg-white/80 px-1.5 py-0.5 text-[11px] font-medium text-navy">
                        {DEMO_CREDENTIALS.email}
                      </code>
                    </p>
                    <p>
                      Password:{' '}
                      <code className="rounded bg-white/80 px-1.5 py-0.5 text-[11px] font-medium text-navy">
                        {DEMO_CREDENTIALS.password}
                      </code>
                    </p>
                  </div>
                </div>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                fullWidth
                className="mt-3"
                onClick={handleFillDemo}
              >
                Use Demo Credentials
              </Button>
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-slate-muted">
            Protected by Supabase Authentication · Questionnaire drafts remain in local{' '}
            <code className="text-[11px] text-slate-body">localStorage</code> for now.
          </p>
        </div>
      </main>
    </div>
  )
}
