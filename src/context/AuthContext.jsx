import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [profileLoading, setProfileLoading] = useState(false)
  const [authError, setAuthError] = useState(null)
  const requestIdRef = useRef(0)

  const loadProfile = useCallback(async (userId) => {
    const requestId = ++requestIdRef.current

    if (!supabase || !userId) {
      if (requestId === requestIdRef.current) {
        setProfile(null)
        setProfileLoading(false)
      }
      return null
    }

    setProfileLoading(true)
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, role, created_at, updated_at')
      .eq('id', userId)
      .maybeSingle()

    // Ignore stale responses after logout or account switches.
    if (requestId !== requestIdRef.current) {
      return null
    }

    if (error) {
      setAuthError(error.message)
      setProfile(null)
      setProfileLoading(false)
      return null
    }

    if (!data) {
      setAuthError(`No profile record found in public.profiles for user ID ${userId}.`)
      setProfile(null)
      setProfileLoading(false)
      return null
    }

    setProfile(data)
    setAuthError(null)
    setProfileLoading(false)
    return data
  }, [])

  // 1. Track auth session changes without awaiting DB queries inside onAuthStateChange.
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false)
      return
    }

    let active = true

    supabase.auth.getSession().then(({ data: { session: current }, error }) => {
      if (!active) return
      if (error) setAuthError(error.message)
      setSession(current ?? null)
      if (!current?.user) {
        requestIdRef.current += 1
        setProfile(null)
        setProfileLoading(false)
      }
      setAuthLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return
      setSession(nextSession ?? null)
      if (!nextSession?.user) {
        requestIdRef.current += 1
        setProfile(null)
        setProfileLoading(false)
      }
      setAuthLoading(false)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  // 2. Fetch the profile separately whenever the authenticated user ID changes.
  const userId = session?.user?.id ?? null
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return
    if (!userId) {
      requestIdRef.current += 1
      setProfile(null)
      setProfileLoading(false)
      return
    }
    loadProfile(userId)
  }, [userId, loadProfile])

  const signInWithGoogle = async () => {
    if (!supabase) return { error: new Error('Supabase is not configured.') }
    setAuthError(null)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
        queryParams: {
          prompt: 'select_account',
        },
      },
    })
    if (error) setAuthError(error.message)
    return { error }
  }

  const signOut = async () => {
    if (!supabase) return
    requestIdRef.current += 1
    await supabase.auth.signOut()
    setSession(null)
    setProfile(null)
    setProfileLoading(false)
    setAuthError(null)
  }

  const refreshProfile = async () => {
    if (userId) {
      return loadProfile(userId)
    }
    return null
  }

  const loading = authLoading || profileLoading
  const isAdmin = profile?.role === 'admin'
  const tempOpenAccess = import.meta.env.VITE_TEMP_OPEN_ACCESS === 'true'
  const canAccessPortal = isAdmin || (tempOpenAccess && Boolean(session?.user))

  const value = {
    session,
    user: session?.user ?? null,
    profile,
    isAdmin,
    tempOpenAccess,
    canAccessPortal,
    loading,
    authError,
    isSupabaseConfigured,
    signInWithGoogle,
    signOut,
    refreshProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
