import { createContext, useContext, useEffect, useState } from 'react'
import { api, API_URL } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [idleTimer, setIdleTimer] = useState(null)

  useEffect(() => {
    api.get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  const loginWithGoogle = () => {
    window.location.href = `${API_URL}/auth/google`
  }

  const adminLogin = async (email, password) => {
    const res = await api.post('/auth/admin/login', { email, password })
    setUser(res.data.user)
    return res.data
  }

  const logout = async () => {
    await api.post('/auth/logout')
    setUser(null)
    if (idleTimer) {
      clearTimeout(idleTimer)
      setIdleTimer(null)
    }
  }

  // Auto-logout on inactivity (client-side safeguard; server also enforces maxAge)
  useEffect(() => {
    if (!user) return
    const TIMEOUT_MS = 15 * 60 * 1000 // 15 minutes
    let t = setTimeout(logout, TIMEOUT_MS)
    const reset = () => {
      clearTimeout(t)
      t = setTimeout(logout, TIMEOUT_MS)
    }
    setIdleTimer(t)
    window.addEventListener('mousemove', reset)
    window.addEventListener('keydown', reset)
    window.addEventListener('click', reset)
    window.addEventListener('touchstart', reset)
    return () => {
      clearTimeout(t)
      window.removeEventListener('mousemove', reset)
      window.removeEventListener('keydown', reset)
      window.removeEventListener('click', reset)
      window.removeEventListener('touchstart', reset)
    }
  }, [user])

  return (
    <AuthContext.Provider value={{ user, loading, loginWithGoogle, adminLogin, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}