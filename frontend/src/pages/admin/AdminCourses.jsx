import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useAuth } from '../../context/AuthContext'
import './AdminLayout.css'

const AdminCourses = () => {
  const { token, logout } = useAuth()
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    fetch('/api/courses/reservations', { headers })
      .then(r => r.json())
      .then(data => { setReservations(Array.isArray(data) ? data : []); setLoading(false) })
  }, [])

  const updateStatus = async (id, status) => {
    await fetch(`/api/courses/reservations/${id}`, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    })
    setReservations(prev => prev.map(r => r.id === id ? { ...r, status } : r))
  }

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR') : '—'

  const statusLabel = { pending: 'En attente', confirmed: 'Confirmé', cancelled: 'Annulé' }

  return (
    <>
      <Helmet><title>Réservations — Admin MATCHA</title><meta name="robots" content="noindex" /></Helmet>
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div className="admin-sidebar__logo">MATCHA</div>
          <nav className="admin-sidebar__nav">
            <Link to="/admin" className="admin-nav-link">Dashboard</Link>
            <Link to="/admin/concerts" className="admin-nav-link">🎵 Concerts</Link>
            <Link to="/admin/courses" className="admin-nav-link active">🎸 Réservations</Link>
            <Link to="/admin/blog" className="admin-nav-link">✍️ Blog</Link>
            <Link to="/admin/newsletter" className="admin-nav-link">📧 Newsletter</Link>
            <Link to="/admin/messages" className="admin-nav-link">💬 Messages</Link>
          </nav>
          <div className="admin-sidebar__footer">
            <button onClick={logout} className="btn btn-outline" style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem' }}>Déconnexion</button>
          </div>
        </aside>

        <main className="admin-main">
          <div className="admin-header">
            <h1>Réservations cours</h1>
            <p className="text-muted">{reservations.filter(r => r.status === 'pending').length} en attente</p>
          </div>

          {loading ? <p className="text-muted">Chargement...</p> : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr><th>Nom</th><th>Email</th><th>Téléphone</th><th>Date souhaitée</th><th>Statut</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {reservations.map(r => (
                    <tr key={r.id}>
                      <td>{r.first_name} {r.last_name}</td>
                      <td>{r.email}</td>
                      <td>{r.phone || '—'}</td>
                      <td>{formatDate(r.preferred_date)}</td>
                      <td><span className={`badge badge-${r.status}`}>{statusLabel[r.status]}</span></td>
                      <td style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        {r.status === 'pending' && (
                          <>
                            <button onClick={() => updateStatus(r.id, 'confirmed')} className="btn btn-primary" style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }}>Confirmer</button>
                            <button onClick={() => updateStatus(r.id, 'cancelled')} className="btn btn-danger" style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }}>Annuler</button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                  {reservations.length === 0 && (
                    <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>Aucune réservation</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </>
  )
}

export default AdminCourses
