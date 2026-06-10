const BlogService = require('../services/blogService')

const blogService = new BlogService()

// GET /api/blog — tous les articles publiés (public)
const getPosts = async (req, res) => {
  try {
    const data = await blogService.getPosts()
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// GET /api/blog/:slug (public)
const getPostBySlug = async (req, res) => {
  try {
    const data = await blogService.getPostBySlug(req.params.slug)

    if (!data) return res.status(404).json({ error: 'Article introuvable.' })
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// GET /api/admin/blog — tous les articles dont non publiés (admin)
const getAllPosts = async (req, res) => {
  try {
    const data = await blogService.getAllPosts()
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
    const data = await blogService.createPost(req.body)
    return res.status(201).json(data)
  } catch (err) {
    console.error('Erreur createPost:', err)
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// PUT /api/admin/blog/:id (admin)
const updatePost = async (req, res) => {
  const { id } = req.params

  try {
    const data = await blogService.updatePost(id, req.body)
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// DELETE /api/admin/blog/:id (admin)
const deletePost = async (req, res) => {
  const { id } = req.params

  try {
    await blogService.deletePost(id)
    return res.status(200).json({ message: 'Article supprimé.' })
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

module.exports = { getPosts, getPostBySlug, getAllPosts, createPost, updatePost, deletePost }
