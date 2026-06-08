const express = require('express')
const router = express.Router()
const authMiddleware = require('../middlewares/authMiddleware')
const {
  getConcerts,
  getAllConcerts,
  getConcertBySlug,
  createConcert,
  updateConcert,
  deleteConcert
} = require('../controllers/concertsController')

// Routes publiques
router.get('/', getConcerts)
router.get('/:slug', getConcertBySlug)

// Routes admin (protégées)
router.get('/admin/all', authMiddleware, getAllConcerts)
router.post('/admin', authMiddleware, createConcert)
router.put('/admin/:id', authMiddleware, updateConcert)
router.delete('/admin/:id', authMiddleware, deleteConcert)

module.exports = router
