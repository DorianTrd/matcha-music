import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import './CoursesPage.css'

const allWeekDays = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']

const CoursesPage = () => {
  const [form, setForm] = useState({
    first_name: '', last_name: '', email: '', phone: '', message: '', preferred_date: ''
  })
  const [availableDays, setAvailableDays] = useState(allWeekDays)
  const [status, setStatus] = useState(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch('/api/courses/available-days')
      .then((res) => res.json())
      .then((data) => {
        const days = Array.isArray(data?.available_days) && data.available_days.length > 0
          ? data.available_days
          : allWeekDays
        setAvailableDays(days)
      })
      .catch(() => setAvailableDays(allWeekDays))
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setStatus(null)

    try {
      const res = await fetch('/api/courses/reserve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })

      const data = await res.json()

      if (!res.ok) {
        setStatus('error')
        setMessage(data.error || 'Une erreur est survenue.')
      } else {
        setStatus('success')
        setMessage('Demande envoyée ! Mathieu vous contactera rapidement.')
        setForm({ first_name: '', last_name: '', email: '', phone: '', message: '', preferred_date: '' })
      }
    } catch {
      setStatus('error')
      setMessage('Impossible de contacter le serveur.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Cours de Guitare — MATCHA | Savoie & Haute-Savoie</title>
        <meta name="description" content="Prenez des cours de guitare avec MATCHA, musicien professionnel en Savoie et Haute-Savoie. Débutants et confirmés. Réservez votre premier cours." />
      </Helmet>

      <section className="page-header">
        <div className="container">
          <p className="page-label">Apprentissage</p>
          <h1>Cours de guitare</h1>
          <p className="page-subtitle">Débutant ou confirmé, apprenez avec un professionnel</p>
        </div>
      </section>

      <section className="section">
        <div className="container courses__layout">
          {/* Présentation */}
          <div className="courses__info">
            <h2>Pourquoi apprendre avec MATCHA ?</h2>
            <p>Fort de plusieurs années d'expérience scénique, Mathieu adapte son enseignement à chaque élève. Guitare acoustique, folk, chanson française, créations personnelles — les cours sont personnalisés selon vos objectifs.</p>

            <div className="courses__features">
              <div className="courses__feature">
                <span className="feature-icon">🎸</span>
                <div>
                  <h4>Tous niveaux</h4>
                  <p>Débutants complets ou guitaristes souhaitant progresser</p>
                </div>
              </div>
              <div className="courses__feature">
                <span className="feature-icon">📍</span>
                <div>
                  <h4>À domicile ou en ligne</h4>
                  <p>Déplacement en Savoie & Haute-Savoie ou visio</p>
                </div>
              </div>
              <div className="courses__feature">
                <span className="feature-icon">🎯</span>
                <div>
                  <h4>Programme personnalisé</h4>
                  <p>Contenu adapté à votre style et vos objectifs</p>
                </div>
              </div>
            </div>
          </div>

          {/* Formulaire de réservation */}
          <div className="courses__form-wrapper">
            <h2>Réserver un cours</h2>
            <form className="courses__form" onSubmit={handleSubmit}>
              {status && (
                <div className={`alert alert-${status}`}>{message}</div>
              )}
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="first_name">Prénom *</label>
                  <input id="first_name" name="first_name" type="text" value={form.first_name} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label htmlFor="last_name">Nom</label>
                  <input id="last_name" name="last_name" type="text" value={form.last_name} onChange={handleChange} />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="email">Email *</label>
                <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label htmlFor="phone">Téléphone</label>
                <input id="phone" name="phone" type="tel" value={form.phone} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label htmlFor="preferred_date">Jour de la semaine souhaité</label>
                <select id="preferred_date" name="preferred_date" value={form.preferred_date} onChange={handleChange}>
                  <option value="">Choisir un jour...</option>
                  {availableDays.map((day) => (
                    <option key={day} value={day}>{day}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="message">Message (niveau, objectifs...)</label>
                <textarea id="message" name="message" value={form.message} onChange={handleChange} rows={4} />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                {loading ? 'Envoi...' : 'Envoyer ma demande'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  )
}

export default CoursesPage
