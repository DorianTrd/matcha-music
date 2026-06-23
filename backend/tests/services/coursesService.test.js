const { createBuilder } = require('../helpers/supabaseMock')

jest.mock('../../config/supabase', () => ({ from: jest.fn() }))
jest.mock('../../config/mailer', () => ({ sendMail: jest.fn().mockResolvedValue({}) }))

const supabase = require('../../config/supabase')
const transporter = require('../../config/mailer')
const CoursesService = require('../../services/coursesService')

describe('CoursesService', () => {
  let service

  beforeEach(() => {
    service = new CoursesService()
    jest.clearAllMocks()
  })

  describe('getAvailableDays', () => {
    it('renvoie les jours configurés', async () => {
      supabase.from.mockReturnValueOnce(createBuilder({ data: { available_days: ['Lundi', 'Mardi'] }, error: null }))

      const result = await service.getAvailableDays()

      expect(result).toEqual(['Lundi', 'Mardi'])
    })

    it('renvoie null si la table n\'existe pas (code 42P01)', async () => {
      supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: { code: '42P01' } }))

      const result = await service.getAvailableDays()

      expect(result).toBeNull()
    })

    it('renvoie null si aucune ligne configurée', async () => {
      supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: null }))

      const result = await service.getAvailableDays()

      expect(result).toBeNull()
    })

    it('propage les autres erreurs', async () => {
      supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: { code: 'OTHER', message: 'boom' } }))

      await expect(service.getAvailableDays()).rejects.toMatchObject({ message: 'boom' })
    })
  })

  describe('updateAvailableDays', () => {
    it('met à jour et renvoie les jours', async () => {
      const builder = createBuilder({ data: { available_days: ['Lundi'] }, error: null })
      supabase.from.mockReturnValueOnce(builder)

      const result = await service.updateAvailableDays(['Lundi'])

      expect(result).toEqual(['Lundi'])
    })

    it('lève une erreur explicite si la table est manquante', async () => {
      supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: { code: '42P01' } }))

      await expect(service.updateAvailableDays(['Lundi'])).rejects.toThrow('migration SQL')
    })

    it('propage les autres erreurs Supabase', async () => {
      supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: { code: 'OTHER', message: 'boom' } }))

      await expect(service.updateAvailableDays(['Lundi'])).rejects.toMatchObject({ message: 'boom' })
    })
  })

  it('getReservations renvoie la liste triée', async () => {
    const reservations = [{ id: 1 }, { id: 2 }]
    supabase.from.mockReturnValueOnce(createBuilder({ data: reservations, error: null }))

    const result = await service.getReservations()

    expect(result).toEqual(reservations)
  })

  it('getReservations propage l\'erreur Supabase', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('db down') }))

    await expect(service.getReservations()).rejects.toThrow('db down')
  })

  describe('createReservation', () => {
    it('insère la réservation et notifie l\'admin', async () => {
      const payload = { first_name: 'Jean', last_name: 'Dupont', email: 'jean@test.com', phone: '0600000000', message: 'hello', preferred_date: '2026-01-05' }
      supabase.from.mockReturnValueOnce(createBuilder({ data: { id: 1, ...payload, status: 'pending' }, error: null }))

      const result = await service.createReservation(payload)

      expect(result).toMatchObject({ id: 1, status: 'pending' })
      expect(transporter.sendMail).toHaveBeenCalledTimes(1)
      expect(transporter.sendMail.mock.calls[0][0].subject).toContain('cours de guitare')
    })

    it('propage l\'erreur Supabase sans notifier', async () => {
      supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('insert failed') }))

      await expect(service.createReservation({ first_name: 'A', last_name: 'B', email: 'a@b.com' })).rejects.toThrow('insert failed')
      expect(transporter.sendMail).not.toHaveBeenCalled()
    })
  })

  it('updateReservationStatus met à jour le statut', async () => {
    const builder = createBuilder({ data: { id: 1, status: 'confirmed' }, error: null })
    supabase.from.mockReturnValueOnce(builder)

    const result = await service.updateReservationStatus(1, 'confirmed')

    expect(builder.update).toHaveBeenCalledWith({ status: 'confirmed' })
    expect(result).toEqual({ id: 1, status: 'confirmed' })
  })

  it('updateReservationStatus propage l\'erreur Supabase', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('update failed') }))

    await expect(service.updateReservationStatus(1, 'confirmed')).rejects.toThrow('update failed')
  })

  it('deleteReservation supprime sans erreur', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: null }))

    await expect(service.deleteReservation(1)).resolves.toBeUndefined()
  })

  it('deleteReservation propage l\'erreur Supabase', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('delete failed') }))

    await expect(service.deleteReservation(1)).rejects.toThrow('delete failed')
  })
})
