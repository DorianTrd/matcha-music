const supabase = require('../config/supabase')
const NotificationService = require('./notificationService')

const notificationService = new NotificationService()
const isMissingTableError = (error) => error?.code === '42P01'

class CoursesService {
  async getAvailableDays() {
    const { data, error } = await supabase
      .from('course_preferences')
      .select('available_days')
      .eq('id', 1)
      .maybeSingle()

    if (isMissingTableError(error)) {
      return null
    }

    if (error) {
      throw error
    }

    return data?.available_days || null
  }

  async updateAvailableDays(days) {
    const { data, error } = await supabase
      .from('course_preferences')
      .upsert([{ id: 1, available_days: days, updated_at: new Date().toISOString() }], { onConflict: 'id' })
      .select('available_days')
      .single()

    if (isMissingTableError(error)) {
      throw new Error('La table course_preferences est introuvable. Lancez la migration SQL docs/course-preferences-migration.sql dans Supabase.')
    }

    if (error) {
      throw error
    }

    return data.available_days
  }

  async getReservations() {
    const { data, error } = await supabase
      .from('course_reservations')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      throw error
    }

    return data
  }

  async createReservation(payload) {
    const { first_name, last_name, email, phone, message, preferred_date } = payload

    const { data, error } = await supabase
      .from('course_reservations')
      .insert([{ first_name, last_name, email, phone, message, preferred_date, status: 'pending' }])
      .select()
      .single()

    if (error) {
      throw error
    }

    await notificationService.notifyAdmin(
      'Nouvelle demande de cours de guitare — MATCHA',
      `
        <p>Nouvelle demande de réservation de cours :</p>
        <ul>
          <li><strong>Nom :</strong> ${first_name} ${last_name}</li>
          <li><strong>Email :</strong> ${email}</li>
          <li><strong>Téléphone :</strong> ${phone || '—'}</li>
          <li><strong>Jour souhaité :</strong> ${preferred_date || '—'}</li>
        </ul>
        ${message ? `<p><strong>Message :</strong><br>${message.replace(/\n/g, '<br>')}</p>` : ''}
      `
    )

    return data
  }

  async updateReservationStatus(id, status) {
    const { data, error } = await supabase
      .from('course_reservations')
      .update({ status })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      throw error
    }

    return data
  }

  async deleteReservation(id) {
    const { error } = await supabase
      .from('course_reservations')
      .delete()
      .eq('id', id)

    if (error) {
      throw error
    }
  }
}

module.exports = CoursesService