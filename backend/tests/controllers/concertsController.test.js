const { mockReq, mockRes } = require('../helpers/express')

const mockGetConcerts = jest.fn()
const mockGetAllConcerts = jest.fn()
const mockGetConcertBySlug = jest.fn()
const mockCreateConcert = jest.fn()
const mockUpdateConcert = jest.fn()
const mockDeleteConcert = jest.fn()

jest.mock('../../services/concertsService', () => jest.fn().mockImplementation(() => ({
  getConcerts: mockGetConcerts,
  getAllConcerts: mockGetAllConcerts,
  getConcertBySlug: mockGetConcertBySlug,
  createConcert: mockCreateConcert,
  updateConcert: mockUpdateConcert,
  deleteConcert: mockDeleteConcert
})))

const controller = require('../../controllers/concertsController')

describe('concertsController', () => {
  beforeEach(() => jest.clearAllMocks())

  it('getConcerts renvoie 200 avec les données', async () => {
    mockGetConcerts.mockResolvedValueOnce([{ id: 1 }])
    const res = mockRes()

    await controller.getConcerts(mockReq(), res)

    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith([{ id: 1 }])
  })

  it('getConcerts renvoie 500 en cas d\'erreur service', async () => {
    mockGetConcerts.mockRejectedValueOnce(new Error('boom'))
    const res = mockRes()

    await controller.getConcerts(mockReq(), res)

    expect(res.status).toHaveBeenCalledWith(500)
  })

  it('getAllConcerts renvoie 200', async () => {
    mockGetAllConcerts.mockResolvedValueOnce([{ id: 1 }, { id: 2 }])
    const res = mockRes()

    await controller.getAllConcerts(mockReq(), res)

    expect(res.status).toHaveBeenCalledWith(200)
  })

  it('getAllConcerts renvoie 500 en cas d\'erreur service', async () => {
    mockGetAllConcerts.mockRejectedValueOnce(new Error('boom'))
    const res = mockRes()

    await controller.getAllConcerts(mockReq(), res)

    expect(res.status).toHaveBeenCalledWith(500)
  })

  it('getConcertBySlug renvoie 404 si introuvable', async () => {
    mockGetConcertBySlug.mockResolvedValueOnce(null)
    const res = mockRes()

    await controller.getConcertBySlug(mockReq({ params: { slug: 'x' } }), res)

    expect(res.status).toHaveBeenCalledWith(404)
  })

  it('getConcertBySlug renvoie 200 si trouvé', async () => {
    mockGetConcertBySlug.mockResolvedValueOnce({ id: 1, slug: 'x' })
    const res = mockRes()

    await controller.getConcertBySlug(mockReq({ params: { slug: 'x' } }), res)

    expect(res.status).toHaveBeenCalledWith(200)
  })

  it('getConcertBySlug renvoie 500 en cas d\'erreur service', async () => {
    mockGetConcertBySlug.mockRejectedValueOnce(new Error('boom'))
    const res = mockRes()

    await controller.getConcertBySlug(mockReq({ params: { slug: 'x' } }), res)

    expect(res.status).toHaveBeenCalledWith(500)
  })

  describe('createConcert', () => {
    it('renvoie 400 si des champs obligatoires manquent', async () => {
      const res = mockRes()

      await controller.createConcert(mockReq({ body: { title: 'A' } }), res)

      expect(res.status).toHaveBeenCalledWith(400)
      expect(mockCreateConcert).not.toHaveBeenCalled()
    })

    it('renvoie 201 si la création réussit', async () => {
      mockCreateConcert.mockResolvedValueOnce({ id: 1 })
      const body = { title: 'A', date: '2026-01-01', location: 'L', slug: 's' }
      const res = mockRes()

      await controller.createConcert(mockReq({ body }), res)

      expect(res.status).toHaveBeenCalledWith(201)
    })

    it('renvoie 500 si le service échoue', async () => {
      mockCreateConcert.mockRejectedValueOnce(new Error('boom'))
      const body = { title: 'A', date: '2026-01-01', location: 'L', slug: 's' }
      const res = mockRes()

      await controller.createConcert(mockReq({ body }), res)

      expect(res.status).toHaveBeenCalledWith(500)
    })
  })

  it('updateConcert renvoie 200 avec les données modifiées', async () => {
    mockUpdateConcert.mockResolvedValueOnce({ id: 1, title: 'Modifié' })
    const res = mockRes()

    await controller.updateConcert(mockReq({ params: { id: '1' }, body: { title: 'Modifié' } }), res)

    expect(res.status).toHaveBeenCalledWith(200)
  })

  it('updateConcert renvoie 500 en cas d\'erreur service', async () => {
    mockUpdateConcert.mockRejectedValueOnce(new Error('boom'))
    const res = mockRes()

    await controller.updateConcert(mockReq({ params: { id: '1' }, body: {} }), res)

    expect(res.status).toHaveBeenCalledWith(500)
  })

  it('deleteConcert renvoie 200 avec un message', async () => {
    mockDeleteConcert.mockResolvedValueOnce(undefined)
    const res = mockRes()

    await controller.deleteConcert(mockReq({ params: { id: '1' } }), res)

    expect(res.status).toHaveBeenCalledWith(200)
  })

  it('deleteConcert renvoie 500 en cas d\'erreur service', async () => {
    mockDeleteConcert.mockRejectedValueOnce(new Error('boom'))
    const res = mockRes()

    await controller.deleteConcert(mockReq({ params: { id: '1' } }), res)

    expect(res.status).toHaveBeenCalledWith(500)
  })
})
