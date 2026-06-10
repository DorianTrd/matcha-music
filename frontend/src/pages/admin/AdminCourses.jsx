import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useAuth } from '../../context/AuthContext'
import './AdminLayout.css'

const AdminCourses = () => {
  const { token, logout } = useAuth()
  const allWeekDays = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']
  const [reservations, setReservations] = useState([])
  const [availableDays, setAvailableDays] = useState(allWeekDays)
  const [savingDays, setSavingDays] = useState(false)
  const [daysFeedback, setDaysFeedback] = useState(null)
  const [loading, setLoading] = useState(true)
  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    Promise.all([
      fetch('/api/courses/reservations', { headers }).then((r) => r.json()),
      fetch('/api/courses/available-days').then((r) => r.json())
    ])
      .then(([reservationsData, daysData]) => {
        setReservations(Array.isArray(reservationsData) ? reservationsData : [])
        setAvailableDays(Array.isArray(daysData?.available_days) ? daysData.available_days : allWeekDays)
        setLoading(false)
      })
      .catch(() => {
        setLoading(false)
      })
  }, [])

  const toggleDay = (day) => {
    setDaysFeedback(null)
    setAvailableDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    )
  }

  const saveAvailableDays = async () => {
    setSavingDays(true)
    setDaysFeedback(null)

    try {
      const sortedDays = allWeekDays.filter((day) => availableDays.includes(day))
      const res = await fetch('/api/courses/admin/available-days', {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ available_days: sortedDays })
      })

      const data = await res.json()

      if (!res.ok) {
        setDaysFeedback({ type: 'error', text: data.error || 'Erreur lors de la sauvegarde.' })
        return
      }

      setAvailableDays(Array.isArray(data.available_days) ? data.available_days : sortedDays)
      setDaysFeedback({ type: 'success', text: 'Jours souhaités mis à jour.' })
    } catch {
      setDaysFeedback({ type: 'error', text: 'Impossible de contacter le serveur.' })
    } finally {
      setSavingDays(false)
    }
  }

  const updateStatus = async (id, status) => {
    await fetch(`/api/courses/reservations/${id}`, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    })
    setReservations(prev => prev.map(r => r.id === id ? { ...r, status } : r))
  }

  const replyToReservation = (reservation) => {
    const subject = encodeURIComponent('Réponse à votre demande de cours')
    const body = encodeURIComponent(`Bonjour ${reservation.first_name || ''},\n\n`)
    const mailto = `mailto:${reservation.email}?subject=${subject}&body=${body}`
    window.open(mailto, '_blank', 'noopener,noreferrer')
  }

  const getPreferredDayLabel = (value) => {
    if (!value) return '—'

    const weekDays = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']
    if (weekDays.includes(value)) return value

    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value

    return date.toLocaleDateString('fr-FR', { weekday: 'long' })
  }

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

          <section className="card" style={{ marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Jours souhaités disponibles</h2>
            <p className="text-muted" style={{ marginBottom: '0.75rem' }}>
              Ces jours sont proposés dans le formulaire public des cours.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
              {allWeekDays.map((day) => (
                <label key={day} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={availableDays.includes(day)}
                    onChange={() => toggleDay(day)}
                  />
                  {day}
                </label>
              ))}
            </div>
            {daysFeedback && (
              <div className={`alert alert-${daysFeedback.type}`} style={{ marginBottom: '0.75rem' }}>
                {daysFeedback.text}
              </div>
            )}
            <button className="btn btn-primary" onClick={saveAvailableDays} disabled={savingDays}>
              {savingDays ? 'Enregistrement...' : 'Enregistrer les jours'}
            </button>
          </section>

          {loading ? <p className="text-muted">Chargement...</p> : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr><th>Nom</th><th>Email</th><th>Téléphone</th><th>Jour souhaité</th><th>Statut</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {reservations.map(r => (
                    <tr key={r.id}>
                      <td>{r.first_name} {r.last_name}</td>
                      <td>{r.email}</td>
                      <td>{r.phone || '—'}</td>
                      <td>{getPreferredDayLabel(r.preferred_date)}</td>
                      <td><span className={`badge badge-${r.status}`}>{statusLabel[r.status]}</span></td>
                      <td style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <button onClick={() => replyToReservation(r)} className="btn btn-primary" style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }}>Répondre</button>
                        <button onClick={() => updateStatus(r.id, r.status === 'confirmed' ? 'pending' : 'confirmed')} className="btn btn-outline" style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }}>
                          {r.status === 'confirmed' ? 'Remettre en attente' : 'Marquer confirmé'}
                        </button>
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
