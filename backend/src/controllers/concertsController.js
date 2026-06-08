const supabase = require('../config/supabase')

// GET /api/concerts — tous les concerts à venir (public)
const getConcerts = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('concerts')
      .select('*')
      .gte('date', new Date().toISOString())
      .order('date', { ascending: true })

    if (error) throw error
    return res.status(200).json(data)
  } catch (err) {
    console.error('Erreur getConcerts:', err)
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// GET /api/concerts/all — tous les concerts (admin)
const getAllConcerts = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('concerts')
      .select('*')
      .order('date', { ascending: false })

    if (error) throw error
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// GET /api/concerts/:slug
const getConcertBySlug = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('concerts')
      .select('*')
      .eq('slug', req.params.slug)
      .single()

    if (error || !data) return res.status(404).json({ error: 'Concert introuvable.' })
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// POST /api/admin/concerts — créer un concert (admin)
const createConcert = async (req, res) => {
  const { title, date, location, city, description, ticket_url, slug } = req.body

  if (!title || !date || !location || !slug) {
    return res.status(400).json({ error: 'Champs obligatoires manquants.' })
  }

  try {
    const { data, error } = await supabase
      .from('concerts')
      .insert([{ title, date, location, city, description, ticket_url, slug }])
      .select()
      .single()

    if (error) throw error
    return res.status(201).json(data)
  } catch (err) {
    console.error('Erreur createConcert:', err)
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// PUT /api/admin/concerts/:id — modifier un concert (admin)
const updateConcert = async (req, res) => {
  const { id } = req.params
  const updates = req.body

  try {
    const { data, error } = await supabase
      .from('concerts')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// DELETE /api/admin/concerts/:id — supprimer un concert (admin)
const deleteConcert = async (req, res) => {
  const { id } = req.params

  try {
    const { error } = await supabase
      .from('concerts')
      .delete()
      .eq('id', id)

    if (error) throw error
    return res.status(200).json({ message: 'Concert supprimé.' })
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

module.exports = {
  getConcerts,
  getAllConcerts,
  getConcertBySlug,
  createConcert,
  updateConcert,
  deleteConcert
}
