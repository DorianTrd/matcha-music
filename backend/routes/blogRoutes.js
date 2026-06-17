const express = require('express')
const router = express.Router()
const authMiddleware = require('../middlewares/authMiddleware')
const upload = require('../middlewares/uploadMiddleware')
const {
  getPosts,
  getPostBySlug,
  getAllPosts,
  createPost,
  updatePost,
  deletePost
} = require('../controllers/blogController')

// Routes publiques
router.get('/', getPosts)
router.get('/:slug', getPostBySlug)

// Routes admin
router.get('/admin/all', authMiddleware, getAllPosts)
router.post('/admin', authMiddleware, upload.single('image'), createPost)
router.put('/admin/:id', authMiddleware, upload.single('image'), updatePost)
router.delete('/admin/:id', authMiddleware, deletePost)

module.exports = router
