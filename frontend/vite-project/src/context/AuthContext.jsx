import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

const API = 'http://localhost:5000/api'

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [token, setToken]     = useState(() => localStorage.getItem('cee_token') || null)
  const [loading, setLoading] = useState(true)

  // On mount: verify stored token and fetch user
  useEffect(() => {
    const init = async () => {
      if (!token) { setLoading(false); return }
      try {
        const res  = await fetch(`${API}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        const data = await res.json()
        if (data.success) {
          setUser(data.user)
        } else {
          // Token expired / invalid
          localStorage.removeItem('cee_token')
          setToken(null)
        }
      } catch {
        // Server may be offline — keep stored token but don't set user
      }
      setLoading(false)
    }
    init()
  }, [token])

  const login = async (email, password, role = 'user') => {
    const res  = await fetch(`${API}/auth/login`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ email, password, role }),
    })
    const data = await res.json()
    if (data.success) {
      localStorage.setItem('cee_token', data.token)
      setToken(data.token)
      setUser(data.user)
    }
    return data   // { success, message, user, token }
  }

  const register = async (fields) => {
    const res  = await fetch(`${API}/auth/register`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(fields),
    })
    const data = await res.json()
    if (data.success) {
      localStorage.setItem('cee_token', data.token)
      setToken(data.token)
      setUser(data.user)
    }
    return data
  }

  const googleLogin = async (accessToken) => {
    const res  = await fetch(`${API}/auth/google-token`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ accessToken }),
    })
    const data = await res.json()
    if (data.success) {
      localStorage.setItem('cee_token', data.token)
      setToken(data.token)
      setUser(data.user)
    }
    return data
  }

  const logout = () => {
    localStorage.removeItem('cee_token')
    setToken(null)
    setUser(null)
  }

  const isAdmin = user?.role === 'admin'

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, googleLogin, logout, isAdmin }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
