const express = require('express')
const rateLimit = require('express-rate-limit')
const router = express.Router()
const authMiddleware = require('../middlewares/authMiddleware')
const {
  getReservations,
  createReservation,
  getAvailableDays,
  updateAvailableDays,
  updateReservationStatus,
  deleteReservation
} = require('../controllers/coursesController')

// Anti-spam — 3 demandes de cours par IP et par jour (désactivé hors prod pour ne pas gêner les tests)
const reserveLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  max: 3,
  message: { error: 'Trop de demandes de cours envoyées aujourd\'hui. Réessayez demain.' },
  skip: () => process.env.NODE_ENV !== 'production'
})

// Route publique
router.get('/available-days', getAvailableDays)
router.post('/reserve', reserveLimiter, createReservation)

// Routes admin (protégées)
router.put('/admin/available-days', authMiddleware, updateAvailableDays)
router.get('/reservations', authMiddleware, getReservations)
router.put('/reservations/:id', authMiddleware, updateReservationStatus)
router.delete('/reservations/:id', authMiddleware, deleteReservation)

module.exports = router
