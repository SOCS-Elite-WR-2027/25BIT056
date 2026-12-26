import { createContext, useContext, useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from './supabase'
import { ROLES } from './roles'

const AuthContext = createContext(null)
const DEMO_USER_KEY = 'progressa_demo_user_v1'
const DEMO_ROLE_KEY = 'progressa_demo_role_v1'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [role, setRole] = useState(() => {
    try {
      return localStorage.getItem(DEMO_ROLE_KEY) || ROLES.ADMIN
    } catch {
      return ROLES.ADMIN
    }
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isSupabaseConfigured) {
      try {
        const saved = localStorage.getItem(DEMO_USER_KEY)
        if (saved) setUser(JSON.parse(saved))
      } catch {
        // ignore storage errors
      }
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  async function signIn(email, password) {
    if (!isSupabaseConfigured) {
      const demoUser = {
        id: 'demo-user',
        email,
        user_metadata: { full_name: email.split('@')[0] || 'Community Member' },
      }
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoUser))
      setUser(demoUser)
      return { user: demoUser }
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    setUser(data.user)
    return data
  }

  async function signOut() {
    if (!isSupabaseConfigured) {
      localStorage.removeItem(DEMO_USER_KEY)
      setUser(null)
      return
    }

    const { error } = await supabase.auth.signOut()
    if (error) throw error
    setUser(null)
  }

  const switchDemoRole = (nextRole) => {
    setRole(nextRole)
    try {
      localStorage.setItem(DEMO_ROLE_KEY, nextRole)
    } catch {
      // ignore storage errors
    }
  }

  return (
    <AuthContext.Provider
      value={{ user, role, switchDemoRole, loading, signIn, signOut, isSupabaseConfigured }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
