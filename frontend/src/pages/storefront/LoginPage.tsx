import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Container } from '../../components/layout/Container'
import { Button } from '../../components/ui/Button'
import { ErrorNote } from '../../components/ui/ErrorNote'
import { Input } from '../../components/ui/Field'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

export function LoginPage() {
  const { login } = useAuth()
  const { push } = useToast()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') ?? '/account'

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const demoAccounts = [
    { label: 'Customer', username: 'layla', password: 'Customer#2026', note: 'bag, orders, reviews' },
    { label: 'Admin', username: 'admin', password: 'Admin#2026', note: 'everything, including roles' },
    { label: 'Seller', username: 'seller', password: 'Seller#2026', note: 'catalogue only' },
  ]

  const signIn = async (name: string, secret: string) => {
    setBusy(true)
    setError(null)
    try {
      const account = await login({ username: name.trim(), password: secret })
      push(`Welcome back, ${account.userName}`, 'success')
      navigate(account.userRole === 1 || account.userRole === 3 ? '/admin' : next, { replace: true })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not sign in.')
    } finally {
      setBusy(false)
    }
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    void signIn(username, password)
  }

  return (
    <div className="py-16">
      <Container width="narrow">
        <div className="mx-auto max-w-md">
          <p className="eyebrow mb-3">Account</p>
          <h1 className="display-lg">Sign in</h1>
          <p className="mt-3 text-[13px] text-muted">
            Your bag and orders are saved to your account.
          </p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            <Input
              label="Username"
              value={username}
              autoComplete="username"
              onChange={(event) => setUsername(event.target.value)}
              required
            />
            <Input
              label="Password"
              type="password"
              value={password}
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            {error && <ErrorNote message={error} />}

            <Button type="submit" block disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <p className="mt-6 text-[13px] text-muted">
            New here?{' '}
            <Link to="/register" className="text-ink underline underline-offset-4">
              Create an account
            </Link>
          </p>

          <div className="mt-10 border-t border-line pt-6">
            <p className="eyebrow mb-1">Demo accounts</p>
            <p className="mb-4 text-[12px] text-muted">
              This is a demo store. One click signs you in as one of the three seeded people.
            </p>
            <div className="space-y-2">
              {demoAccounts.map((account) => (
                <button
                  key={account.username}
                  type="button"
                  disabled={busy}
                  onClick={() => void signIn(account.username, account.password)}
                  className="flex w-full items-center justify-between border border-line px-4 py-3 text-left transition-colors hover:border-ink disabled:opacity-50"
                >
                  <span>
                    <span className="block text-[13px] text-ink">{account.label}</span>
                    <span className="block text-[11px] uppercase tracking-[0.1em] text-muted-light">
                      {account.note}
                    </span>
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.12em] text-clay">Sign in →</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </div>
  )
}
