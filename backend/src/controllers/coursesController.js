const CoursesService = require('../services/coursesService')

const coursesService = new CoursesService()

// GET /api/courses/reservations — toutes les réservations (admin)
const getReservations = async (req, res) => {
  try {
    const data = await coursesService.getReservations()
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// POST /api/courses/reserve — réserver un cours (public)
const createReservation = async (req, res) => {
  const { first_name, last_name, email, phone, message, preferred_date } = req.body

  if (!first_name || !last_name || !email) {
    return res.status(400).json({ error: 'Prénom, nom et email sont requis.' })
  }

  try {
    const data = await coursesService.createReservation(req.body)
    return res.status(201).json({ message: 'Demande de réservation envoyée.', data })
  } catch (err) {
    console.error('Erreur createReservation:', err)
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// PUT /api/admin/courses/reservations/:id — changer le statut (admin)
const updateReservationStatus = async (req, res) => {
  const { id } = req.params
  const { status } = req.body // 'pending' | 'confirmed' | 'cancelled'

  const validStatuses = ['pending', 'confirmed', 'cancelled']
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Statut invalide.' })
  }

  try {
    const data = await coursesService.updateReservationStatus(id, status)
    return res.status(200).json(data)
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// DELETE /api/admin/courses/reservations/:id (admin)
const deleteReservation = async (req, res) => {
  const { id } = req.params

  try {
    await coursesService.deleteReservation(id)
    return res.status(200).json({ message: 'Réservation supprimée.' })
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

module.exports = {
  getReservations,
  createReservation,
  updateReservationStatus,
  deleteReservation
}
