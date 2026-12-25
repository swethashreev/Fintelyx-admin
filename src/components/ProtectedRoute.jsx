import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ allowedRoles = ['admin', 'adviser'], children }) {
  const { user, role, loading, isSupabaseConfigured } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
          <span className="text-sm font-medium">Verifying session...</span>
        </div>
      </div>
    )
  }

  if (!isSupabaseConfigured || !user || !role) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (!allowedRoles.includes(role)) {
    const fallbackPath = role === 'client' ? '/client/dashboard' : '/dashboard'
    return <Navigate to={fallbackPath} replace />
  }

  return children ?? <Outlet />
}
