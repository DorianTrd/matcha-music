const supabase = require('../config/supabase')

// POST /api/contact (public)
const sendContact = async (req, res) => {
  const { first_name, last_name, email, subject, message } = req.body

  if (!first_name || !email || !message) {
    return res.status(400).json({ error: 'Prénom, email et message sont requis.' })
  }

  try {
    // Sauvegarder en BDD
    const { error } = await supabase
      .from('contact_messages')
      .insert([{ first_name, last_name, email, subject, message, read: false }])

    if (error) throw error

    return res.status(201).json({ message: 'Message envoyé avec succès.' })
  } catch (err) {
    console.error('Erreur sendContact:', err)
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// GET /api/admin/contact — tous les messages reçus (admin)
const getMessages = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// PUT /api/admin/contact/:id/read — marquer comme lu (admin)
const markAsRead = async (req, res) => {
  const { id } = req.params

  try {
    const { data, error } = await supabase
      .from('contact_messages')
      .update({ read: true })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

module.exports = { sendContact, getMessages, markAsRead }
