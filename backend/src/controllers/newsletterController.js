const supabase = require('../config/supabase')

// POST /api/newsletter/subscribe (public)
const subscribe = async (req, res) => {
  const { email, first_name } = req.body

  if (!email) {
    return res.status(400).json({ error: 'Email requis.' })
  }

  try {
    // Vérifier si déjà inscrit
    const { data: existing } = await supabase
      .from('newsletter_subscribers')
      .select('id, active')
      .eq('email', email.toLowerCase())
      .single()

    if (existing) {
      if (existing.active) {
        return res.status(409).json({ error: 'Cet email est déjà inscrit.' })
      } else {
        // Réactiver l'abonnement
        await supabase
          .from('newsletter_subscribers')
          .update({ active: true })
          .eq('id', existing.id)
        return res.status(200).json({ message: 'Abonnement réactivé avec succès.' })
      }
    }

    const { data, error } = await supabase
      .from('newsletter_subscribers')
      .insert([{ email: email.toLowerCase(), first_name, active: true }])
      .select()
      .single()

    if (error) throw error
    return res.status(201).json({ message: 'Inscription réussie !', data })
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
    const { error } = await supabase
      .from('newsletter_subscribers')
      .update({ active: false })
      .eq('email', email.toLowerCase())

    if (error) throw error
    return res.status(200).json({ message: 'Désinscription effectuée.' })
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// GET /api/admin/newsletter — liste des abonnés (admin)
const getSubscribers = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('newsletter_subscribers')
      .select('*')
      .eq('active', true)
      .order('created_at', { ascending: false })

    if (error) throw error
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

module.exports = { subscribe, unsubscribe, getSubscribers }
