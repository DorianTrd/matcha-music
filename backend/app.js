require('dotenv').config()
const path = require('path')
const express = require('express')
const helmet = require('helmet')
const cors = require('cors')
const rateLimit = require('express-rate-limit')

const app = express()

// Fait confiance au proxy de Vercel pour récupérer la vraie IP du visiteur
// (sinon tout le monde peut être compté comme une seule IP par le rate limiter)
app.set('trust proxy', 1)

// ================================
// Middlewares globaux
// ================================
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}))
app.use(express.json())

// CORS — autorise uniquement le frontend
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))

// Rate limiting — protection contre les abus (désactivé en dev pour ne pas gêner le hot-reload)
const isProduction = process.env.NODE_ENV === 'production'

const limiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 150,
  message: { error: 'Trop de requêtes, veuillez réessayer plus tard.' }
})
if (isProduction) app.use('/api', limiter)

// Rate limit plus strict sur le login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Trop de tentatives de connexion.' }
})
if (isProduction) app.use('/api/admin/auth/login', loginLimiter)

// ================================
// Routes
// ================================
app.use('/api/admin/auth', require('./routes/authRoutes'))
app.use('/api/concerts', require('./routes/concertsRoutes'))
app.use('/api/courses', require('./routes/coursesRoutes'))
app.use('/api/newsletter', require('./routes/newsletterRoutes'))
app.use('/api/blog', require('./routes/blogRoutes'))
app.use('/api/contact', require('./routes/contactRoutes'))
app.use('/api/youtube', require('./routes/youtubeRoutes'))

// Fichiers statiques (images uploadées depuis l'admin)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', project: 'MATCHA Music API', version: '1.0.0' })
})

// Sitemap SEO (généré dynamiquement avec les articles de blog publiés)
app.get('/sitemap.xml', require('./controllers/sitemapController').getSitemap)

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Route introuvable.' })
})

// Gestion d'erreurs globale
app.use((err, req, res, next) => {
  console.error('Erreur non gérée:', err)
  res.status(500).json({ error: 'Erreur serveur interne.' })
})

// ================================
// Démarrage
// ================================
const PORT = process.env.PORT || 3001
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`✅ MATCHA API démarrée sur http://localhost:${PORT}`)
    console.log(`📋 Environnement: ${process.env.NODE_ENV || 'development'}`)
  })
}

module.exports = app
