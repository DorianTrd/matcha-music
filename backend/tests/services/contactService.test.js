const { createBuilder } = require('../helpers/supabaseMock')

jest.mock('../../config/supabase', () => ({ from: jest.fn() }))
jest.mock('../../config/mailer', () => ({ sendMail: jest.fn().mockResolvedValue({}) }))

const supabase = require('../../config/supabase')
const transporter = require('../../config/mailer')
const ContactService = require('../../services/contactService')

describe('ContactService', () => {
  let service

  beforeEach(() => {
    service = new ContactService()
    jest.clearAllMocks()
  })

  describe('sendContact', () => {
    it('insère le message et notifie l\'admin', async () => {
      supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: null }))

      await service.sendContact({ first_name: 'Jean', last_name: 'Dupont', email: 'jean@test.com', phone: '060000000', subject: 'Sujet', message: 'Bonjour' })

      expect(transporter.sendMail).toHaveBeenCalledTimes(1)
    })

    it('utilise des valeurs par défaut pour les champs optionnels manquants', async () => {
      supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: null }))

      await service.sendContact({ first_name: 'Jean', email: 'jean@test.com', message: 'Bonjour' })

      expect(transporter.sendMail).toHaveBeenCalledTimes(1)
    })

    it('propage l\'erreur Supabase sans notifier', async () => {
      supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('insert failed') }))

      await expect(service.sendContact({ first_name: 'A', email: 'a@b.com', message: 'm' })).rejects.toThrow('insert failed')
      expect(transporter.sendMail).not.toHaveBeenCalled()
    })
  })

  it('getMessages renvoie la liste triée', async () => {
    const messages = [{ id: 1 }, { id: 2 }]
    supabase.from.mockReturnValueOnce(createBuilder({ data: messages, error: null }))

    const result = await service.getMessages()

    expect(result).toEqual(messages)
  })

  it('getMessages propage l\'erreur Supabase', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('db down') }))

    await expect(service.getMessages()).rejects.toThrow('db down')
  })

  it('setReadStatus met à jour le statut de lecture', async () => {
    const builder = createBuilder({ data: { id: 1, read: true }, error: null })
    supabase.from.mockReturnValueOnce(builder)

    const result = await service.setReadStatus(1, true)

    expect(builder.update).toHaveBeenCalledWith({ read: true })
    expect(result).toEqual({ id: 1, read: true })
  })

  it('setReadStatus propage l\'erreur Supabase', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('update failed') }))

    await expect(service.setReadStatus(1, true)).rejects.toThrow('update failed')
  })

  it('deleteMessage supprime sans erreur', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: null }))

    await expect(service.deleteMessage(1)).resolves.toBeUndefined()
  })

  it('deleteMessage propage l\'erreur Supabase', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('delete failed') }))

    await expect(service.deleteMessage(1)).rejects.toThrow('delete failed')
  })
})
