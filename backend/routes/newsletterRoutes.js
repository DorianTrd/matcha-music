const express = require('express')
const router = express.Router()
const authMiddleware = require('../middlewares/authMiddleware')
const { subscribe, unsubscribe, getSubscribers, sendCampaign } = require('../controllers/newsletterController')

// Routes publiques
router.post('/subscribe', subscribe)
router.get('/unsubscribe', unsubscribe) // via lien email ?token=xxx

// Routes admin
router.get('/subscribers', authMiddleware, getSubscribers)
router.post('/admin/send', authMiddleware, sendCampaign)

module.exports = router
