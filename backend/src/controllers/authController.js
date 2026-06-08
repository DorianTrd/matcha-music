const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const supabase = require('../config/supabase')

// POST /api/admin/auth/login
const login = async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: 'Email et mot de passe requis.' })
  }

  try {
    // Récupérer l'admin depuis Supabase
    const { data: admin, error } = await supabase
      .from('admin_users')
      .select('*')
      .eq('email', email.toLowerCase())
      .single()

    if (error || !admin) {
      return res.status(401).json({ error: 'Identifiants incorrects.' })
    }

    // Vérifier le mot de passe
    const isValid = await bcrypt.compare(password, admin.password_hash)
    if (!isValid) {
      return res.status(401).json({ error: 'Identifiants incorrects.' })
    }

    // Générer le JWT
    const token = jwt.sign(
      { id: admin.id, email: admin.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    )

    return res.status(200).json({
      message: 'Connexion réussie.',
      token,
      admin: { id: admin.id, email: admin.email }
    })
  } catch (err) {
    console.error('Erreur login:', err)
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

// POST /api/admin/auth/verify — vérifier si le token est encore valide
const verifyToken = (req, res) => {
  // Si on arrive ici, authMiddleware a déjà validé le token
  return res.status(200).json({ valid: true, admin: req.admin })
}

module.exports = { login, verifyToken }
