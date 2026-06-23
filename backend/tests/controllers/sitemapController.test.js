const { mockReq, mockRes } = require('../helpers/express')

const mockGetPosts = jest.fn()
jest.mock('../../services/blogService', () => jest.fn().mockImplementation(() => ({
  getPosts: mockGetPosts
})))

const { getSitemap } = require('../../controllers/sitemapController')

describe('sitemapController.getSitemap', () => {
  beforeEach(() => jest.clearAllMocks())

  it('génère un XML avec les pages statiques et les articles publiés', async () => {
    mockGetPosts.mockResolvedValueOnce([
      { slug: 'mon-article', published_at: '2026-01-01T00:00:00Z' },
      { slug: 'sans-date', published_at: null }
    ])
    const res = mockRes()

    await getSitemap(mockReq(), res)

    expect(res.set).toHaveBeenCalledWith('Content-Type', 'application/xml')
    expect(res.status).toHaveBeenCalledWith(200)
    const xml = res.send.mock.calls[0][0]
    expect(xml).toContain('<urlset')
    expect(xml).toContain('/blog/mon-article')
    expect(xml).toContain('/blog/sans-date')
    expect(xml).toContain('/concerts')
  })

  it('renvoie 500 si la récupération des articles échoue', async () => {
    mockGetPosts.mockRejectedValueOnce(new Error('boom'))
    const res = mockRes()

    await getSitemap(mockReq(), res)

    expect(res.status).toHaveBeenCalledWith(500)
  })
})
