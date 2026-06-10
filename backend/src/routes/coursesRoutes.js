const express = require('express')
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

// Route publique
router.get('/available-days', getAvailableDays)
router.post('/reserve', createReservation)

// Routes admin (protégées)
router.put('/admin/available-days', authMiddleware, updateAvailableDays)
router.get('/reservations', authMiddleware, getReservations)
router.put('/reservations/:id', authMiddleware, updateReservationStatus)
router.delete('/reservations/:id', authMiddleware, deleteReservation)

module.exports = router
