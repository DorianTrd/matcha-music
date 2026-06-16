import { useEffect, useRef, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { gsap, ScrollTrigger } from '../utils/gsap'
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

  const infoRef = useRef(null)
  const formRef = useRef(null)

  useEffect(() => {
    fetch('/api/courses/available-days')
      .then(res => res.json())
      .then(data => {
        const days = Array.isArray(data?.available_days) && data.available_days.length > 0
          ? data.available_days : allWeekDays
        setAvailableDays(days)
      })
      .catch(() => setAvailableDays(allWeekDays))
  }, [])

  useEffect(() => {
    const elements = [infoRef.current, formRef.current].filter(Boolean)
    elements.forEach((el, i) => {
      gsap.set(el, { opacity: 0, y: 28 })
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        onEnter: () => gsap.to(el, { opacity: 1, y: 0, duration: 0.7, delay: i * 0.1, ease: 'power3.out' }),
      })
      return () => st.kill()
    })
  }, [])

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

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
        <meta name="description" content="Prenez des cours de guitare avec Mathieu (MATCHA), musicien en Savoie et Haute-Savoie. Débutants et confirmés. Guitare acoustique, folk, chanson." />
      </Helmet>

      <section className="page-header">
        <div className="container">
          <p className="page-label">Apprentissage</p>
          <h1>Cours de guitare</h1>
          <p className="page-subtitle">Débutant ou confirmé, à votre rythme, à votre style</p>
        </div>
      </section>

      <section className="section">
        <div className="container courses__layout">

          {/* ── Info ── */}
          <div ref={infoRef} className="courses__info">

            <div className="courses__intro">
              <h2>Comment ça se passe ?</h2>
              <p>
                J'enseigne la guitare depuis plusieurs années, en parallèle de ma vie de musicien
                sur scène. Chaque élève est différent, je m'adapte à ce que vous voulez faire,
                pas l'inverse. Que vous ayez envie de jouer vos chansons préférées, d'explorer
                le fingerpicking ou d'écrire vos propres morceaux, on part de là.
              </p>
              <p>
                Les cours se déroulent à domicile en Savoie et Haute-Savoie, ou en visio selon
                votre préférence. Durée habituelle : 45 min à 1h selon l'âge et le niveau.
              </p>
            </div>

            <div className="courses__pills">
              <span className="courses__pill">Guitare acoustique</span>
              <span className="courses__pill">Folk &amp; chanson</span>
              <span className="courses__pill">Fingerpicking</span>
              <span className="courses__pill">Composition</span>
              <span className="courses__pill">Tous niveaux</span>
              <span className="courses__pill">Dès 8 ans</span>
            </div>

            <div className="courses__details">
              <div className="courses__detail-row">
                <div className="courses__detail-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                </div>
                <div>
                  <strong>Déplacement à domicile</strong>
                  <p>Savoie &amp; Haute-Savoie, ou en visioconférence</p>
                </div>
              </div>
              <div className="courses__detail-row">
                <div className="courses__detail-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                </div>
                <div>
                  <strong>45 min à 1h par séance</strong>
                  <p>Rythme hebdomadaire conseillé, ajustable selon vos disponibilités</p>
                </div>
              </div>
              <div className="courses__detail-row">
                <div className="courses__detail-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>
                </div>
                <div>
                  <strong>Premier cours d'essai</strong>
                  <p>On se rencontre, on discute de vos objectifs, on joue un peu</p>
                </div>
              </div>
            </div>

          </div>

          {/* ── Form ── */}
          <div ref={formRef} className="courses__form-wrapper">
            <h2>Prendre contact</h2>
            <p className="courses__form-intro">
              Laissez-moi vos coordonnées et je vous réponds sous 24h pour qu'on trouve
              un créneau ensemble.
            </p>
            <form className="courses__form" onSubmit={handleSubmit}>
              {status && <div className={`alert alert-${status}`}>{message}</div>}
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
                <label htmlFor="preferred_date">Jour de la semaine préféré</label>
                <select id="preferred_date" name="preferred_date" value={form.preferred_date} onChange={handleChange}>
                  <option value="">Peu importe / à définir...</option>
                  {availableDays.map(day => (
                    <option key={day} value={day}>{day}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="message">Quelques mots sur votre niveau et vos envies</label>
                <textarea id="message" name="message" value={form.message} onChange={handleChange} rows={4} placeholder="Ex : je suis débutant complet, j'aimerais apprendre quelques accords de base..." />
              </div>
              <button type="submit" className="btn btn-primary courses__submit" disabled={loading}>
                {loading ? 'Envoi...' : 'Envoyer →'}
              </button>
            </form>
          </div>

        </div>
      </section>
    </>
  )
}

export default CoursesPage
