import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ACCOUNT_KEY, TOKEN_KEY, accountApi } from '../api'
import type { Account, LoginRequest, RegisterRequest } from '../types'

interface AuthContextValue {
  account: Account | null
  token: string | null
  ready: boolean
  isAdmin: boolean
  isStaff: boolean
  login: (body: LoginRequest) => Promise<Account>
  register: (body: RegisterRequest) => Promise<Account>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function readStoredAccount(): Account | null {
  const raw = localStorage.getItem(ACCOUNT_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as Account
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>(() => readStoredAccount())
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [ready, setReady] = useState(false)

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(ACCOUNT_KEY)
    setToken(null)
    setAccount(null)
  }, [])

  const persist = useCallback((accessToken: string, nextAccount: Account) => {
    localStorage.setItem(TOKEN_KEY, accessToken)
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify(nextAccount))
    setToken(accessToken)
    setAccount(nextAccount)
  }, [])

  const login = useCallback(
    async (body: LoginRequest) => {
      const response = await accountApi.login(body)
      persist(response.accessToken, response.account)
      return response.account
    },
    [persist],
  )

  const register = useCallback(
    async (body: RegisterRequest) => {
      const created = await accountApi.register(body)
      const response = await accountApi.login({ username: body.userName, password: body.password })
      persist(response.accessToken, response.account ?? created)
      return response.account
    },
    [persist],
  )

  // A 401 from any request means the token is gone or expired: drop it and let the guards
  // send the visitor to the sign-in page.
  useEffect(() => {
    const onUnauthorized = () => logout()
    window.addEventListener('nour:unauthorized', onUnauthorized)
    return () => window.removeEventListener('nour:unauthorized', onUnauthorized)
  }, [logout])

  useEffect(() => {
    setReady(true)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      account,
      token,
      ready,
      isAdmin: account?.userRole === 1,
      isStaff: account?.userRole === 1 || account?.userRole === 3,
      login,
      register,
      logout,
    }),
    [account, token, ready, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
