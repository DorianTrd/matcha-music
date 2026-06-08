import { useState } from 'react'
import './NewsletterWidget.css'

const NewsletterWidget = () => {
  const [email, setEmail] = useState('')
  const [firstName, setFirstName] = useState('')
  const [status, setStatus] = useState(null) // 'success' | 'error'
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setStatus(null)

    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, first_name: firstName })
      })

      const data = await res.json()

      if (!res.ok) {
        setStatus('error')
        setMessage(data.error || 'Une erreur est survenue.')
      } else {
        setStatus('success')
        setMessage('Inscription réussie ! Merci pour votre soutien 🎸')
        setEmail('')
        setFirstName('')
      }
    } catch {
      setStatus('error')
      setMessage('Impossible de contacter le serveur.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="newsletter">
      <div className="newsletter__inner">
        <div className="newsletter__text">
          <h2>Restez dans la boucle</h2>
          <p>Concerts, nouveautés musicales, dates de cours — recevez les actus de MATCHA directement dans votre boîte mail.</p>
        </div>
        <form className="newsletter__form" onSubmit={handleSubmit}>
          {status && (
            <div className={`alert alert-${status}`}>{message}</div>
          )}
          <div className="newsletter__fields">
            <input
              type="text"
              placeholder="Votre prénom"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <input
              type="email"
              placeholder="Votre adresse email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Inscription...' : "S'inscrire"}
            </button>
          </div>
          <p className="newsletter__legal">
            Pas de spam. Désabonnement possible à tout moment.
          </p>
        </form>
      </div>
    </div>
  )
}

export default NewsletterWidget
