const jwt = require('jsonwebtoken')
const supabase = require('../config/supabase')
const transporter = require('../config/mailer')

const SITE_URL = process.env.FRONTEND_URL || 'http://localhost:5173'

class NewsletterService {
  buildUnsubscribeLink(email) {
    const token = jwt.sign({ email: email.toLowerCase() }, process.env.JWT_SECRET, { expiresIn: '1y' })
    return `${SITE_URL}/api/newsletter/unsubscribe?token=${token}`
  }

  buildEmailHtml(bodyHtml, unsubscribeLink) {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1a1a1a;">
        ${bodyHtml}
        <hr style="margin: 2rem 0; border: none; border-top: 1px solid #e5e5e5;" />
        <p style="font-size: 0.75rem; color: #888;">
          Vous recevez cet email car vous êtes désormais inscrit à la newsletter de MATCHA!
          <a href="${unsubscribeLink}">Se désinscrire</a>
        </p>
      </div>
    `
  }

  async sendWelcomeEmail(email, firstName) {
    const unsubscribeLink = this.buildUnsubscribeLink(email)
    const body = `
      <p>Salut ${firstName || ''} 👋</p>
      <p>Merci de t'être inscrit·e à la newsletter de MATCHA ! Tu recevras les prochaines dates de concerts,
      les nouveautés musicales et les coulisses directement par email.</p>
    `

    try {
      await transporter.sendMail({
        from: `"MATCHA" <${process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER}>`,
        to: email,
        subject: 'Bienvenue dans la newsletter de MATCHA 🎸',
        html: this.buildEmailHtml(body, unsubscribeLink)
      })
    } catch (err) {
      console.error(`Erreur envoi email de bienvenue à ${email}:`, err)
    }
  }

  async sendCampaign(subject, message) {
    const subscribers = await this.getSubscribers()
    const bodyHtml = `<div>${message.replace(/\n/g, '<br>')}</div>`

    let sent = 0
    let failed = 0

    for (const subscriber of subscribers) {
      const unsubscribeLink = this.buildUnsubscribeLink(subscriber.email)
      try {
        await transporter.sendMail({
          from: `"MATCHA" <${process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER}>`,
          to: subscriber.email,
          subject,
          html: this.buildEmailHtml(bodyHtml, unsubscribeLink)
        })
        sent++
      } catch (err) {
        console.error(`Erreur envoi newsletter à ${subscriber.email}:`, err)
        failed++
      }
    }

    return { sent, failed, total: subscribers.length }
  }

  async subscribe(email, firstName) {
    const normalizedEmail = email.toLowerCase()

    const { data: existing, error: existingError } = await supabase
      .from('newsletter_subscribers')
      .select('id, active')
      .eq('email', normalizedEmail)
      .maybeSingle()

    if (existingError) {
      throw existingError
    }

    if (existing) {
      if (existing.active) {
        return { status: 409, body: { error: 'Cet email est déjà inscrit.' } }
      }

      const { error: reactivateError } = await supabase
        .from('newsletter_subscribers')
        .update({ active: true })
        .eq('id', existing.id)

      if (reactivateError) {
        throw reactivateError
      }

      await this.sendWelcomeEmail(normalizedEmail, firstName)
      return { status: 200, body: { message: 'Abonnement réactivé avec succès.' } }
    }

    const { data, error } = await supabase
      .from('newsletter_subscribers')
      .insert([{ email: normalizedEmail, first_name: firstName, active: true }])
      .select()
      .single()

    if (error) {
      throw error
    }

    await this.sendWelcomeEmail(normalizedEmail, firstName)
    return { status: 201, body: { message: 'Inscription réussie !', data } }
  }

  async unsubscribeByToken(token) {
    let decoded
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET)
    } catch {
      const err = new Error('Lien de désinscription invalide ou expiré.')
      err.code = 'INVALID_TOKEN'
      throw err
    }

    const { error } = await supabase
      .from('newsletter_subscribers')
      .delete()
      .eq('email', decoded.email)

    if (error) {
      throw error
    }

    return decoded.email
  }

  async deleteByEmail(email) {
    const { error } = await supabase
      .from('newsletter_subscribers')
      .delete()
      .eq('email', email.toLowerCase())

    if (error) {
      throw error
    }
  }

  async deleteSubscriber(id) {
    const { error } = await supabase
      .from('newsletter_subscribers')
      .delete()
      .eq('id', id)

    if (error) {
      throw error
    }
  }

  async getSubscribers() {
    const { data, error } = await supabase
      .from('newsletter_subscribers')
      .select('*')
      .eq('active', true)
      .order('created_at', { ascending: false })

    if (error) {
      throw error
    }

    return data
  }
}

module.exports = NewsletterService
