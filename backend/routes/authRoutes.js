const express = require('express')
const router = express.Router()
const { login, verifyToken } = require('../controllers/authController')
const authMiddleware = require('../middlewares/authMiddleware')

// POST /api/admin/auth/login
router.post('/login', login)

// GET /api/admin/auth/verify (protégé)
router.get('/verify', authMiddleware, verifyToken)

module.exports = router
