import { createContext, useContext, useEffect, useState } from 'react'
import { dataService } from '../lib/dataService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let unsub = () => {}
    let cancelled = false
    dataService.onAuthChange((u) => {
      if (cancelled) return
      setUser(u)
      setLoading(false)
    }).then((fn) => {
      if (typeof fn === 'function') unsub = fn
    })
    return () => {
      cancelled = true
      unsub()
    }
  }, [])

  async function signUp(email, password, name) {
    const u = await dataService.signUp(email, password, name)
    setUser(u)
    return u
  }

  async function signIn(email, password) {
    const u = await dataService.signIn(email, password)
    setUser(u)
    return u
  }

  async function signOutUser() {
    await dataService.signOutUser()
    setUser(null)
  }

  async function refreshProfile() {
    if (!user?.uid) return
    const fresh = await dataService.getProfile(user.uid)
    if (fresh) setUser(fresh)
  }

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOutUser, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
