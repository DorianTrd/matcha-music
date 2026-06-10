const supabase = require('../config/supabase')

class CoursesService {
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