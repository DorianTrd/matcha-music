const supabase = require('../config/supabase')

class ContactService {
  async sendContact(payload) {
    const { first_name, last_name, email, phone, subject, message } = payload

    const { error } = await supabase
      .from('contact_messages')
      .insert([{ first_name, last_name, email, phone, subject, message, read: false }])

    if (error) {
      throw error
    }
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