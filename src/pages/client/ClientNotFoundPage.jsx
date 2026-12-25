import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import BrandLogo from '../../components/client/BrandLogo'
import Button from '../../components/client/Button'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ivory px-4 text-center">
      <BrandLogo variant="dark" />
      <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-dark">
        Error 404
      </p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-navy">Page not found</h1>
      <p className="mt-3 max-w-md text-sm text-slate-muted">
        The client portal route you requested does not exist. Return to the dashboard or sign in
        screen to continue.
      </p>
      <Link to="/client/dashboard" className="mt-6">
        <Button>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Go to Client Portal
        </Button>
      </Link>
    </div>
  )
}
