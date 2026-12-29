import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function ClientProtectedRoute({ children }) {
  const { user, role, loading, isSupabaseConfigured } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-workspace">
        <div className="flex items-center gap-3 text-brand">
          <Loader2 className="h-5 w-5 animate-spin text-brand" />
          <span className="text-sm font-medium">Verifying client session...</span>
        </div>
      </div>
    )
  }

  if (!isSupabaseConfigured || !user || !role) {
    return <Navigate to="/client/login" replace state={{ from: location }} />
  }

  if (role !== 'client') {
    return <Navigate to="/dashboard" replace />
  }

  return children ?? <Outlet />
}
