const crypto = require('crypto')
const supabase = require('../config/supabase')

const BLOG_IMAGES_BUCKET = 'blog-images'

class BlogService {
  async uploadImage(file) {
    const ext = (file.originalname.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg'
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`

    const { error } = await supabase.storage
      .from(BLOG_IMAGES_BUCKET)
      .upload(filename, file.buffer, { contentType: file.mimetype })

    if (error) {
      throw error
    }

    const { data } = supabase.storage.from(BLOG_IMAGES_BUCKET).getPublicUrl(filename)
    return data.publicUrl
  }

  async deleteImage(imageUrl) {
    if (!imageUrl) return
    const marker = `/${BLOG_IMAGES_BUCKET}/`
    const idx = imageUrl.indexOf(marker)
    if (idx === -1) return

    const filename = imageUrl.slice(idx + marker.length)
    await supabase.storage.from(BLOG_IMAGES_BUCKET).remove([filename])
  }

  buildExcerpt(content) {
    if (!content) {
      return null
    }

    const plainText = content.replace(/\s+/g, ' ').trim()
    return plainText.length > 160 ? `${plainText.slice(0, 157)}...` : plainText
  }

  async getPosts() {
    const { data, error } = await supabase
      .from('blog_posts')
      .select('id, title, slug, excerpt, meta_title, meta_description, published_at, category, image_url, author_name')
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
    const { title, slug, content, excerpt, meta_title, meta_description, category, published, image_url, author_name } = payload
    const generatedExcerpt = excerpt || this.buildExcerpt(content)

    const { data, error } = await supabase
      .from('blog_posts')
      .insert([{
        title,
        slug,
        content,
        excerpt: generatedExcerpt,
        meta_title: meta_title || title,
        meta_description: meta_description || generatedExcerpt,
        category,
        published: published || false,
        published_at: published ? new Date().toISOString() : null,
        image_url: image_url || null,
        author_name: author_name || null
      }])
      .select()
      .single()

    if (error) {
      throw error
    }

    return data
  }

  async getPostById(id) {
    const { data, error } = await supabase
      .from('blog_posts')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      return null
    }

    return data
  }

  async updatePost(id, updates) {
    const nextUpdates = { ...updates }

    if (!nextUpdates.excerpt && nextUpdates.content) {
      nextUpdates.excerpt = this.buildExcerpt(nextUpdates.content)
    }

    if (!nextUpdates.meta_title && nextUpdates.title) {
      nextUpdates.meta_title = nextUpdates.title
    }

    if (!nextUpdates.meta_description && nextUpdates.excerpt) {
      nextUpdates.meta_description = nextUpdates.excerpt
    }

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