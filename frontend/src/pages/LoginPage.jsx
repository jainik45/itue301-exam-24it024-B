import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API_URL } from '../api'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { customer, token, role, login } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nextRole, setNextRole] = useState('customer')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const isRegister = mode === 'register'

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (isRegister && !name.trim()) {
      setError('Enter your name to register.')
      return
    }
    if (!email.trim() || !password) {
      setError('Enter your email and password.')
      return
    }

    const endpoint = isRegister ? '/api/v1/auth/register' : '/api/v1/auth/login'
    const payload = isRegister
      ? { name: name.trim(), email: email.trim(), password, role: nextRole }
      : { email: email.trim(), password }

    setLoading(true)
    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        setError(data.message || data.error || 'Authentication failed. Please try again.')
        return
      }

      login(data)
      const resolvedRole = data.user?.role || data.role || 'customer'
      navigate(resolvedRole === 'agent' ? '/agent' : '/book')
    } catch {
      setError('Unable to reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (token) {
    return (
      <section className="panel narrow">
        <p className="eyebrow">Signed in</p>
        <h1>Welcome back, {customer}</h1>
        <p className="lede">
          You are signed in as <strong>{role}</strong>. Use the menu to book a parcel or review your shipments.
        </p>
        <div className="button-row">
          <Link className="button" to="/book">
            Book a parcel
          </Link>
          <Link className="button button-secondary" to="/my-parcels">
            My parcels
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="panel narrow">
      <p className="eyebrow">Customer & agent access</p>
      <h1>{isRegister ? 'Create a SwiftParcel account' : 'Sign in to SwiftParcel'}</h1>
      <p className="lede">
        {isRegister
          ? 'Register a new account with the SwiftParcel API.'
          : 'Sign in using your registered email and password.'}
      </p>

      <div className="tab-row" role="tablist" aria-label="Authentication mode">
        <button
          type="button"
          className={!isRegister ? 'tab-button active' : 'tab-button'}
          onClick={() => {
            setMode('login')
            setError('')
          }}
        >
          Login
        </button>
        <button
          type="button"
          className={isRegister ? 'tab-button active' : 'tab-button'}
          onClick={() => {
            setMode('register')
            setError('')
          }}
        >
          Register
        </button>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        {isRegister && (
          <label htmlFor="customer-name">
            Name
            <input
              id="customer-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Nimal Perera"
              autoComplete="name"
            />
          </label>
        )}

        <label htmlFor="email">
          Email
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </label>

        <label htmlFor="password">
          Password
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
          />
        </label>

        {isRegister && (
          <label htmlFor="role">
            Role
            <select id="role" value={nextRole} onChange={(event) => setNextRole(event.target.value)}>
              <option value="customer">Customer</option>
              <option value="agent">Agent</option>
            </select>
          </label>
        )}

        {error && <p className="form-error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'Please wait…' : isRegister ? 'Register' : 'Login'}
        </button>
      </form>
    </section>
  )
}
