const jwt = require('jsonwebtoken')
const request = require('supertest')

const mockLogin = jest.fn()
const mockGetConcerts = jest.fn()
const mockCreateConcert = jest.fn()
const mockGetAvailableDays = jest.fn()
const mockSendContact = jest.fn()
const mockSubscribe = jest.fn()
const mockGetPosts = jest.fn()
const mockCreatePost = jest.fn()
const mockUploadImage = jest.fn()
const mockGetPlaylistVideos = jest.fn()

jest.mock('../../services/authService', () => jest.fn().mockImplementation(() => ({ login: mockLogin })))
jest.mock('../../services/concertsService', () => jest.fn().mockImplementation(() => ({
  getConcerts: mockGetConcerts,
  createConcert: mockCreateConcert
})))
jest.mock('../../services/coursesService', () => jest.fn().mockImplementation(() => ({
  getAvailableDays: mockGetAvailableDays
})))
jest.mock('../../services/contactService', () => jest.fn().mockImplementation(() => ({
  sendContact: mockSendContact
})))
jest.mock('../../services/newsletterService', () => jest.fn().mockImplementation(() => ({
  subscribe: mockSubscribe
})))
jest.mock('../../services/blogService', () => jest.fn().mockImplementation(() => ({
  getPosts: mockGetPosts,
  createPost: mockCreatePost,
  uploadImage: mockUploadImage
})))
jest.mock('../../services/youtubeService', () => jest.fn().mockImplementation(() => ({
  getPlaylistVideos: mockGetPlaylistVideos
})))

const app = require('../../app')

function validAdminToken() {
  return jwt.sign({ id: 1, email: 'admin@test.com' }, process.env.JWT_SECRET)
}

describe('app (intégration routes)', () => {
  beforeEach(() => jest.clearAllMocks())

  it('GET /api/health renvoie le statut OK', async () => {
    const res = await request(app).get('/api/health')

    expect(res.status).toBe(200)
    expect(res.body.status).toBe('OK')
  })

  it('route inconnue renvoie 404', async () => {
    const res = await request(app).get('/api/route-inexistante')

    expect(res.status).toBe(404)
  })

  it('GET /sitemap.xml renvoie un XML', async () => {
    mockGetPosts.mockResolvedValueOnce([])
    const res = await request(app).get('/sitemap.xml')

    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toContain('application/xml')
  })

  describe('Auth admin', () => {
    it('POST /api/admin/auth/login renvoie 200 avec un token valide', async () => {
      mockLogin.mockResolvedValueOnce({ token: 'jwt-token', admin: { id: 1, email: 'admin@test.com' } })

      const res = await request(app)
        .post('/api/admin/auth/login')
        .send({ email: 'admin@test.com', password: 'secret' })

      expect(res.status).toBe(200)
      expect(res.body.token).toBe('jwt-token')
    })

    it('GET /api/admin/auth/verify sans token renvoie 401', async () => {
      const res = await request(app).get('/api/admin/auth/verify')

      expect(res.status).toBe(401)
    })

    it('GET /api/admin/auth/verify avec un token valide renvoie 200', async () => {
      const res = await request(app)
        .get('/api/admin/auth/verify')
        .set('Authorization', `Bearer ${validAdminToken()}`)

      expect(res.status).toBe(200)
      expect(res.body.valid).toBe(true)
    })
  })

  describe('Concerts', () => {
    it('GET /api/concerts (public) renvoie 200', async () => {
      mockGetConcerts.mockResolvedValueOnce([])
      const res = await request(app).get('/api/concerts')

      expect(res.status).toBe(200)
    })

    it('POST /api/concerts/admin sans token renvoie 401', async () => {
      const res = await request(app).post('/api/concerts/admin').send({})

      expect(res.status).toBe(401)
      expect(mockCreateConcert).not.toHaveBeenCalled()
    })

    it('POST /api/concerts/admin avec token valide renvoie 201', async () => {
      mockCreateConcert.mockResolvedValueOnce({ id: 1 })
      const res = await request(app)
        .post('/api/concerts/admin')
        .set('Authorization', `Bearer ${validAdminToken()}`)
        .send({ title: 'T', date: '2026-01-01', location: 'L', slug: 's' })

      expect(res.status).toBe(201)
    })
  })

  it('GET /api/courses/available-days (public) renvoie 200', async () => {
    mockGetAvailableDays.mockResolvedValueOnce(['Lundi'])
    const res = await request(app).get('/api/courses/available-days')

    expect(res.status).toBe(200)
  })

  it('POST /api/contact (public) renvoie 201', async () => {
    mockSendContact.mockResolvedValueOnce(undefined)
    const res = await request(app)
      .post('/api/contact')
      .send({ first_name: 'A', email: 'a@b.com', message: 'Bonjour' })

    expect(res.status).toBe(201)
  })

  it('POST /api/newsletter/subscribe (public) renvoie 201', async () => {
    mockSubscribe.mockResolvedValueOnce({ status: 201, body: { message: 'ok' } })
    const res = await request(app)
      .post('/api/newsletter/subscribe')
      .send({ email: 'a@test.com' })

    expect(res.status).toBe(201)
  })

  it('GET /api/youtube/playlist (public) renvoie 200', async () => {
    mockGetPlaylistVideos.mockResolvedValueOnce({ videos: [], playlistUrl: 'url' })
    const res = await request(app).get('/api/youtube/playlist')

    expect(res.status).toBe(200)
  })

  describe('Upload blog (admin)', () => {
    it('POST /api/blog/admin sans token renvoie 401', async () => {
      const res = await request(app).post('/api/blog/admin').send({})

      expect(res.status).toBe(401)
    })

    it('POST /api/blog/admin avec une image valide renvoie 201', async () => {
      mockUploadImage.mockResolvedValueOnce('https://img.test/a.jpg')
      mockCreatePost.mockResolvedValueOnce({ id: 1 })

      const res = await request(app)
        .post('/api/blog/admin')
        .set('Authorization', `Bearer ${validAdminToken()}`)
        .field('title', 'Titre')
        .field('slug', 'titre')
        .field('content', 'Contenu')
        .attach('image', Buffer.from('fake-image-content'), { filename: 'photo.jpg', contentType: 'image/jpeg' })

      expect(res.status).toBe(201)
    })

    it('POST /api/blog/admin avec un format de fichier non supporté renvoie une erreur', async () => {
      const res = await request(app)
        .post('/api/blog/admin')
        .set('Authorization', `Bearer ${validAdminToken()}`)
        .field('title', 'Titre')
        .field('slug', 'titre')
        .field('content', 'Contenu')
        .attach('image', Buffer.from('not-an-image'), { filename: 'doc.pdf', contentType: 'application/pdf' })

      expect(res.status).toBe(500)
      expect(mockCreatePost).not.toHaveBeenCalled()
    })
  })
})
