import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useScrollReveal } from '../hooks/useScrollReveal'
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

  const formRef  = useScrollReveal({ delay: 0 })
  const photoRef = useScrollReveal({ delay: 0.15, y: 40 })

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
          <p className="page-subtitle">Prestation, concert, cours de guitare : écrivez-moi</p>
        </div>
      </section>

      <section className="section">
        <div className="container contact__layout">

          {/* ── Formulaire ── */}
          <div ref={formRef} className="contact__form-wrapper">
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
              <button type="submit" className="btn btn-primary contact__submit" disabled={loading}>
                {loading ? 'Envoi en cours...' : 'Envoyer le message'}
              </button>
              

              {/* ── Infos sous le bouton ── */}
              <div className="contact__below">
                <p className="contact__or">ou</p>
                <a
                  href="https://www.instagram.com/matchaoff"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact__instagram-btn"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                  <span>Contacter sur Instagram</span>
                  <span className="contact__instagram-handle">@matchaoff</span>
                </a>
                <hr className="contact__sep" />
                <div className="contact__info-row">
                  <p className="contact__info-heading">Informations</p>
                  <div className="contact__info-items">
                    <span>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                      Savoie &amp; Haute-Savoie
                    </span>
                    <span>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                      Réponse sous 24h
                    </span>
                  </div>
                </div>
              </div>
            </form>
          </div>

          {/* ── Photo ── */}
          <div ref={photoRef} className="contact__photo-col">
            <div className="contact__photo-wrap">
              <img src="/images/mathieu12.jfif" alt="Mathieu – MATCHA" />
            </div>
          </div>

        </div>
      </section>
    </>
  )
}

export default ContactPage
