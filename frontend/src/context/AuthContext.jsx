import { createContext, useContext, useMemo, useState } from 'react'
import api from '../api/client'

const AuthContext = createContext(null)

function loadSession() {
  try {
    return JSON.parse(localStorage.getItem('talentiq_session'))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession)

  async function login(credentials) {
    const { data } = await api.post('/auth/login', credentials)
    localStorage.setItem('talentiq_session', JSON.stringify(data))
    setSession(data)
    return data
  }

  async function register(payload) {
    const { data } = await api.post('/auth/register', payload)
    localStorage.setItem('talentiq_session', JSON.stringify(data))
    setSession(data)
    return data
  }

  function logout() {
    localStorage.removeItem('talentiq_session')
    setSession(null)
  }

  const value = useMemo(() => ({
    session,
    user: session ? {
      id: session.userId,
      fullName: session.fullName,
      email: session.email,
      role: session.role,
    } : null,
    login,
    register,
    logout,
  }), [session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
