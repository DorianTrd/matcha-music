const { mockReq, mockRes } = require('../helpers/express')

const mockGetAvailableDays = jest.fn()
const mockUpdateAvailableDays = jest.fn()
const mockGetReservations = jest.fn()
const mockCreateReservation = jest.fn()
const mockUpdateReservationStatus = jest.fn()
const mockDeleteReservation = jest.fn()

jest.mock('../../services/coursesService', () => jest.fn().mockImplementation(() => ({
  getAvailableDays: mockGetAvailableDays,
  updateAvailableDays: mockUpdateAvailableDays,
  getReservations: mockGetReservations,
  createReservation: mockCreateReservation,
  updateReservationStatus: mockUpdateReservationStatus,
  deleteReservation: mockDeleteReservation
})))

const controller = require('../../controllers/coursesController')

describe('coursesController', () => {
  beforeEach(() => jest.clearAllMocks())

  describe('getAvailableDays', () => {
    it('renvoie les jours configurés', async () => {
      mockGetAvailableDays.mockResolvedValueOnce(['Lundi', 'Mardi'])
      const res = mockRes()

      await controller.getAvailableDays(mockReq(), res)

      expect(res.status).toHaveBeenCalledWith(200)
      expect(res.json).toHaveBeenCalledWith({ available_days: ['Lundi', 'Mardi'] })
    })

    it('retombe sur tous les jours si la config est vide', async () => {
      mockGetAvailableDays.mockResolvedValueOnce(null)
      const res = mockRes()

      await controller.getAvailableDays(mockReq(), res)

      expect(res.json).toHaveBeenCalledWith({ available_days: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'] })
    })

    it('renvoie 500 en cas d\'erreur service', async () => {
      mockGetAvailableDays.mockRejectedValueOnce(new Error('boom'))
      const res = mockRes()

      await controller.getAvailableDays(mockReq(), res)

      expect(res.status).toHaveBeenCalledWith(500)
    })
  })

  describe('updateAvailableDays', () => {
    it('renvoie 400 si pas un tableau', async () => {
      const res = mockRes()

      await controller.updateAvailableDays(mockReq({ body: { available_days: 'Lundi' } }), res)

      expect(res.status).toHaveBeenCalledWith(400)
    })

    it('renvoie 400 si tableau vide', async () => {
      const res = mockRes()

      await controller.updateAvailableDays(mockReq({ body: { available_days: [] } }), res)

      expect(res.status).toHaveBeenCalledWith(400)
    })

    it('renvoie 400 si jour invalide', async () => {
      const res = mockRes()

      await controller.updateAvailableDays(mockReq({ body: { available_days: ['Lundi', 'Funday'] } }), res)

      expect(res.status).toHaveBeenCalledWith(400)
      expect(mockUpdateAvailableDays).not.toHaveBeenCalled()
    })

    it('met à jour et renvoie 200 si valide', async () => {
      mockUpdateAvailableDays.mockResolvedValueOnce(['Lundi'])
      const res = mockRes()

      await controller.updateAvailableDays(mockReq({ body: { available_days: ['Lundi'] } }), res)

      expect(res.status).toHaveBeenCalledWith(200)
    })

    it('renvoie 500 avec le message d\'erreur du service', async () => {
      mockUpdateAvailableDays.mockRejectedValueOnce(new Error('table manquante'))
      const res = mockRes()

      await controller.updateAvailableDays(mockReq({ body: { available_days: ['Lundi'] } }), res)

      expect(res.status).toHaveBeenCalledWith(500)
      expect(res.json).toHaveBeenCalledWith({ error: 'table manquante' })
    })

    it('renvoie 500 avec un message générique si l\'erreur n\'en a pas', async () => {
      mockUpdateAvailableDays.mockRejectedValueOnce({})
      const res = mockRes()

      await controller.updateAvailableDays(mockReq({ body: { available_days: ['Lundi'] } }), res)

      expect(res.json).toHaveBeenCalledWith({ error: 'Erreur serveur.' })
    })
  })

  it('getReservations renvoie 200 avec la liste', async () => {
    mockGetReservations.mockResolvedValueOnce([{ id: 1 }])
    const res = mockRes()

    await controller.getReservations(mockReq(), res)

    expect(res.status).toHaveBeenCalledWith(200)
  })

  it('getReservations renvoie 500 en cas d\'erreur service', async () => {
    mockGetReservations.mockRejectedValueOnce(new Error('boom'))
    const res = mockRes()

    await controller.getReservations(mockReq(), res)

    expect(res.status).toHaveBeenCalledWith(500)
  })

  describe('createReservation', () => {
    it('renvoie 400 si champs obligatoires manquants', async () => {
      const res = mockRes()

      await controller.createReservation(mockReq({ body: { first_name: 'A' } }), res)

      expect(res.status).toHaveBeenCalledWith(400)
    })

    it('renvoie 400 si message trop long', async () => {
      const res = mockRes()
      const body = { first_name: 'A', last_name: 'B', email: 'a@b.com', message: 'x'.repeat(501) }

      await controller.createReservation(mockReq({ body }), res)

      expect(res.status).toHaveBeenCalledWith(400)
    })

    it('renvoie 400 si le jour souhaité n\'est pas autorisé', async () => {
      mockGetAvailableDays.mockResolvedValueOnce(['Lundi'])
      const res = mockRes()
      const body = { first_name: 'A', last_name: 'B', email: 'a@b.com', preferred_date: 'Mardi' }

      await controller.createReservation(mockReq({ body }), res)

      expect(res.status).toHaveBeenCalledWith(400)
      expect(mockCreateReservation).not.toHaveBeenCalled()
    })

    it('convertit le jour souhaité en date ISO et crée la réservation', async () => {
      mockGetAvailableDays.mockResolvedValueOnce(['Lundi'])
      mockCreateReservation.mockResolvedValueOnce({ id: 1 })
      const res = mockRes()
      const body = { first_name: 'A', last_name: 'B', email: 'a@b.com', preferred_date: 'Lundi' }

      await controller.createReservation(mockReq({ body }), res)

      expect(res.status).toHaveBeenCalledWith(201)
      const sentPayload = mockCreateReservation.mock.calls[0][0]
      expect(sentPayload.preferred_date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    })

    it.each(['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'])(
      'convertit %s en date ISO future quelle que soit le jour actuel',
      async (weekDay) => {
        mockGetAvailableDays.mockResolvedValueOnce([weekDay])
        mockCreateReservation.mockResolvedValueOnce({ id: 1 })
        const res = mockRes()
        const body = { first_name: 'A', last_name: 'B', email: 'a@b.com', preferred_date: weekDay }

        await controller.createReservation(mockReq({ body }), res)

        const sentPayload = mockCreateReservation.mock.calls[0][0]
        expect(sentPayload.preferred_date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      }
    )

    it('renvoie 500 si le service échoue', async () => {
      mockGetAvailableDays.mockResolvedValueOnce(['Lundi'])
      mockCreateReservation.mockRejectedValueOnce(new Error('boom'))
      const res = mockRes()
      const body = { first_name: 'A', last_name: 'B', email: 'a@b.com' }

      await controller.createReservation(mockReq({ body }), res)

      expect(res.status).toHaveBeenCalledWith(500)
    })
  })

  describe('updateReservationStatus', () => {
    it('renvoie 400 si le statut est invalide', async () => {
      const res = mockRes()

      await controller.updateReservationStatus(mockReq({ params: { id: '1' }, body: { status: 'wrong' } }), res)

      expect(res.status).toHaveBeenCalledWith(400)
    })

    it('renvoie 200 si le statut est valide', async () => {
      mockUpdateReservationStatus.mockResolvedValueOnce({ id: 1, status: 'confirmed' })
      const res = mockRes()

      await controller.updateReservationStatus(mockReq({ params: { id: '1' }, body: { status: 'confirmed' } }), res)

      expect(res.status).toHaveBeenCalledWith(200)
    })

    it('renvoie 500 en cas d\'erreur service', async () => {
      mockUpdateReservationStatus.mockRejectedValueOnce(new Error('boom'))
      const res = mockRes()

      await controller.updateReservationStatus(mockReq({ params: { id: '1' }, body: { status: 'confirmed' } }), res)

      expect(res.status).toHaveBeenCalledWith(500)
    })
  })

  it('deleteReservation renvoie 200', async () => {
    mockDeleteReservation.mockResolvedValueOnce(undefined)
    const res = mockRes()

    await controller.deleteReservation(mockReq({ params: { id: '1' } }), res)

    expect(res.status).toHaveBeenCalledWith(200)
  })

  it('deleteReservation renvoie 500 en cas d\'erreur service', async () => {
    mockDeleteReservation.mockRejectedValueOnce(new Error('boom'))
    const res = mockRes()

    await controller.deleteReservation(mockReq({ params: { id: '1' } }), res)

    expect(res.status).toHaveBeenCalledWith(500)
  })
})
