const multer = require('multer')
const path = require('path')
const os = require('os')
const fs = require('fs')
const crypto = require('crypto')

const localUploadDir = path.join(__dirname, '../uploads/blog')
let uploadDir = localUploadDir
try {
  fs.mkdirSync(localUploadDir, { recursive: true })
} catch {
  // Système de fichiers en lecture seule (ex: Vercel) — seul /tmp est inscriptible.
  // ⚠️ /tmp est éphémère : les fichiers peuvent disparaître à tout moment en serverless.
  // Solution durable à prévoir : migrer vers Supabase Storage.
  uploadDir = os.tmpdir()
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase().replace(/[^a-z0-9.]/g, '')
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext) ? ext : '.jpg'
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`)
  }
})

const fileFilter = (req, file, cb) => {
  if (/^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)) cb(null, true)
  else cb(new Error('Format d\'image non supporté.'))
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
})

module.exports = upload
