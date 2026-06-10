const supabase = require('../config/supabase')

class NewsletterService {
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

    return { status: 201, body: { message: 'Inscription réussie !', data } }
  }

  async unsubscribe(email) {
    const { error } = await supabase
      .from('newsletter_subscribers')
      .update({ active: false })
      .eq('email', email.toLowerCase())

    if (error) {
      throw error
    }

    return { status: 200, body: { message: 'Désinscription effectuée.' } }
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