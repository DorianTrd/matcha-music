const fs = require('fs')
const path = require('path')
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
    meta_title, meta_description, category, published, author_name
  } = req.body

  if (!title || !slug || !content) {
    return res.status(400).json({ error: 'Titre, slug et contenu sont requis.' })
  }

  const payload = {
    title, slug, content, excerpt, meta_title, meta_description, category, author_name,
    published: published === true || published === 'true',
  }
  if (req.file) {
    payload.image_url = `/uploads/blog/${req.file.filename}`
  }

  try {
    const data = await blogService.createPost(payload)
    return res.status(201).json(data)
  } catch (err) {
    console.error('Erreur createPost:', err)
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Ce slug est déjà utilisé par un autre article. Modifiez-le et réessayez.' })
    }
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// PUT /api/admin/blog/:id (admin)
const updatePost = async (req, res) => {
  const { id } = req.params
  const {
    title, slug, content, excerpt,
    meta_title, meta_description, category, published, author_name
  } = req.body

  const payload = { title, slug, content, excerpt, meta_title, meta_description, category, author_name }
  if (published !== undefined) {
    payload.published = published === true || published === 'true'
  }

  try {
    if (req.file) {
      const existing = await blogService.getPostById(id)
      payload.image_url = `/uploads/blog/${req.file.filename}`
      if (existing?.image_url) {
        const oldPath = path.join(__dirname, '../', existing.image_url)
        fs.unlink(oldPath, () => {})
      }
    }

    const cleanPayload = Object.fromEntries(Object.entries(payload).filter(([, v]) => v !== undefined))
    const data = await blogService.updatePost(id, cleanPayload)
    return res.status(200).json(data)
  } catch (err) {
    console.error('Erreur updatePost:', err)
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Ce slug est déjà utilisé par un autre article. Modifiez-le et réessayez.' })
    }
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// DELETE /api/admin/blog/:id (admin)
const deletePost = async (req, res) => {
  const { id } = req.params

  try {
    const existing = await blogService.getPostById(id)
    await blogService.deletePost(id)
    if (existing?.image_url) {
      const imagePath = path.join(__dirname, '../', existing.image_url)
      fs.unlink(imagePath, () => {})
    }
    return res.status(200).json({ message: 'Article supprimé.' })
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

module.exports = { getPosts, getPostBySlug, getAllPosts, createPost, updatePost, deletePost }
