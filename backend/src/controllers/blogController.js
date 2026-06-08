const supabase = require('../config/supabase')

// GET /api/blog — tous les articles publiés (public)
const getPosts = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('blog_posts')
      .select('id, title, slug, excerpt, meta_title, meta_description, published_at, category')
      .eq('published', true)
      .order('published_at', { ascending: false })

    if (error) throw error
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// GET /api/blog/:slug (public)
const getPostBySlug = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('blog_posts')
      .select('*')
      .eq('slug', req.params.slug)
      .eq('published', true)
      .single()

    if (error || !data) return res.status(404).json({ error: 'Article introuvable.' })
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// GET /api/admin/blog — tous les articles dont non publiés (admin)
const getAllPosts = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('blog_posts')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// POST /api/admin/blog (admin)
const createPost = async (req, res) => {
  const {
    title, slug, content, excerpt,
    meta_title, meta_description, category, published
  } = req.body

  if (!title || !slug || !content) {
    return res.status(400).json({ error: 'Titre, slug et contenu sont requis.' })
  }

  try {
    const { data, error } = await supabase
      .from('blog_posts')
      .insert([{
        title, slug, content, excerpt,
        meta_title: meta_title || title,
        meta_description: meta_description || excerpt,
        category,
        published: published || false,
        published_at: published ? new Date().toISOString() : null
      }])
      .select()
      .single()

    if (error) throw error
    return res.status(201).json(data)
  } catch (err) {
    console.error('Erreur createPost:', err)
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// PUT /api/admin/blog/:id (admin)
const updatePost = async (req, res) => {
  const { id } = req.params
  const updates = req.body

  // Si on publie maintenant, on set la date
  if (updates.published && !updates.published_at) {
    updates.published_at = new Date().toISOString()
  }

  try {
    const { data, error } = await supabase
      .from('blog_posts')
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

// DELETE /api/admin/blog/:id (admin)
const deletePost = async (req, res) => {
  const { id } = req.params

  try {
    const { error } = await supabase
      .from('blog_posts')
      .delete()
      .eq('id', id)

    if (error) throw error
    return res.status(200).json({ message: 'Article supprimé.' })
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

module.exports = { getPosts, getPostBySlug, getAllPosts, createPost, updatePost, deletePost }
