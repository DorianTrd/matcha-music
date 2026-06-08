const express = require('express')
const router = express.Router()
const authMiddleware = require('../middlewares/authMiddleware')
const {
  getReservations,
  createReservation,
  updateReservationStatus,
  deleteReservation
} = require('../controllers/coursesController')

// Route publique
router.post('/reserve', createReservation)

// Routes admin (protégées)
router.get('/reservations', authMiddleware, getReservations)
router.put('/reservations/:id', authMiddleware, updateReservationStatus)
router.delete('/reservations/:id', authMiddleware, deleteReservation)

module.exports = router
