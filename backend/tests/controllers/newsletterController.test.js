const { mockReq, mockRes } = require('../helpers/express')

const mockSubscribe = jest.fn()
const mockUnsubscribeByToken = jest.fn()
const mockGetSubscribers = jest.fn()
const mockSendCampaign = jest.fn()
const mockDeleteSubscriber = jest.fn()
const mockDeleteByEmail = jest.fn()

jest.mock('../../services/newsletterService', () => jest.fn().mockImplementation(() => ({
  subscribe: mockSubscribe,
  unsubscribeByToken: mockUnsubscribeByToken,
  getSubscribers: mockGetSubscribers,
  sendCampaign: mockSendCampaign,
  deleteSubscriber: mockDeleteSubscriber,
  deleteByEmail: mockDeleteByEmail
})))

const controller = require('../../controllers/newsletterController')

describe('newsletterController', () => {
  beforeEach(() => jest.clearAllMocks())

  describe('subscribe', () => {
    it('renvoie 400 si email manquant', async () => {
      const res = mockRes()

      await controller.subscribe(mockReq({ body: {} }), res)

      expect(res.status).toHaveBeenCalledWith(400)
    })

    it('renvoie le statut retourné par le service', async () => {
      mockSubscribe.mockResolvedValueOnce({ status: 201, body: { message: 'ok' } })
      const res = mockRes()

      await controller.subscribe(mockReq({ body: { email: 'a@test.com' } }), res)

      expect(res.status).toHaveBeenCalledWith(201)
    })

    it('renvoie 500 si le service lève une erreur', async () => {
      mockSubscribe.mockRejectedValueOnce(new Error('boom'))
      const res = mockRes()

      await controller.subscribe(mockReq({ body: { email: 'a@test.com' } }), res)

      expect(res.status).toHaveBeenCalledWith(500)
    })
  })

  describe('unsubscribe', () => {
    it('renvoie 400 si pas de token', async () => {
      const res = mockRes()

      await controller.unsubscribe(mockReq({ query: {} }), res)

      expect(res.status).toHaveBeenCalledWith(400)
      expect(res.send).toHaveBeenCalled()
    })

    it('renvoie 200 si désinscription réussie', async () => {
      mockUnsubscribeByToken.mockResolvedValueOnce('a@test.com')
      const res = mockRes()

      await controller.unsubscribe(mockReq({ query: { token: 'tok' } }), res)

      expect(res.status).toHaveBeenCalledWith(200)
    })

    it('renvoie 400 si le token est invalide', async () => {
      const err = new Error('invalid')
      err.code = 'INVALID_TOKEN'
      mockUnsubscribeByToken.mockRejectedValueOnce(err)
      const res = mockRes()

      await controller.unsubscribe(mockReq({ query: { token: 'tok' } }), res)

      expect(res.status).toHaveBeenCalledWith(400)
    })

    it('renvoie 500 pour une erreur inattendue', async () => {
      mockUnsubscribeByToken.mockRejectedValueOnce(new Error('boom'))
      const res = mockRes()

      await controller.unsubscribe(mockReq({ query: { token: 'tok' } }), res)

      expect(res.status).toHaveBeenCalledWith(500)
    })
  })

  it('getSubscribers renvoie 200', async () => {
    mockGetSubscribers.mockResolvedValueOnce([{ id: 1 }])
    const res = mockRes()

    await controller.getSubscribers(mockReq(), res)

    expect(res.status).toHaveBeenCalledWith(200)
  })

  it('getSubscribers renvoie 500 en cas d\'erreur service', async () => {
    mockGetSubscribers.mockRejectedValueOnce(new Error('boom'))
    const res = mockRes()

    await controller.getSubscribers(mockReq(), res)

    expect(res.status).toHaveBeenCalledWith(500)
  })

  describe('sendCampaign', () => {
    it('renvoie 400 si sujet ou message manquant', async () => {
      const res = mockRes()

      await controller.sendCampaign(mockReq({ body: { subject: 'S' } }), res)

      expect(res.status).toHaveBeenCalledWith(400)
    })

    it('renvoie 200 avec le résumé d\'envoi', async () => {
      mockSendCampaign.mockResolvedValueOnce({ sent: 2, failed: 0, total: 2 })
      const res = mockRes()

      await controller.sendCampaign(mockReq({ body: { subject: 'S', message: 'M' } }), res)

      expect(res.status).toHaveBeenCalledWith(200)
    })

    it('renvoie 500 en cas d\'erreur service', async () => {
      mockSendCampaign.mockRejectedValueOnce(new Error('boom'))
      const res = mockRes()

      await controller.sendCampaign(mockReq({ body: { subject: 'S', message: 'M' } }), res)

      expect(res.status).toHaveBeenCalledWith(500)
    })
  })

  it('deleteSubscriber renvoie 200', async () => {
    mockDeleteSubscriber.mockResolvedValueOnce(undefined)
    const res = mockRes()

    await controller.deleteSubscriber(mockReq({ params: { id: '1' } }), res)

    expect(res.status).toHaveBeenCalledWith(200)
  })

  it('deleteSubscriber renvoie 500 en cas d\'erreur service', async () => {
    mockDeleteSubscriber.mockRejectedValueOnce(new Error('boom'))
    const res = mockRes()

    await controller.deleteSubscriber(mockReq({ params: { id: '1' } }), res)

    expect(res.status).toHaveBeenCalledWith(500)
  })

  describe('brevoWebhook', () => {
    it('renvoie 401 si le secret est invalide', async () => {
      const res = mockRes()

      await controller.brevoWebhook(mockReq({ query: { secret: 'wrong' }, body: {} }), res)

      expect(res.status).toHaveBeenCalledWith(401)
    })

    it('ne supprime rien pour un événement non listé', async () => {
      const res = mockRes()

      await controller.brevoWebhook(mockReq({
        query: { secret: process.env.BREVO_WEBHOOK_SECRET },
        body: { event: 'delivered', email: 'a@test.com' }
      }), res)

      expect(mockDeleteByEmail).not.toHaveBeenCalled()
      expect(res.status).toHaveBeenCalledWith(200)
    })

    it('supprime l\'abonné pour un événement de suppression', async () => {
      const res = mockRes()

      await controller.brevoWebhook(mockReq({
        query: { secret: process.env.BREVO_WEBHOOK_SECRET },
        body: { event: 'unsubscribed', email: 'a@test.com' }
      }), res)

      expect(mockDeleteByEmail).toHaveBeenCalledWith('a@test.com')
      expect(res.status).toHaveBeenCalledWith(200)
    })

    it('renvoie 200 même si la suppression échoue', async () => {
      mockDeleteByEmail.mockRejectedValueOnce(new Error('boom'))
      const res = mockRes()

      await controller.brevoWebhook(mockReq({
        query: { secret: process.env.BREVO_WEBHOOK_SECRET },
        body: { event: 'unsubscribed', email: 'a@test.com' }
      }), res)

      expect(res.status).toHaveBeenCalledWith(200)
    })
  })
})
