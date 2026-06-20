const supabase = require('../config/supabase')
const NotificationService = require('./notificationService')

const notificationService = new NotificationService()

class ContactService {
  async sendContact(payload) {
    const { first_name, last_name, email, phone, subject, message } = payload

    const { error } = await supabase
      .from('contact_messages')
      .insert([{ first_name, last_name, email, phone, subject, message, read: false }])

    if (error) {
      throw error
    }

    await notificationService.notifyAdmin(
      'Nouveau message de contact — MATCHA',
      `
        <p>Nouveau message reçu via le formulaire de contact :</p>
        <ul>
          <li><strong>Nom :</strong> ${first_name} ${last_name || ''}</li>
          <li><strong>Email :</strong> ${email}</li>
          <li><strong>Téléphone :</strong> ${phone || '—'}</li>
          <li><strong>Sujet :</strong> ${subject || '—'}</li>
        </ul>
        <p><strong>Message :</strong><br>${message.replace(/\n/g, '<br>')}</p>
      `
    )
  }

  async getMessages() {
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      throw error
    }

    return data
  }

  async setReadStatus(id, read) {
    const { data, error } = await supabase
      .from('contact_messages')
      .update({ read })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      throw error
    }

    return data
  }

  async deleteMessage(id) {
    const { error } = await supabase
      .from('contact_messages')
      .delete()
      .eq('id', id)

    if (error) {
      throw error
    }
  }
}

module.exports = ContactService