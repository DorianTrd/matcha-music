const express = require('express')
const router = express.Router()
const authMiddleware = require('../middlewares/authMiddleware')
const { subscribe, unsubscribe, getSubscribers } = require('../controllers/newsletterController')

// Routes publiques
router.post('/subscribe', subscribe)
router.get('/unsubscribe', unsubscribe) // via lien email ?email=xxx

// Routes admin
router.get('/subscribers', authMiddleware, getSubscribers)

module.exports = router
