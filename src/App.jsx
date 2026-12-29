import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { ClientPortalProvider } from './context/ClientPortalContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import WelcomePage from './pages/WelcomePage'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Clients from './pages/Clients'
import Advisers from './pages/Advisers'
import Assignments from './pages/Assignments'
import Checklists from './pages/Checklists'
import Submissions from './pages/Submissions'
import ActivityLogs from './pages/ActivityLogs'
import Settings from './pages/Settings'
import ClientProtectedRoute from './components/client/ClientProtectedRoute'
import ClientLoginPage from './pages/client/ClientLoginPage'
import ClientDashboardPage from './pages/client/ClientDashboardPage'
import QuestionnairePage from './pages/client/QuestionnairePage'
import ReviewSubmitPage from './pages/client/ReviewSubmitPage'
import SubmissionConfirmationPage from './pages/client/SubmissionConfirmationPage'
import ClientNotFoundPage from './pages/client/ClientNotFoundPage'

function FullPageLoader({ message = 'Verifying session...' }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-workspace">
      <div className="flex items-center gap-3 text-brand">
        <Loader2 className="h-5 w-5 animate-spin text-brand" />
        <span className="text-sm font-medium">{message}</span>
      </div>
    </div>
  )
}

function PublicWelcomeRoute() {
  const { user, role, loading } = useAuth()
  if (loading) return <FullPageLoader />
  if (user && role) {
    return <Navigate to={role === 'client' ? '/client/dashboard' : '/dashboard'} replace />
  }
  return <WelcomePage />
}

function RoleHomeRedirect({ unauthenticatedTo = '/login' }) {
  const { user, role, loading } = useAuth()
  if (loading) return <FullPageLoader />
  if (!user || !role) return <Navigate to={unauthenticatedTo} replace />
  return <Navigate to={role === 'client' ? '/client/dashboard' : '/dashboard'} replace />
}

function PublicAdminLoginRoute() {
  const { user, role, loading } = useAuth()
  if (loading) return <FullPageLoader message="Completing sign in..." />
  if (user && role) {
    return <Navigate to={role === 'client' ? '/client/dashboard' : '/dashboard'} replace />
  }
  return <Login />
}

function ClientPublicLoginRoute() {
  const { user, role, loading } = useAuth()
  if (loading) return <FullPageLoader message="Completing sign in..." />
  if (user && role) {
    return <Navigate to={role === 'client' ? '/client/dashboard' : '/dashboard'} replace />
  }
  return <ClientLoginPage />
}

function ClientPortalWrapper() {
  return (
    <ClientPortalProvider>
      <Outlet />
    </ClientPortalProvider>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
        <Routes>
          {/* Main Welcome / Portal Selection Page (public root; authenticated users go straight to their dashboard) */}
          <Route path="/" element={<PublicWelcomeRoute />} />

          {/* Admin Portal Routes */}
          <Route path="/login" element={<PublicAdminLoginRoute />} />
          <Route element={<ProtectedRoute allowedRoles={['admin', 'adviser']} />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/clients" element={<Clients />} />
              <Route path="/advisers" element={<Advisers />} />
              <Route path="/assignments" element={<Assignments />} />
              <Route path="/checklists" element={<Checklists />} />
              <Route path="/submissions" element={<Submissions />} />
              <Route path="/activity" element={<ActivityLogs />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Route>

          {/* Client Portal Routes (shared Supabase Auth & backend) */}
          <Route path="/client" element={<ClientPortalWrapper />}>
            <Route index element={<RoleHomeRedirect unauthenticatedTo="/client/login" />} />
            <Route path="login" element={<ClientPublicLoginRoute />} />
            <Route
              path="dashboard"
              element={
                <ClientProtectedRoute>
                  <ClientDashboardPage />
                </ClientProtectedRoute>
              }
            />
            <Route
              path="questionnaire"
              element={
                <ClientProtectedRoute>
                  <QuestionnairePage />
                </ClientProtectedRoute>
              }
            />
            <Route
              path="questionnaire/:sectionId"
              element={
                <ClientProtectedRoute>
                  <QuestionnairePage />
                </ClientProtectedRoute>
              }
            />
            <Route
              path="review"
              element={
                <ClientProtectedRoute>
                  <ReviewSubmitPage />
                </ClientProtectedRoute>
              }
            />
            <Route
              path="confirmation"
              element={
                <ClientProtectedRoute>
                  <SubmissionConfirmationPage />
                </ClientProtectedRoute>
              }
            />
            <Route path="*" element={<ClientNotFoundPage />} />
          </Route>

          <Route path="*" element={<RoleHomeRedirect />} />
        </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
