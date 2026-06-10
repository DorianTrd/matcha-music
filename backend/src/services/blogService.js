const supabase = require('../config/supabase')

class BlogService {
  async getPosts() {
    const { data, error } = await supabase
      .from('blog_posts')
      .select('id, title, slug, excerpt, meta_title, meta_description, published_at, category')
      .eq('published', true)
      .order('published_at', { ascending: false })

    if (error) {
      throw error
    }

    return data
  }

  async getPostBySlug(slug) {
    const { data, error } = await supabase
      .from('blog_posts')
      .select('*')
      .eq('slug', slug)
      .eq('published', true)
      .single()

    if (error || !data) {
      return null
    }

    return data
  }

  async getAllPosts() {
    const { data, error } = await supabase
      .from('blog_posts')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      throw error
    }

    return data
  }

  async createPost(payload) {
    const {
      title, slug, content, excerpt,
      meta_title, meta_description, category, published
    } = payload

    const { data, error } = await supabase
      .from('blog_posts')
      .insert([{
        title,
        slug,
        content,
        excerpt,
        meta_title: meta_title || title,
        meta_description: meta_description || excerpt,
        category,
        published: published || false,
        published_at: published ? new Date().toISOString() : null
      }])
      .select()
      .single()

    if (error) {
      throw error
    }

    return data
  }

  async updatePost(id, updates) {
    const nextUpdates = { ...updates }

    if (nextUpdates.published && !nextUpdates.published_at) {
      nextUpdates.published_at = new Date().toISOString()
    }

    const { data, error } = await supabase
      .from('blog_posts')
      .update(nextUpdates)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      throw error
    }

    return data
  }

  async deletePost(id) {
    const { error } = await supabase
      .from('blog_posts')
      .delete()
      .eq('id', id)

    if (error) {
      throw error
    }
  }
}

module.exports = BlogService