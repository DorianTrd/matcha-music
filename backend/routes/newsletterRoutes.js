const express = require('express')
const router = express.Router()
const authMiddleware = require('../middlewares/authMiddleware')
const { subscribe, unsubscribe, getSubscribers, sendCampaign, deleteSubscriber, brevoWebhook } = require('../controllers/newsletterController')

// Routes publiques
router.post('/subscribe', subscribe)
router.get('/unsubscribe', unsubscribe) // via lien email ?token=xxx
router.post('/webhook/brevo', brevoWebhook) // appelé par Brevo, protégé par ?secret=xxx

// Routes admin
router.get('/subscribers', authMiddleware, getSubscribers)
router.post('/admin/send', authMiddleware, sendCampaign)
router.delete('/admin/:id', authMiddleware, deleteSubscriber)

module.exports = router
