import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { api, getToken, setToken, type SessionUser } from '../lib/api'

interface AuthState {
  user: SessionUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null)
  const [loading, setLoading] = useState(Boolean(getToken()))

  useEffect(() => {
    if (!getToken()) return

    api<SessionUser>('/auth/me')
      .then(setUser)
      .catch(() => setToken(null))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const onLogout = () => setUser(null)
    window.addEventListener('auth:logout', onLogout)

    return () => window.removeEventListener('auth:logout', onLogout)
  }, [])

  async function login(email: string, password: string) {
    const res = await api<{
      access_token: string
      user: SessionUser
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })

    setToken(res.access_token)
    setUser(res.user)
  }

  async function refreshUser() {
    const updatedUser = await api<SessionUser>('/auth/me')
    setUser(updatedUser)
  }

  function logout() {
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)

  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de AuthProvider')
  }

  return ctx
}
