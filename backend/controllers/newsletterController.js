const NewsletterService = require('../services/newsletterService')

const newsletterService = new NewsletterService()

const unsubscribePage = (title, message) => `
  <!DOCTYPE html>
  <html lang="fr">
    <head>
      <meta charset="UTF-8" />
      <title>${title} — MATCHA</title>
      <style>
        body { font-family: Arial, sans-serif; background: #0d0d0d; color: #fff; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
        .box { text-align: center; padding: 2rem; max-width: 420px; }
      </style>
    </head>
    <body>
      <div class="box">
        <h1>${title}</h1>
        <p>${message}</p>
      </div>
    </body>
  </html>
`

// POST /api/newsletter/subscribe (public)
const subscribe = async (req, res) => {
  const { email, first_name } = req.body

  if (!email) {
    return res.status(400).json({ error: 'Email requis.' })
  }

  try {
    const result = await newsletterService.subscribe(email, first_name)
    return res.status(result.status).json(result.body)
  } catch (err) {
    console.error('Erreur subscribe:', err)
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// GET /api/newsletter/unsubscribe?token=xxx (public, via lien dans l'email)
const unsubscribe = async (req, res) => {
  const { token } = req.query

  if (!token) {
    return res.status(400).send(unsubscribePage('Lien invalide', 'Ce lien de désinscription est invalide.'))
  }

  try {
    const email = await newsletterService.unsubscribeByToken(token)
    return res.status(200).send(unsubscribePage('Désinscription confirmée', `${email} a bien été retiré de la newsletter MATCHA.`))
  } catch (err) {
    if (err.code === 'INVALID_TOKEN') {
      return res.status(400).send(unsubscribePage('Lien invalide', 'Ce lien de désinscription est invalide ou a expiré.'))
    }
    console.error('Erreur unsubscribe:', err)
    return res.status(500).send(unsubscribePage('Erreur', 'Une erreur est survenue, réessayez plus tard.'))
  }
}

// GET /api/newsletter/subscribers (admin)
const getSubscribers = async (req, res) => {
  try {
    const data = await newsletterService.getSubscribers()
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// POST /api/newsletter/admin/send (admin) — envoie une newsletter à tous les abonnés actifs
const sendCampaign = async (req, res) => {
  const { subject, message } = req.body

  if (!subject || !message) {
    return res.status(400).json({ error: 'Sujet et message sont requis.' })
  }

  try {
    const result = await newsletterService.sendCampaign(subject, message)
    return res.status(200).json({
      message: `Newsletter envoyée à ${result.sent}/${result.total} abonné(s).`,
      ...result
    })
  } catch (err) {
    console.error('Erreur sendCampaign:', err)
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// DELETE /api/newsletter/admin/:id (admin)
const deleteSubscriber = async (req, res) => {
  const { id } = req.params

  try {
    await newsletterService.deleteSubscriber(id)
    return res.status(200).json({ message: 'Abonné supprimé.' })
  } catch (err) {
    console.error('Erreur deleteSubscriber:', err)
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// POST /api/newsletter/webhook/brevo?secret=xxx (appelé par Brevo, pas par l'admin)
const SUPPRESSION_EVENTS = ['unsubscribed', 'hardBounce', 'blocked', 'spam', 'invalid']

const brevoWebhook = async (req, res) => {
  if (req.query.secret !== process.env.BREVO_WEBHOOK_SECRET) {
    return res.status(401).json({ error: 'Secret invalide.' })
  }

  const { event, email } = req.body || {}

  try {
    if (email && SUPPRESSION_EVENTS.includes(event)) {
      await newsletterService.deleteByEmail(email)
    }
    return res.status(200).json({ received: true })
  } catch (err) {
    console.error('Erreur brevoWebhook:', err)
    return res.status(200).json({ received: true })
  }
}

module.exports = { subscribe, unsubscribe, getSubscribers, sendCampaign, deleteSubscriber, brevoWebhook }
