import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import './AdminLayout.css'

const NAV_ITEMS = [
  { to: '/admin', key: 'dashboard', icon: '📊', label: 'Dashboard' },
  { to: '/admin/concerts', key: 'concerts', icon: '🎵', label: 'Concerts' },
  { to: '/admin/courses', key: 'courses', icon: '🎸', label: 'Réservations' },
  { to: '/admin/blog', key: 'blog', icon: '✍️', label: 'Blog' },
  { to: '/admin/newsletter', key: 'newsletter', icon: '📧', label: 'Newsletter' },
  { to: '/admin/messages', key: 'messages', icon: '💬', label: 'Messages' },
]

const AdminLayout = ({ active, children }) => {
  const { admin, logout } = useAuth()
  const [open, setOpen] = useState(false)

  return (
    <div className="admin-layout">
      <header className="admin-topbar">
        <button
          className="admin-topbar__toggle"
          onClick={() => setOpen(true)}
          aria-label="Ouvrir le menu"
        >
          <span /><span /><span />
        </button>
        <span className="admin-topbar__logo">MATCHA</span>
      </header>

      {open && <div className="admin-sidebar__backdrop" onClick={() => setOpen(false)} />}

      <aside className={`admin-sidebar ${open ? 'open' : ''}`}>
        <div className="admin-sidebar__logo">
          MATCHA
          <button
            className="admin-sidebar__close"
            onClick={() => setOpen(false)}
            aria-label="Fermer le menu"
          >
            ✕
          </button>
        </div>
        <nav className="admin-sidebar__nav">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.key}
              to={item.to}
              className={`admin-nav-link ${active === item.key ? 'active' : ''}`}
              onClick={() => setOpen(false)}
            >
              {item.icon} {item.label}
            </Link>
          ))}
        </nav>
        <div className="admin-sidebar__footer">
          <span className="admin-user">{admin?.email}</span>
          <button
            onClick={logout}
            className="btn btn-outline"
            style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem' }}
          >
            Déconnexion
          </button>
        </div>
      </aside>

      <main className="admin-main">{children}</main>
    </div>
  )
}

export default AdminLayout
