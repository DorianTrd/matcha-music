const multer = require('multer')

// Stockage en mémoire : le buffer est ensuite envoyé vers Supabase Storage
// (le disque local d'une fonction serverless Vercel est éphémère et non partagé entre instances).
const storage = multer.memoryStorage()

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
