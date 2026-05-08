import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { clearStoredToken, getMe, getStoredToken, login as apiLogin, setStoredToken } from './services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = getStoredToken()
    if (!token) {
      setLoading(false)
      return
    }
    getMe()
      .then((res) => setUser(res.user))
      .catch(() => {
        clearStoredToken()
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  async function login(username, password) {
    const result = await apiLogin({ username, password })
    setStoredToken(result.token)
    setUser(result.user)
    return result.user
  }

  function logout() {
    clearStoredToken()
    setUser(null)
  }

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
