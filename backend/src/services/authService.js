const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const supabase = require('../config/supabase')

class AuthService {
  async login(email, password) {
    const { data: admin, error } = await supabase
      .from('admin_users')
      .select('*')
      .eq('email', email.toLowerCase())
      .single()

    if (error || !admin) {
      return null
    }

    const isValid = await bcrypt.compare(password, admin.password_hash)
    if (!isValid) {
      return null
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    )

    return {
      token,
      admin: { id: admin.id, email: admin.email }
    }
  }
}

module.exports = AuthService