import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useAuth } from '../../context/AuthContext'
import './AdminLayout.css'

const AdminDashboard = () => {
  const { admin, logout, token } = useAuth()
  const [stats, setStats] = useState({ concerts: 0, reservations: 0, subscribers: 0, messages: 0 })

  useEffect(() => {
    const headers = { Authorization: `Bearer ${token}` }

    Promise.all([
      fetch('/api/concerts/admin/all', { headers }).then(r => r.json()),
      fetch('/api/courses/reservations', { headers }).then(r => r.json()),
      fetch('/api/newsletter/subscribers', { headers }).then(r => r.json()),
      fetch('/api/contact/admin/messages', { headers }).then(r => r.json()),
    ]).then(([concerts, reservations, subscribers, messages]) => {
      setStats({
        concerts: Array.isArray(concerts) ? concerts.length : 0,
        reservations: Array.isArray(reservations) ? reservations.filter(r => r.status === 'pending').length : 0,
        subscribers: Array.isArray(subscribers) ? subscribers.length : 0,
        messages: Array.isArray(messages) ? messages.filter(m => !m.read).length : 0,
      })
    }).catch(console.error)
  }, [token])

  return (
    <>
      <Helmet>
        <title>Dashboard Admin — MATCHA</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="admin-layout">
        {/* Sidebar */}
        <aside className="admin-sidebar">
          <div className="admin-sidebar__logo">MATCHA</div>
          <nav className="admin-sidebar__nav">
            <Link to="/admin" className="admin-nav-link active">Dashboard</Link>
            <Link to="/admin/concerts" className="admin-nav-link">🎵 Concerts</Link>
            <Link to="/admin/courses" className="admin-nav-link">🎸 Réservations cours</Link>
            <Link to="/admin/blog" className="admin-nav-link">✍️ Blog</Link>
            <Link to="/admin/newsletter" className="admin-nav-link">📧 Newsletter</Link>
            <Link to="/admin/messages" className="admin-nav-link">💬 Messages</Link>
          </nav>
          <div className="admin-sidebar__footer">
            <span className="admin-user">{admin?.email}</span>
            <button onClick={logout} className="btn btn-outline" style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem' }}>
              Déconnexion
            </button>
          </div>
        </aside>

        {/* Contenu */}
        <main className="admin-main">
          <div className="admin-header">
            <h1>Bonjour Mathieu 👋</h1>
            <p className="text-muted">Voici un résumé de votre activité</p>
          </div>

          <div className="admin-stats">
            <div className="stat-card">
              <span className="stat-value">{stats.concerts}</span>
              <span className="stat-label">Concerts programmés</span>
              <Link to="/admin/concerts" className="stat-link">Gérer →</Link>
            </div>
            <div className="stat-card stat-card--alert">
              <span className="stat-value">{stats.reservations}</span>
              <span className="stat-label">Réservations en attente</span>
              <Link to="/admin/courses" className="stat-link">Voir →</Link>
            </div>
            <div className="stat-card">
              <span className="stat-value">{stats.subscribers}</span>
              <span className="stat-label">Abonnés newsletter</span>
              <Link to="/admin/newsletter" className="stat-link">Voir →</Link>
            </div>
            <div className="stat-card stat-card--alert">
              <span className="stat-value">{stats.messages}</span>
              <span className="stat-label">Messages non lus</span>
              <Link to="/admin/messages" className="stat-link">Lire →</Link>
            </div>
          </div>

          <div className="admin-quick-actions">
            <h2>Actions rapides</h2>
            <div className="quick-actions-grid">
              <Link to="/admin/concerts" className="quick-action">
                <span>🎵</span>
                <span>Ajouter un concert</span>
              </Link>
              <Link to="/admin/blog" className="quick-action">
                <span>✍️</span>
                <span>Écrire un article</span>
              </Link>
              <Link to="/admin/courses" className="quick-action">
                <span>🎸</span>
                <span>Voir les réservations</span>
              </Link>
              <a href="/" target="_blank" rel="noopener noreferrer" className="quick-action">
                <span>👁️</span>
                <span>Voir le site public</span>
              </a>
            </div>
          </div>
        </main>
      </div>
    </>
  )
}

export default AdminDashboard
