import { createContext, useContext, useMemo, useState } from 'react'

const AuthContext = createContext(null)

const STORAGE_KEYS = {
  customer: 'swiftparcel_customer',
  token: 'swiftparcel_token',
  role: 'swiftparcel_role',
}

function readStored(key) {
  return localStorage.getItem(key) || ''
}

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(() => readStored(STORAGE_KEYS.customer))
  const [token, setToken] = useState(() => readStored(STORAGE_KEYS.token))
  const [role, setRole] = useState(() => readStored(STORAGE_KEYS.role))

  function login(authData) {
    const nextToken = authData.token || ''
    const nextCustomer =
      authData.user?.name || authData.customer?.name || authData.customer || authData.name || ''
    const nextRole = authData.user?.role || authData.role || 'customer'

    setCustomer(nextCustomer)
    setToken(nextToken)
    setRole(nextRole)
    localStorage.setItem(STORAGE_KEYS.customer, nextCustomer)
    localStorage.setItem(STORAGE_KEYS.token, nextToken)
    localStorage.setItem(STORAGE_KEYS.role, nextRole)
  }

  function logout() {
    setCustomer('')
    setToken('')
    setRole('')
    localStorage.removeItem(STORAGE_KEYS.customer)
    localStorage.removeItem(STORAGE_KEYS.token)
    localStorage.removeItem(STORAGE_KEYS.role)
  }

  const value = useMemo(
    () => ({ customer, token, role, login, logout }),
    [customer, token, role],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}
