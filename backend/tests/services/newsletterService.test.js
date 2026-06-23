const jwt = require('jsonwebtoken')
const { createBuilder } = require('../helpers/supabaseMock')

jest.mock('../../config/supabase', () => ({ from: jest.fn() }))
jest.mock('../../config/mailer', () => ({ sendMail: jest.fn().mockResolvedValue({}) }))

const supabase = require('../../config/supabase')
const transporter = require('../../config/mailer')
const NewsletterService = require('../../services/newsletterService')

describe('NewsletterService', () => {
  let service

  beforeEach(() => {
    service = new NewsletterService()
    jest.clearAllMocks()
  })

  describe('subscribe', () => {
    it('crée un nouvel abonné et envoie l\'email de bienvenue', async () => {
      supabase.from
        .mockReturnValueOnce(createBuilder({ data: null, error: null })) // recherche existant
        .mockReturnValueOnce(createBuilder({ data: { id: 1, email: 'a@test.com' }, error: null })) // insert

      const result = await service.subscribe('A@test.com', 'Alice')

      expect(result.status).toBe(201)
      expect(result.body.message).toContain('réussie')
      expect(transporter.sendMail).toHaveBeenCalledTimes(1)
    })

    it('renvoie 409 si déjà abonné et actif', async () => {
      supabase.from.mockReturnValueOnce(createBuilder({ data: { id: 1, active: true }, error: null }))

      const result = await service.subscribe('a@test.com')

      expect(result.status).toBe(409)
      expect(transporter.sendMail).not.toHaveBeenCalled()
    })

    it('réactive un abonné existant inactif', async () => {
      supabase.from
        .mockReturnValueOnce(createBuilder({ data: { id: 1, active: false }, error: null }))
        .mockReturnValueOnce(createBuilder({ data: null, error: null })) // update reactivation

      const result = await service.subscribe('a@test.com')

      expect(result.status).toBe(200)
      expect(result.body.message).toContain('réactivé')
      expect(transporter.sendMail).toHaveBeenCalledTimes(1)
    })

    it('propage l\'erreur si la recherche échoue', async () => {
      supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('db error') }))

      await expect(service.subscribe('a@test.com')).rejects.toThrow('db error')
    })

    it('propage l\'erreur si la réactivation échoue', async () => {
      supabase.from
        .mockReturnValueOnce(createBuilder({ data: { id: 1, active: false }, error: null }))
        .mockReturnValueOnce(createBuilder({ data: null, error: new Error('reactivate failed') }))

      await expect(service.subscribe('a@test.com')).rejects.toThrow('reactivate failed')
    })

    it('propage l\'erreur si l\'insertion échoue', async () => {
      supabase.from
        .mockReturnValueOnce(createBuilder({ data: null, error: null }))
        .mockReturnValueOnce(createBuilder({ data: null, error: new Error('insert failed') }))

      await expect(service.subscribe('a@test.com')).rejects.toThrow('insert failed')
    })

    it('avale silencieusement les erreurs d\'envoi de l\'email de bienvenue', async () => {
      supabase.from
        .mockReturnValueOnce(createBuilder({ data: null, error: null }))
        .mockReturnValueOnce(createBuilder({ data: { id: 1 }, error: null }))
      transporter.sendMail.mockRejectedValueOnce(new Error('smtp down'))

      await expect(service.subscribe('a@test.com')).resolves.toMatchObject({ status: 201 })
    })
  })

  describe('unsubscribeByToken', () => {
    it('supprime l\'abonné et renvoie son email', async () => {
      const token = jwt.sign({ email: 'a@test.com' }, process.env.JWT_SECRET)
      supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: null }))

      const email = await service.unsubscribeByToken(token)

      expect(email).toBe('a@test.com')
    })

    it('lève une erreur INVALID_TOKEN si le token est invalide', async () => {
      await expect(service.unsubscribeByToken('token-invalide')).rejects.toMatchObject({ code: 'INVALID_TOKEN' })
    })

    it('propage l\'erreur Supabase si la suppression échoue', async () => {
      const token = jwt.sign({ email: 'a@test.com' }, process.env.JWT_SECRET)
      supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('delete failed') }))

      await expect(service.unsubscribeByToken(token)).rejects.toThrow('delete failed')
    })
  })

  it('deleteByEmail supprime par email normalisé', async () => {
    const builder = createBuilder({ data: null, error: null })
    supabase.from.mockReturnValueOnce(builder)

    await service.deleteByEmail('A@TEST.COM')

    expect(builder.eq).toHaveBeenCalledWith('email', 'a@test.com')
  })

  it('deleteByEmail propage l\'erreur Supabase', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('delete failed') }))

    await expect(service.deleteByEmail('a@test.com')).rejects.toThrow('delete failed')
  })

  it('deleteSubscriber supprime par id', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: null }))

    await expect(service.deleteSubscriber(1)).resolves.toBeUndefined()
  })

  it('deleteSubscriber propage l\'erreur Supabase', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('delete failed') }))

    await expect(service.deleteSubscriber(1)).rejects.toThrow('delete failed')
  })

  it('getSubscribers renvoie les abonnés actifs', async () => {
    const subscribers = [{ id: 1, email: 'a@test.com' }]
    supabase.from.mockReturnValueOnce(createBuilder({ data: subscribers, error: null }))

    const result = await service.getSubscribers()

    expect(result).toEqual(subscribers)
  })

  it('getSubscribers propage l\'erreur Supabase', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('db down') }))

    await expect(service.getSubscribers()).rejects.toThrow('db down')
  })

  describe('sendCampaign', () => {
    it('envoie la campagne à tous les abonnés et compte succès/échecs', async () => {
      supabase.from.mockReturnValueOnce(createBuilder({
        data: [{ email: 'a@test.com' }, { email: 'b@test.com' }],
        error: null
      }))
      transporter.sendMail
        .mockResolvedValueOnce({})
        .mockRejectedValueOnce(new Error('smtp error'))

      const result = await service.sendCampaign('Sujet', 'Message')

      expect(result).toEqual({ sent: 1, failed: 1, total: 2 })
    })
  })
})
