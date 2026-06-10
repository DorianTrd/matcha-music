import { useState, useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import './ConcertsPage.css'

const ConcertsPage = () => {
  const [concerts, setConcerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch('/api/concerts')
      .then(res => res.json())
      .then(data => { setConcerts(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => { setError('Impossible de charger les concerts.'); setLoading(false) })
  }, [])

  const formatDate = (dateStr) => {
    const d = new Date(dateStr)
    return {
      day: d.toLocaleDateString('fr-FR', { day: '2-digit' }),
      month: d.toLocaleDateString('fr-FR', { month: 'short' }).toUpperCase(),
      year: d.getFullYear(),
      time: d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    }
  }

  return (
    <>
      <Helmet>
        <title>Concerts & Dates — MATCHA Guitariste Savoie</title>
        <meta name="description" content="Retrouvez toutes les dates de concerts de MATCHA en Savoie, Haute-Savoie et Auvergne-Rhône-Alpes. Réservez vos places dès maintenant." />
      </Helmet>

      <section className="page-header">
        <div className="container">
          <p className="page-label">Agenda</p>
          <h1>Concerts & Dates</h1>
          <p className="page-subtitle">MATCHA en live près de chez vous</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {loading && <p className="text-muted">Chargement des dates...</p>}
          {error && <p className="text-error">{error}</p>}
          {!loading && !error && concerts.length === 0 && (
            <p className="text-muted">Aucun concert programmé pour le moment. Revenez bientôt !</p>
          )}

          <div className="concerts-list">
            {concerts.map(concert => {
              const { day, month, year, time } = formatDate(concert.date)
              return (
                <div key={concert.id} className="concert-card">
                  <div className="concert-card__date">
                    <span className="concert-card__day">{day}</span>
                    <span className="concert-card__month">{month}</span>
                    <span className="concert-card__year">{year}</span>
                  </div>
                  <div className="concert-card__info">
                    <h3>{concert.title}</h3>
                    <p className="concert-card__location">
                      📍 {concert.location}{concert.city ? `, ${concert.city}` : ''}
                    </p>
                    {concert.description && (
                      <p className="concert-card__desc">{concert.description}</p>
                    )}
                    <span className="concert-card__time">🕐 {time}</span>
                  </div>
                  {concert.ticket_url && (
                    <div className="concert-card__action">
                      <a href={concert.ticket_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                        Voir le lieu
                      </a>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}

export default ConcertsPage
