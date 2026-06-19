const CoursesService = require('../services/coursesService')

const coursesService = new CoursesService()
const allWeekDays = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']

const weekDayToIndex = {
  Lundi: 1,
  Mardi: 2,
  Mercredi: 3,
  Jeudi: 4,
  Vendredi: 5,
  Samedi: 6,
  Dimanche: 0
}

const getNextDateForWeekDay = (weekDay) => {
  const targetDay = weekDayToIndex[weekDay]
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  let delta = targetDay - today.getDay()
  if (delta < 0) {
    delta += 7
  }

  const nextDate = new Date(today)
  nextDate.setDate(today.getDate() + delta)

  return nextDate.toISOString().split('T')[0]
}

const getAllowedDays = async () => {
  const configuredDays = await coursesService.getAvailableDays()
  return configuredDays && configuredDays.length > 0 ? configuredDays : allWeekDays
}

// GET /api/courses/available-days — jours activés (public)
const getAvailableDays = async (req, res) => {
  try {
    const availableDays = await getAllowedDays()
    return res.status(200).json({ available_days: availableDays })
  } catch (err) {
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// PUT /api/courses/admin/available-days — mettre à jour les jours activés (admin)
const updateAvailableDays = async (req, res) => {
  const { available_days } = req.body

  if (!Array.isArray(available_days)) {
    return res.status(400).json({ error: 'Format invalide pour les jours souhaités.' })
  }

  if (available_days.length === 0) {
    return res.status(400).json({ error: 'Sélectionnez au moins un jour.' })
  }

  const hasInvalidDay = available_days.some((day) => !allWeekDays.includes(day))
  if (hasInvalidDay) {
    return res.status(400).json({ error: 'Un ou plusieurs jours sont invalides.' })
  }

  try {
    const updatedDays = await coursesService.updateAvailableDays(available_days)
    return res.status(200).json({ message: 'Jours souhaités mis à jour.', available_days: updatedDays })
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Erreur serveur.' })
  }
}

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

  if (message && message.length > 500) {
    return res.status(400).json({ error: 'Le message ne peut pas dépasser 500 caractères.' })
  }

  try {
    const allowedDays = await getAllowedDays()

    if (preferred_date && !allowedDays.includes(preferred_date)) {
      return res.status(400).json({ error: 'Jour souhaité invalide.' })
    }

    const payload = {
      ...req.body,
      preferred_date: preferred_date ? getNextDateForWeekDay(preferred_date) : null
    }

    const data = await coursesService.createReservation(payload)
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
  getAvailableDays,
  updateAvailableDays,
  createReservation,
  updateReservationStatus,
  deleteReservation
}
