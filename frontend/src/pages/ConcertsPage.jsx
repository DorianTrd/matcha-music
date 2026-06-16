import { useState, useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import { useScrollReveal } from '../hooks/useScrollReveal'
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

  const headerRef  = useScrollReveal({ delay: 0 })
  const listRef    = useScrollReveal({ delay: 0.1 })

  return (
    <>
      <Helmet>
        <title>Concerts & Dates — MATCHA Guitariste Savoie</title>
        <meta name="description" content="Retrouvez toutes les dates de concerts de MATCHA en Savoie, Haute-Savoie et Auvergne-Rhône-Alpes." />
      </Helmet>

      <section className="page-header">
        <div className="container">
          <p className="page-label">Agenda</p>
          <h1>Concerts &amp; Dates</h1>
          <p className="page-subtitle">MATCHA en live, Savoie &amp; Haute-Savoie</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {loading && <p className="concerts-state">Chargement des dates...</p>}
          {error && <p className="concerts-state concerts-state--error">{error}</p>}
          {!loading && !error && concerts.length === 0 && (
            <p className="concerts-state">Aucun concert programmé pour le moment. Revenez bientôt !</p>
          )}

          <div ref={listRef} className="concerts-list">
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
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                      {concert.location}{concert.city ? `, ${concert.city}` : ''}
                    </p>
                    {concert.description && (
                      <p className="concert-card__desc">{concert.description}</p>
                    )}
                    <span className="concert-card__time">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                      {time}
                    </span>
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
