import { Navigate, Outlet } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute() {
  const { user, canAccessPortal, loading, isSupabaseConfigured } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
          <span className="text-sm font-medium">Verifying admin session...</span>
        </div>
      </div>
    )
  }

  if (!isSupabaseConfigured || !user || !canAccessPortal) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
