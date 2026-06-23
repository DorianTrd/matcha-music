const { createBuilder, createStorageBuilder } = require('../helpers/supabaseMock')

jest.mock('../../config/supabase', () => ({ from: jest.fn(), storage: { from: jest.fn() } }))
const supabase = require('../../config/supabase')
const BlogService = require('../../services/blogService')

describe('BlogService', () => {
  let service

  beforeEach(() => {
    service = new BlogService()
    jest.clearAllMocks()
  })

  describe('buildExcerpt', () => {
    it('renvoie null si pas de contenu', () => {
      expect(service.buildExcerpt(null)).toBeNull()
    })

    it('tronque le contenu à 160 caractères avec "..."', () => {
      const content = 'a'.repeat(200)
      const excerpt = service.buildExcerpt(content)

      expect(excerpt.length).toBe(160)
      expect(excerpt.endsWith('...')).toBe(true)
    })

    it('ne tronque pas un contenu court', () => {
      expect(service.buildExcerpt('court texte')).toBe('court texte')
    })
  })

  describe('uploadImage', () => {
    it('upload le fichier et renvoie l\'URL publique', async () => {
      const storageBuilder = createStorageBuilder({ publicUrl: 'https://test.supabase.co/storage/v1/object/public/blog-images/abc.jpg' })
      supabase.storage.from.mockReturnValueOnce(storageBuilder)
      // getPublicUrl est appelé sur un second .from() dans le code source
      supabase.storage.from.mockReturnValueOnce(storageBuilder)

      const url = await service.uploadImage({ originalname: 'photo.jpg', buffer: Buffer.from('x'), mimetype: 'image/jpeg' })

      expect(url).toContain('blog-images')
      expect(storageBuilder.upload).toHaveBeenCalled()
    })

    it('propage l\'erreur si l\'upload échoue', async () => {
      const storageBuilder = createStorageBuilder({ uploadResult: { data: null, error: new Error('upload failed') } })
      supabase.storage.from.mockReturnValueOnce(storageBuilder)

      await expect(service.uploadImage({ originalname: 'photo.jpg', buffer: Buffer.from('x'), mimetype: 'image/jpeg' }))
        .rejects.toThrow('upload failed')
    })
  })

  describe('deleteImage', () => {
    it('ne fait rien si pas d\'URL', async () => {
      await service.deleteImage(null)
      expect(supabase.storage.from).not.toHaveBeenCalled()
    })

    it('ne fait rien si l\'URL ne contient pas le bucket', async () => {
      await service.deleteImage('https://autre-domaine.com/img.jpg')
      expect(supabase.storage.from).not.toHaveBeenCalled()
    })

    it('supprime le fichier correspondant', async () => {
      const storageBuilder = createStorageBuilder()
      supabase.storage.from.mockReturnValueOnce(storageBuilder)

      await service.deleteImage('https://test.supabase.co/storage/v1/object/public/blog-images/abc.jpg')

      expect(storageBuilder.remove).toHaveBeenCalledWith(['abc.jpg'])
    })
  })

  it('getPosts renvoie les articles publiés', async () => {
    const posts = [{ id: 1, title: 'Post' }]
    supabase.from.mockReturnValueOnce(createBuilder({ data: posts, error: null }))

    const result = await service.getPosts()

    expect(result).toEqual(posts)
  })

  it('getPosts propage l\'erreur Supabase', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('db down') }))

    await expect(service.getPosts()).rejects.toThrow('db down')
  })

  it('getPostBySlug renvoie null si introuvable', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: { message: 'not found' } }))

    const result = await service.getPostBySlug('inconnu')

    expect(result).toBeNull()
  })

  it('getAllPosts renvoie tous les articles', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: [{ id: 1 }, { id: 2 }], error: null }))

    const result = await service.getAllPosts()

    expect(result).toHaveLength(2)
  })

  it('getAllPosts propage l\'erreur Supabase', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('db down') }))

    await expect(service.getAllPosts()).rejects.toThrow('db down')
  })

  describe('createPost', () => {
    it('génère un excerpt et des meta automatiquement si absents', async () => {
      const builder = createBuilder({ data: { id: 1 }, error: null })
      supabase.from.mockReturnValueOnce(builder)

      await service.createPost({ title: 'Titre', slug: 's', content: 'Contenu du post' })

      const insertedPayload = builder.insert.mock.calls[0][0][0]
      expect(insertedPayload.meta_title).toBe('Titre')
      expect(insertedPayload.excerpt).toBe('Contenu du post')
      expect(insertedPayload.meta_description).toBe('Contenu du post')
      expect(insertedPayload.published_at).toBeNull()
    })

    it('renseigne published_at si publié immédiatement', async () => {
      const builder = createBuilder({ data: { id: 1 }, error: null })
      supabase.from.mockReturnValueOnce(builder)

      await service.createPost({ title: 'T', slug: 's', content: 'c', published: true })

      const insertedPayload = builder.insert.mock.calls[0][0][0]
      expect(insertedPayload.published).toBe(true)
      expect(insertedPayload.published_at).not.toBeNull()
    })

    it('propage l\'erreur Supabase', async () => {
      supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('insert failed') }))

      await expect(service.createPost({ title: 'T', slug: 's', content: 'c' })).rejects.toThrow('insert failed')
    })
  })

  describe('getPostById', () => {
    it('renvoie le post trouvé', async () => {
      supabase.from.mockReturnValueOnce(createBuilder({ data: { id: 1, title: 'T' }, error: null }))

      const result = await service.getPostById(1)

      expect(result).toEqual({ id: 1, title: 'T' })
    })

    it('renvoie null en cas d\'erreur', async () => {
      supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('not found') }))

      const result = await service.getPostById(99)

      expect(result).toBeNull()
    })
  })

  describe('updatePost', () => {
    it('régénère excerpt/meta si le contenu change sans excerpt fourni', async () => {
      const builder = createBuilder({ data: { id: 1 }, error: null })
      supabase.from.mockReturnValueOnce(builder)

      await service.updatePost(1, { content: 'Nouveau contenu', title: 'Nouveau titre' })

      const updates = builder.update.mock.calls[0][0]
      expect(updates.excerpt).toBe('Nouveau contenu')
      expect(updates.meta_title).toBe('Nouveau titre')
    })

    it('ajoute published_at si publié sans date existante', async () => {
      const builder = createBuilder({ data: { id: 1 }, error: null })
      supabase.from.mockReturnValueOnce(builder)

      await service.updatePost(1, { published: true })

      expect(builder.update.mock.calls[0][0].published_at).not.toBeUndefined()
    })

    it('propage l\'erreur Supabase', async () => {
      supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('update failed') }))

      await expect(service.updatePost(1, { title: 'T' })).rejects.toThrow('update failed')
    })
  })

  describe('deletePost', () => {
    it('supprime sans erreur', async () => {
      supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: null }))

      await expect(service.deletePost(1)).resolves.toBeUndefined()
    })

    it('propage l\'erreur Supabase', async () => {
      supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('delete failed') }))

      await expect(service.deletePost(1)).rejects.toThrow('delete failed')
    })
  })
})
