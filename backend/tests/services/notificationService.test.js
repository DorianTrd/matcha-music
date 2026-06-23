jest.mock('../../config/mailer', () => ({ sendMail: jest.fn() }))
const transporter = require('../../config/mailer')
const NotificationService = require('../../services/notificationService')

describe('NotificationService.notifyAdmin', () => {
  let service

  beforeEach(() => {
    service = new NotificationService()
    jest.clearAllMocks()
    transporter.sendMail.mockResolvedValue({})
  })

  it('envoie un email à l\'adresse admin configurée', async () => {
    await service.notifyAdmin('Sujet', '<p>corps</p>')

    expect(transporter.sendMail).toHaveBeenCalledTimes(1)
    expect(transporter.sendMail.mock.calls[0][0]).toMatchObject({
      to: process.env.ADMIN_EMAIL,
      subject: 'Sujet'
    })
  })

  it('ne fait rien si ADMIN_EMAIL n\'est pas configuré', async () => {
    const previous = process.env.ADMIN_EMAIL
    delete process.env.ADMIN_EMAIL

    await service.notifyAdmin('Sujet', 'corps')

    expect(transporter.sendMail).not.toHaveBeenCalled()
    process.env.ADMIN_EMAIL = previous
  })

  it('avale silencieusement les erreurs d\'envoi', async () => {
    transporter.sendMail.mockRejectedValueOnce(new Error('smtp down'))

    await expect(service.notifyAdmin('Sujet', 'corps')).resolves.toBeUndefined()
  })
})
