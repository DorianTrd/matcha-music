const { mockReq, mockRes } = require('../helpers/express')

const mockGetPosts = jest.fn()
const mockGetPostBySlug = jest.fn()
const mockGetAllPosts = jest.fn()
const mockCreatePost = jest.fn()
const mockUpdatePost = jest.fn()
const mockDeletePost = jest.fn()
const mockUploadImage = jest.fn()
const mockDeleteImage = jest.fn()
const mockGetPostById = jest.fn()

jest.mock('../../services/blogService', () => jest.fn().mockImplementation(() => ({
  getPosts: mockGetPosts,
  getPostBySlug: mockGetPostBySlug,
  getAllPosts: mockGetAllPosts,
  createPost: mockCreatePost,
  updatePost: mockUpdatePost,
  deletePost: mockDeletePost,
  uploadImage: mockUploadImage,
  deleteImage: mockDeleteImage,
  getPostById: mockGetPostById
})))

const controller = require('../../controllers/blogController')

describe('blogController', () => {
  beforeEach(() => jest.clearAllMocks())

  it('getPosts renvoie 200', async () => {
    mockGetPosts.mockResolvedValueOnce([{ id: 1 }])
    const res = mockRes()

    await controller.getPosts(mockReq(), res)

    expect(res.status).toHaveBeenCalledWith(200)
  })

  it('getPosts renvoie 500 en cas d\'erreur service', async () => {
    mockGetPosts.mockRejectedValueOnce(new Error('boom'))
    const res = mockRes()

    await controller.getPosts(mockReq(), res)

    expect(res.status).toHaveBeenCalledWith(500)
  })

  it('getPostBySlug renvoie 404 si introuvable', async () => {
    mockGetPostBySlug.mockResolvedValueOnce(null)
    const res = mockRes()

    await controller.getPostBySlug(mockReq({ params: { slug: 'x' } }), res)

    expect(res.status).toHaveBeenCalledWith(404)
  })

  it('getPostBySlug renvoie 200 si trouvé', async () => {
    mockGetPostBySlug.mockResolvedValueOnce({ id: 1, slug: 'x' })
    const res = mockRes()

    await controller.getPostBySlug(mockReq({ params: { slug: 'x' } }), res)

    expect(res.status).toHaveBeenCalledWith(200)
  })

  it('getPostBySlug renvoie 500 en cas d\'erreur service', async () => {
    mockGetPostBySlug.mockRejectedValueOnce(new Error('boom'))
    const res = mockRes()

    await controller.getPostBySlug(mockReq({ params: { slug: 'x' } }), res)

    expect(res.status).toHaveBeenCalledWith(500)
  })

  it('getAllPosts renvoie 200', async () => {
    mockGetAllPosts.mockResolvedValueOnce([{ id: 1 }])
    const res = mockRes()

    await controller.getAllPosts(mockReq(), res)

    expect(res.status).toHaveBeenCalledWith(200)
  })

  it('getAllPosts renvoie 500 en cas d\'erreur service', async () => {
    mockGetAllPosts.mockRejectedValueOnce(new Error('boom'))
    const res = mockRes()

    await controller.getAllPosts(mockReq(), res)

    expect(res.status).toHaveBeenCalledWith(500)
  })

  describe('createPost', () => {
    it('renvoie 400 si titre, slug ou contenu manquant', async () => {
      const res = mockRes()

      await controller.createPost(mockReq({ body: { title: 'T' } }), res)

      expect(res.status).toHaveBeenCalledWith(400)
    })

    it('upload l\'image si un fichier est fourni', async () => {
      mockUploadImage.mockResolvedValueOnce('https://img.test/a.jpg')
      mockCreatePost.mockResolvedValueOnce({ id: 1 })
      const res = mockRes()
      const req = mockReq({ body: { title: 'T', slug: 's', content: 'c' }, file: { originalname: 'a.jpg' } })

      await controller.createPost(req, res)

      expect(mockUploadImage).toHaveBeenCalledWith(req.file)
      expect(res.status).toHaveBeenCalledWith(201)
    })

    it('renvoie 409 si le slug est déjà utilisé', async () => {
      const err = new Error('duplicate')
      err.code = '23505'
      mockCreatePost.mockRejectedValueOnce(err)
      const res = mockRes()

      await controller.createPost(mockReq({ body: { title: 'T', slug: 's', content: 'c' } }), res)

      expect(res.status).toHaveBeenCalledWith(409)
    })

    it('renvoie 500 pour une erreur générique', async () => {
      mockCreatePost.mockRejectedValueOnce(new Error('boom'))
      const res = mockRes()

      await controller.createPost(mockReq({ body: { title: 'T', slug: 's', content: 'c' } }), res)

      expect(res.status).toHaveBeenCalledWith(500)
    })
  })

  describe('updatePost', () => {
    it('remplace l\'image existante si un nouveau fichier est fourni', async () => {
      mockGetPostById.mockResolvedValueOnce({ id: 1, image_url: 'https://img.test/old.jpg' })
      mockUploadImage.mockResolvedValueOnce('https://img.test/new.jpg')
      mockUpdatePost.mockResolvedValueOnce({ id: 1 })
      const res = mockRes()
      const req = mockReq({ params: { id: '1' }, body: { title: 'T' }, file: { originalname: 'new.jpg' } })

      await controller.updatePost(req, res)

      expect(mockDeleteImage).toHaveBeenCalledWith('https://img.test/old.jpg')
      expect(res.status).toHaveBeenCalledWith(200)
    })

    it('renvoie 409 si le slug est déjà utilisé', async () => {
      const err = new Error('duplicate')
      err.code = '23505'
      mockUpdatePost.mockRejectedValueOnce(err)
      const res = mockRes()

      await controller.updatePost(mockReq({ params: { id: '1' }, body: { title: 'T' } }), res)

      expect(res.status).toHaveBeenCalledWith(409)
    })

    it('upload une nouvelle image sans supprimer l\'ancienne si l\'article n\'en avait pas', async () => {
      mockGetPostById.mockResolvedValueOnce({ id: 1, image_url: null })
      mockUploadImage.mockResolvedValueOnce('https://img.test/new.jpg')
      mockUpdatePost.mockResolvedValueOnce({ id: 1 })
      const res = mockRes()
      const req = mockReq({ params: { id: '1' }, body: { title: 'T' }, file: { originalname: 'new.jpg' } })

      await controller.updatePost(req, res)

      expect(mockDeleteImage).not.toHaveBeenCalled()
      expect(res.status).toHaveBeenCalledWith(200)
    })

    it('met à jour sans fichier', async () => {
      mockUpdatePost.mockResolvedValueOnce({ id: 1, title: 'Nouveau' })
      const res = mockRes()

      await controller.updatePost(mockReq({ params: { id: '1' }, body: { title: 'Nouveau' } }), res)

      expect(mockUploadImage).not.toHaveBeenCalled()
      expect(res.status).toHaveBeenCalledWith(200)
    })

    it('convertit published en booléen quand fourni', async () => {
      mockUpdatePost.mockResolvedValueOnce({ id: 1, published: true })
      const res = mockRes()

      await controller.updatePost(mockReq({ params: { id: '1' }, body: { published: 'true' } }), res)

      expect(mockUpdatePost).toHaveBeenCalledWith('1', expect.objectContaining({ published: true }))
    })

    it('renvoie 500 pour une erreur générique', async () => {
      mockUpdatePost.mockRejectedValueOnce(new Error('boom'))
      const res = mockRes()

      await controller.updatePost(mockReq({ params: { id: '1' }, body: { title: 'T' } }), res)

      expect(res.status).toHaveBeenCalledWith(500)
    })
  })

  describe('deletePost', () => {
    it('supprime l\'image associée si elle existe', async () => {
      mockGetPostById.mockResolvedValueOnce({ id: 1, image_url: 'https://img.test/a.jpg' })
      const res = mockRes()

      await controller.deletePost(mockReq({ params: { id: '1' } }), res)

      expect(mockDeleteImage).toHaveBeenCalledWith('https://img.test/a.jpg')
      expect(res.status).toHaveBeenCalledWith(200)
    })

    it('renvoie 500 si la suppression échoue', async () => {
      mockGetPostById.mockResolvedValueOnce(null)
      mockDeletePost.mockRejectedValueOnce(new Error('boom'))
      const res = mockRes()

      await controller.deletePost(mockReq({ params: { id: '1' } }), res)

      expect(res.status).toHaveBeenCalledWith(500)
    })

    it('ne tente pas de supprimer une image si l\'article n\'en a pas', async () => {
      mockGetPostById.mockResolvedValueOnce({ id: 1, image_url: null })
      const res = mockRes()

      await controller.deletePost(mockReq({ params: { id: '1' } }), res)

      expect(mockDeleteImage).not.toHaveBeenCalled()
      expect(res.status).toHaveBeenCalledWith(200)
    })
  })
})
