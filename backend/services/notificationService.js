const transporter = require('../config/mailer')

class NotificationService {
  async notifyAdmin(subject, bodyHtml) {
    const adminEmail = process.env.ADMIN_EMAIL
    if (!adminEmail) return

    try {
      await transporter.sendMail({
        from: `"MATCHA — Site" <${process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER}>`,
        to: adminEmail,
        subject,
        html: `<div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1a1a1a;">${bodyHtml}</div>`
      })
    } catch (err) {
      console.error('Erreur envoi notification admin:', err)
    }
  }
}

module.exports = NotificationService
