const AuthService = require('../services/authService')

const authService = new AuthService()

// POST /api/admin/auth/login
const login = async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: 'Email et mot de passe requis.' })
  }

  try {
    const result = await authService.login(email, password)

    if (!result) {
      return res.status(401).json({ error: 'Identifiants incorrects.' })
    }

    return res.status(200).json({
      message: 'Connexion réussie.',
      token: result.token,
      admin: result.admin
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
