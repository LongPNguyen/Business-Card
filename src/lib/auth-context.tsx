'use client'

import { createContext, useContext, useEffect, useState, ReactNode, useCallback, useRef } from 'react'
import { User } from '@supabase/supabase-js'
import { createSupabaseBrowserClient, isSupabaseConfigured } from './supabase'

// Inactivity timeout in milliseconds (30 minutes of no activity)
const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000
const LAST_ACTIVITY_KEY = 'p2s_last_activity'
// Throttle activity updates to every 30 seconds to avoid excessive localStorage writes
const ACTIVITY_THROTTLE_MS = 30 * 1000

interface AuthContextType {
  user: User | null
  isEditMode: boolean
  loading: boolean
  signOut: () => void
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isEditMode: false,
  loading: true,
  signOut: () => {},
})

export function useAuth() {
  return useContext(AuthContext)
}

// Client ID and super admin emails for authorization
const CLIENT_ID = process.env.NEXT_PUBLIC_CLIENT_ID || ''
const SUPER_ADMIN_EMAILS = process.env.NEXT_PUBLIC_SUPER_ADMIN_EMAILS?.split(',').map(e => e.trim().toLowerCase()) || []

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isEditMode, setIsEditMode] = useState(false)
  const [loading, setLoading] = useState(true)
  const supabase = createSupabaseBrowserClient()
  const lastActivityUpdateRef = useRef<number>(0)

  // If Supabase is not configured, just render children without auth
  if (!isSupabaseConfigured || !supabase) {
    return (
      <AuthContext.Provider value={{ user: null, isEditMode: false, loading: false, signOut: () => {} }}>
        {children}
      </AuthContext.Provider>
    )
  }

  // Check if user is authorized for this client
  const checkAuthorization = async (userId: string, userEmail: string | undefined): Promise<boolean> => {
    // Super admins can access any client
    if (userEmail && SUPER_ADMIN_EMAILS.includes(userEmail.toLowerCase())) {
      return true
    }

    // Check if user is linked to this client
    const { data } = await supabase!
      .from('client_users')
      .select('id')
      .eq('client_id', CLIENT_ID)
      .eq('user_id', userId)
      .single()

    return !!data
  }

  // Check if user has been inactive for too long
  const isInactive = useCallback((): boolean => {
    const lastActivity = localStorage.getItem(LAST_ACTIVITY_KEY)
    if (!lastActivity) return false

    const elapsed = Date.now() - parseInt(lastActivity, 10)
    return elapsed > INACTIVITY_TIMEOUT_MS
  }, [])

  // Update last activity timestamp (throttled)
  const updateLastActivity = useCallback(() => {
    const now = Date.now()
    // Only update if enough time has passed since last update
    if (now - lastActivityUpdateRef.current > ACTIVITY_THROTTLE_MS) {
      localStorage.setItem(LAST_ACTIVITY_KEY, now.toString())
      lastActivityUpdateRef.current = now
    }
  }, [])

  // Set initial activity timestamp
  const startActivityTracking = useCallback(() => {
    const now = Date.now()
    localStorage.setItem(LAST_ACTIVITY_KEY, now.toString())
    lastActivityUpdateRef.current = now
  }, [])

  // Clear activity tracking
  const clearActivityTracking = useCallback(() => {
    localStorage.removeItem(LAST_ACTIVITY_KEY)
  }, [])

  const signOut = useCallback(() => {
    clearActivityTracking()
    supabase.auth.signOut().catch(() => {})
    setUser(null)
    setIsEditMode(false)
  }, [supabase.auth, clearActivityTracking])

  useEffect(() => {
    const initAuth = async () => {
      // Check for inactivity timeout first
      if (isInactive()) {
        clearActivityTracking()
        await supabase.auth.signOut()
        setLoading(false)
        return
      }

      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        const isAuthorized = await checkAuthorization(user.id, user.email)
        if (isAuthorized) {
          setUser(user)
          setIsEditMode(true)
          // If no activity timestamp exists, set one now
          if (!localStorage.getItem(LAST_ACTIVITY_KEY)) {
            startActivityTracking()
          }
        } else {
          // Not authorized for this client
          clearActivityTracking()
          await supabase.auth.signOut()
        }
      }

      setLoading(false)
    }

    initAuth()

    // Set up periodic inactivity check (every minute)
    const inactivityCheckInterval = setInterval(() => {
      if (isInactive()) {
        signOut()
      }
    }, 60 * 1000)

    // Activity event listeners - update last activity on user interaction
    const activityEvents = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click']

    const handleActivity = () => {
      // Only track activity if user is logged in
      if (localStorage.getItem(LAST_ACTIVITY_KEY)) {
        updateLastActivity()
      }
    }

    // Add activity listeners
    activityEvents.forEach(event => {
      window.addEventListener(event, handleActivity, { passive: true })
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          const isAuthorized = await checkAuthorization(session.user.id, session.user.email)
          if (isAuthorized) {
            setUser(session.user)
            setIsEditMode(true)
            startActivityTracking()
          } else {
            clearActivityTracking()
            await supabase.auth.signOut()
            setUser(null)
            setIsEditMode(false)
          }
        } else if (event === 'SIGNED_OUT') {
          clearActivityTracking()
          setUser(null)
          setIsEditMode(false)
        } else if (session?.user) {
          // Handle other events like TOKEN_REFRESHED
          const isAuthorized = await checkAuthorization(session.user.id, session.user.email)
          if (isAuthorized) {
            setUser(session.user)
            setIsEditMode(true)
          } else {
            clearActivityTracking()
            await supabase.auth.signOut()
            setUser(null)
            setIsEditMode(false)
          }
        }
      }
    )

    return () => {
      subscription.unsubscribe()
      clearInterval(inactivityCheckInterval)
      // Remove activity listeners
      activityEvents.forEach(event => {
        window.removeEventListener(event, handleActivity)
      })
    }
  }, [isInactive, startActivityTracking, clearActivityTracking, updateLastActivity, signOut, supabase.auth])

  return (
    <AuthContext.Provider value={{ user, isEditMode, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}
