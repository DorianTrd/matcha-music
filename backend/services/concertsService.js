const supabase = require('../config/supabase')

class ConcertsService {
  async getConcerts() {
    const { data, error } = await supabase
      .from('concerts')
      .select('*')
      .gte('date', new Date().toISOString())
      .order('date', { ascending: true })

    if (error) {
      throw error
    }

    return data
  }

  async getAllConcerts() {
    const { data, error } = await supabase
      .from('concerts')
      .select('*')
      .order('date', { ascending: false })

    if (error) {
      throw error
    }

    return data
  }

  async getConcertBySlug(slug) {
    const { data, error } = await supabase
      .from('concerts')
      .select('*')
      .eq('slug', slug)
      .single()

    if (error || !data) {
      return null
    }

    return data
  }

  async createConcert(payload) {
    const { title, date, location, city, description, ticket_url, slug } = payload

    const { data, error } = await supabase
      .from('concerts')
      .insert([{ title, date, location, city, description, ticket_url, slug }])
      .select()
      .single()

    if (error) {
      throw error
    }

    return data
  }

  async updateConcert(id, updates) {
    const { data, error } = await supabase
      .from('concerts')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      throw error
    }

    return data
  }

  async deleteConcert(id) {
    const { error } = await supabase
      .from('concerts')
      .delete()
      .eq('id', id)

    if (error) {
      throw error
    }
  }
}

module.exports = ConcertsService