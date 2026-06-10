const NewsletterService = require('../services/newsletterService')

const newsletterService = new NewsletterService()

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

// DELETE /api/newsletter/unsubscribe (public, via lien dans email)
const unsubscribe = async (req, res) => {
  const { email } = req.query

  if (!email) {
    return res.status(400).json({ error: 'Email requis.' })
  }

  try {
    const result = await newsletterService.unsubscribe(email)
    return res.status(result.status).json(result.body)
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// GET /api/admin/newsletter — liste des abonnés (admin)
const getSubscribers = async (req, res) => {
  try {
    const data = await newsletterService.getSubscribers()
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

module.exports = { subscribe, unsubscribe, getSubscribers }
