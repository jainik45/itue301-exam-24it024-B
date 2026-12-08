import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function NavBar() {
  const { customer, token, role, logout } = useAuth()

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        SwiftParcel
      </Link>

      <nav className="nav-links">
        {token ? (
          <>
            <Link to="/book">Book</Link>
            <Link to="/my-parcels">My Parcels</Link>
            {role === 'agent' && <Link to="/agent">Agent</Link>}
          </>
        ) : (
          <Link to="/">Login</Link>
        )}
      </nav>

      {token && (
        <div className="nav-user">
          <span>
            {customer} · {role}
          </span>
          <button type="button" onClick={logout}>
            Logout
          </button>
        </div>
      )}
    </header>
  )
}
