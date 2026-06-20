const express = require('express')
const rateLimit = require('express-rate-limit')
const router = express.Router()
const authMiddleware = require('../middlewares/authMiddleware')
const { sendContact, getMessages, updateReadStatus, deleteMessage } = require('../controllers/contactController')

// Anti-spam — 5 messages par IP et par jour (désactivé hors prod pour ne pas gêner les tests)
const contactLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  max: 5,
  message: { error: 'Trop de messages envoyés aujourd\'hui. Réessayez demain.' },
  skip: () => process.env.NODE_ENV !== 'production'
})

// Route publique
router.post('/', contactLimiter, sendContact)

// Routes admin
router.get('/admin/messages', authMiddleware, getMessages)
router.put('/admin/messages/:id/read', authMiddleware, updateReadStatus)
router.delete('/admin/messages/:id', authMiddleware, deleteMessage)

module.exports = router
