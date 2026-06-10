import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import './ContactPage.css'

const ContactPage = () => {
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', phone: '', subject: '', message: '' })
  const [status, setStatus] = useState(null)
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setStatus(null)

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      const data = await res.json()

      if (!res.ok) {
        setStatus('error')
        setMsg(data.error || 'Une erreur est survenue.')
      } else {
        setStatus('success')
        setMsg('Message envoyé ! Mathieu vous répondra sous 24h.')
        setForm({ first_name: '', last_name: '', email: '', phone: '', subject: '', message: '' })
      }
    } catch {
      setStatus('error')
      setMsg('Impossible de contacter le serveur.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Contact — MATCHA Musicien</title>
        <meta name="description" content="Contactez MATCHA pour une prestation musicale, un concert, ou une demande de cours de guitare en Savoie et Haute-Savoie." />
      </Helmet>

      <section className="page-header">
        <div className="container">
          <p className="page-label">Prenons contact</p>
          <h1>Contact</h1>
          <p className="page-subtitle">Prestation, concert, cours de guitare — écrivez-moi</p>
        </div>
      </section>

      <section className="section">
        <div className="container contact__layout">

          {/* Infos */}
          <div className="contact__info">
            <h2>Disponibilités</h2>
            <p className="text-muted">Mathieu répond aux messages les jours suivants :</p>

            <div className="contact__days">
              {[
                { day: 'Lundi', available: true },
                { day: 'Mardi', available: false },
                { day: 'Mercredi', available: true },
                { day: 'Jeudi', available: false },
                { day: 'Vendredi', available: true },
                { day: 'Samedi', available: true },
                { day: 'Dimanche', available: false },
              ].map(({ day, available }) => (
                <div key={day} className={`contact__day ${available ? 'available' : 'unavailable'}`}>
                  <span className="contact__day-dot" />
                  <span>{day}</span>
                  <span className="contact__day-status">{available ? 'Disponible' : 'Repos'}</span>
                </div>
              ))}
            </div>

            <div className="contact__note">
              <p>⏱ Réponse sous <strong>24h</strong> les jours disponibles.</p>
              <p>📍 Basé en <strong>Savoie & Haute-Savoie</strong></p>
            </div>

            <div className="contact__socials">
              <p className="text-muted" style={{ marginBottom: '0.75rem' }}>Retrouvez MATCHA sur les réseaux :</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                <a href="https://www.instagram.com/matcha" target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ fontSize: '0.85rem', padding: '0.4rem 0.75rem' }}>Instagram</a>
                <a href="https://www.youtube.com/@matcha" target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ fontSize: '0.85rem', padding: '0.4rem 0.75rem' }}>YouTube</a>
                <a href="https://open.spotify.com/artist/matcha" target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ fontSize: '0.85rem', padding: '0.4rem 0.75rem' }}>Spotify</a>
              </div>
            </div>
          </div>

          {/* Formulaire */}
          <div className="contact__form-wrapper">
            <h2>Envoyer un message</h2>
            <form onSubmit={handleSubmit}>
              {status && (
                <div className={`alert alert-${status}`}>{msg}</div>
              )}
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="first_name">Prénom *</label>
                  <input id="first_name" name="first_name" value={form.first_name} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label htmlFor="last_name">Nom</label>
                  <input id="last_name" name="last_name" value={form.last_name} onChange={handleChange} />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="email">Email *</label>
                <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label htmlFor="phone">Téléphone (optionnel)</label>
                <input id="phone" name="phone" type="tel" value={form.phone} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label htmlFor="subject">Objet</label>
                <select id="subject" name="subject" value={form.subject} onChange={handleChange}>
                  <option value="">Choisir un objet...</option>
                  <option value="prestation">Prestation musicale</option>
                  <option value="cours">Cours de guitare</option>
                  <option value="concert">Concert / Événement</option>
                  <option value="autre">Autre</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="message">Message *</label>
                <textarea id="message" name="message" value={form.message} onChange={handleChange} rows={5} required />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                {loading ? 'Envoi...' : 'Envoyer le message'}
              </button>
            </form>
          </div>

        </div>
      </section>
    </>
  )
}

export default ContactPage
