const { mockReq, mockRes } = require('../helpers/express')

const mockSendContact = jest.fn()
const mockGetMessages = jest.fn()
const mockSetReadStatus = jest.fn()
const mockDeleteMessage = jest.fn()

jest.mock('../../services/contactService', () => jest.fn().mockImplementation(() => ({
  sendContact: mockSendContact,
  getMessages: mockGetMessages,
  setReadStatus: mockSetReadStatus,
  deleteMessage: mockDeleteMessage
})))

const controller = require('../../controllers/contactController')

describe('contactController', () => {
  beforeEach(() => jest.clearAllMocks())

  describe('sendContact', () => {
    it('renvoie 400 si champs obligatoires manquants', async () => {
      const res = mockRes()

      await controller.sendContact(mockReq({ body: { first_name: 'A' } }), res)

      expect(res.status).toHaveBeenCalledWith(400)
    })

    it('renvoie 400 si message trop long', async () => {
      const res = mockRes()
      const body = { first_name: 'A', email: 'a@b.com', message: 'x'.repeat(1001) }

      await controller.sendContact(mockReq({ body }), res)

      expect(res.status).toHaveBeenCalledWith(400)
    })

    it('renvoie 201 si envoyé avec succès', async () => {
      mockSendContact.mockResolvedValueOnce(undefined)
      const res = mockRes()
      const body = { first_name: 'A', email: 'a@b.com', message: 'Bonjour' }

      await controller.sendContact(mockReq({ body }), res)

      expect(res.status).toHaveBeenCalledWith(201)
    })

    it('renvoie 500 si le service échoue', async () => {
      mockSendContact.mockRejectedValueOnce(new Error('boom'))
      const res = mockRes()
      const body = { first_name: 'A', email: 'a@b.com', message: 'Bonjour' }

      await controller.sendContact(mockReq({ body }), res)

      expect(res.status).toHaveBeenCalledWith(500)
    })
  })

  it('getMessages renvoie 200', async () => {
    mockGetMessages.mockResolvedValueOnce([{ id: 1 }])
    const res = mockRes()

    await controller.getMessages(mockReq(), res)

    expect(res.status).toHaveBeenCalledWith(200)
  })

  it('getMessages renvoie 500 en cas d\'erreur service', async () => {
    mockGetMessages.mockRejectedValueOnce(new Error('boom'))
    const res = mockRes()

    await controller.getMessages(mockReq(), res)

    expect(res.status).toHaveBeenCalledWith(500)
  })

  describe('updateReadStatus', () => {
    it('renvoie 400 si read n\'est pas un booléen', async () => {
      const res = mockRes()

      await controller.updateReadStatus(mockReq({ params: { id: '1' }, body: { read: 'oui' } }), res)

      expect(res.status).toHaveBeenCalledWith(400)
    })

    it('renvoie 200 si valide', async () => {
      mockSetReadStatus.mockResolvedValueOnce({ id: 1, read: true })
      const res = mockRes()

      await controller.updateReadStatus(mockReq({ params: { id: '1' }, body: { read: true } }), res)

      expect(res.status).toHaveBeenCalledWith(200)
    })

    it('renvoie 500 en cas d\'erreur service', async () => {
      mockSetReadStatus.mockRejectedValueOnce(new Error('boom'))
      const res = mockRes()

      await controller.updateReadStatus(mockReq({ params: { id: '1' }, body: { read: true } }), res)

      expect(res.status).toHaveBeenCalledWith(500)
    })
  })

  it('deleteMessage renvoie 200', async () => {
    mockDeleteMessage.mockResolvedValueOnce(undefined)
    const res = mockRes()

    await controller.deleteMessage(mockReq({ params: { id: '1' } }), res)

    expect(res.status).toHaveBeenCalledWith(200)
  })

  it('deleteMessage renvoie 500 si erreur', async () => {
    mockDeleteMessage.mockRejectedValueOnce(new Error('boom'))
    const res = mockRes()

    await controller.deleteMessage(mockReq({ params: { id: '1' } }), res)

    expect(res.status).toHaveBeenCalledWith(500)
  })
})
