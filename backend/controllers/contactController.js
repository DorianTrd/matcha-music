const ContactService = require('../services/contactService')

const contactService = new ContactService()

// POST /api/contact (public)
const sendContact = async (req, res) => {
  const { first_name, last_name, email, phone, subject, message } = req.body

  if (!first_name || !email || !message) {
    return res.status(400).json({ error: 'Prénom, email et message sont requis.' })
  }

  if (message.length > 1000) {
    return res.status(400).json({ error: 'Le message ne peut pas dépasser 1000 caractères.' })
  }

  try {
    await contactService.sendContact(req.body)

    return res.status(201).json({ message: 'Message envoyé avec succès.' })
  } catch (err) {
    console.error('Erreur sendContact:', err)
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// GET /api/admin/contact — tous les messages reçus (admin)
const getMessages = async (req, res) => {
  try {
    const data = await contactService.getMessages()
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// PUT /api/admin/contact/:id/read — marquer lu ou non lu (admin)
const updateReadStatus = async (req, res) => {
  const { id } = req.params
  const { read } = req.body

  if (typeof read !== 'boolean') {
    return res.status(400).json({ error: 'Statut de lecture invalide.' })
  }

  try {
    const data = await contactService.setReadStatus(id, read)
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// DELETE /api/contact/admin/messages/:id (admin)
const deleteMessage = async (req, res) => {
  const { id } = req.params

  try {
    await contactService.deleteMessage(id)
    return res.status(200).json({ message: 'Message supprimé.' })
  } catch (err) {
    console.error('Erreur deleteMessage:', err)
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

module.exports = { sendContact, getMessages, updateReadStatus, deleteMessage }
