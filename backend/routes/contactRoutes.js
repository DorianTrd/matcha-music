const express = require('express')
const router = express.Router()
const authMiddleware = require('../middlewares/authMiddleware')
const { sendContact, getMessages, updateReadStatus, deleteMessage } = require('../controllers/contactController')

// Route publique
router.post('/', sendContact)

// Routes admin
router.get('/admin/messages', authMiddleware, getMessages)
router.put('/admin/messages/:id/read', authMiddleware, updateReadStatus)
router.delete('/admin/messages/:id', authMiddleware, deleteMessage)

module.exports = router
