import { createContext, useContext, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { DEMO_ACCOUNTS } from '../lib/mockSupabase'

// Prototype-only simulated authentication (frontend-only, NOT real security).
const SESSION_KEY = 'fintelyx_demo_session_v1'
const AuthContext = createContext(null)

function readDemoSession() {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeDemoSession(account) {
  try {
    if (account) {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(account))
    } else {
      window.localStorage.removeItem(SESSION_KEY)
    }
  } catch {
    // Ignore storage errors
  }
}

function buildStateForAccount(account) {
  if (!account) return { user: null, profile: null, clientProfile: null }
  let clientProfile = null
  if (account.role === 'client') {
    let persisted = null
    try {
      const raw = window.localStorage.getItem('fintelyx_mock_db_v2')
      if (raw) {
        const db = JSON.parse(raw)
        persisted = (db?.client_profiles || []).find((cp) => cp.user_id === account.id) || null
      }
    } catch {
      persisted = null
    }
    clientProfile = persisted || {
      id: 'client-claire-vance',
      user_id: account.id,
      full_name: account.full_name,
      email: account.email,
      phone: '+91 98000 01482',
      status: 'pending',
      completion: 0,
    }
  }
  return {
    user: { id: account.id, email: account.email },
    profile: {
      id: account.id,
      full_name: account.full_name,
      role: account.role,
    },
    clientProfile,
  }
}

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(() => readDemoSession())
  const [authError, setAuthError] = useState(null)

  const { user, profile, clientProfile } = buildStateForAccount(account)

  const signInWithPassword = useCallback(async (email, password, expectedRole = 'admin') => {
    setAuthError(null)
    const normalizedEmail = String(email || '').trim().toLowerCase()
    const rawPassword = String(password || '')
    const targetRole = expectedRole === 'client' ? 'client' : 'admin'

    const match = DEMO_ACCOUNTS.find(
      (a) =>
        a.role === targetRole &&
        a.email.toLowerCase() === normalizedEmail &&
        a.password === rawPassword
    )

    if (!match) {
      const msg =
        targetRole === 'client'
          ? 'Invalid Client Portal credentials. Please use the demo Client email and password shown below.'
          : 'Invalid Admin Portal credentials. Please use the demo Admin email and password shown below.'
      setAuthError(msg)
      return { data: null, error: new Error(msg) }
    }

    const sessionObj = {
      id: match.id,
      email: match.email,
      full_name: match.full_name,
      role: match.role,
    }
    writeDemoSession(sessionObj)
    setAccount(sessionObj)

    return {
      data: {
        user: { id: sessionObj.id, email: sessionObj.email },
        profile: { id: sessionObj.id, full_name: sessionObj.full_name, role: sessionObj.role },
      },
      error: null,
    }
  }, [])

  const signOut = useCallback(async () => {
    writeDemoSession(null)
    setAccount(null)
    setAuthError(null)
  }, [])

  const refreshProfile = useCallback(async () => {
    if (!account) return null
    if (account.role === 'client') {
      const { data } = await supabase
        .from('client_profiles')
        .select('id, user_id, full_name, email, phone, status, completion, last_activity_at')
        .eq('user_id', account.id)
        .maybeSingle()
      return data ?? null
    }
    return profile
  }, [account, profile])

  const role = profile?.role ?? null
  const isAdmin = role === 'admin'
  const isClient = role === 'client'
  const canAccessPortal = isAdmin

  const value = {
    session: user ? { user } : null,
    user,
    profile,
    clientProfile,
    role,
    isAdmin,
    isAdviser: false,
    isClient,
    canAccessPortal,
    loading: false,
    authError,
    isSupabaseConfigured: true,
    signInWithPassword,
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
