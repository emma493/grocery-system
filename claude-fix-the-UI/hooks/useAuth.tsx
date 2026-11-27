import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { db, hashPassword } from '@/db/database'
import type { AuthUser } from '@/types/index'

interface AuthContextType {
  user: AuthUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
  isAuthenticated: boolean
  isAdmin: boolean
  isManager: boolean
  isWorker: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = sessionStorage.getItem('grocery_user')
    if (stored) {
      try {
        setUser(JSON.parse(stored))
      } catch {
        sessionStorage.removeItem('grocery_user')
      }
    }
    setLoading(false)
  }, [])

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    const dbUser = await db.users
      .where('email')
      .equals(email.toLowerCase().trim())
      .and((u) => u.is_active === 1)
      .first()

    if (!dbUser) return false

    const expectedHash = await hashPassword(dbUser.salt, password)
    if (expectedHash !== dbUser.password_hash) return false

    const authUser: AuthUser = {
      id: dbUser.id,
      role: dbUser.role,
      email: dbUser.email,
      full_name: dbUser.full_name,
    }

    setUser(authUser)
    sessionStorage.setItem('grocery_user', JSON.stringify(authUser))

    await db.worker_logs.add({
      worker_id: dbUser.id,
      worker_name: dbUser.full_name,
      action_type: 'LOGIN',
      description: `${dbUser.full_name} signed in`,
      amount: 0,
      timestamp: new Date().toISOString(),
    } as any)

    return true
  }, [])

  const logout = useCallback(async () => {
    if (user) {
      await db.worker_logs.add({
        worker_id: user.id,
        worker_name: user.full_name,
        action_type: 'LOGOUT',
        description: `${user.full_name} signed out`,
        amount: 0,
        timestamp: new Date().toISOString(),
      } as any)
    }
    setUser(null)
    sessionStorage.removeItem('grocery_user')
  }, [user])

  const isAuthenticated = !!user
  const isAdmin = user?.role === 'Admin'
  const isManager = user?.role === 'Manager'
  const isWorker = user?.role === 'Worker'

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAuthenticated, isAdmin, isManager, isWorker }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}