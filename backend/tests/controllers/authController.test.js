const { mockReq, mockRes } = require('../helpers/express')

const mockLogin = jest.fn()
jest.mock('../../services/authService', () => jest.fn().mockImplementation(() => ({ login: mockLogin })))

const { login, verifyToken } = require('../../controllers/authController')

describe('authController.login', () => {
  beforeEach(() => jest.clearAllMocks())

  it('renvoie 400 si email ou mot de passe manquant', async () => {
    const req = mockReq({ body: { email: 'a@test.com' } })
    const res = mockRes()

    await login(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(mockLogin).not.toHaveBeenCalled()
  })

  it('renvoie 401 si les identifiants sont incorrects', async () => {
    mockLogin.mockResolvedValueOnce(null)
    const req = mockReq({ body: { email: 'a@test.com', password: 'wrong' } })
    const res = mockRes()

    await login(req, res)

    expect(res.status).toHaveBeenCalledWith(401)
  })

  it('renvoie 200 avec le token en cas de succès', async () => {
    mockLogin.mockResolvedValueOnce({ token: 'jwt-token', admin: { id: 1, email: 'a@test.com' } })
    const req = mockReq({ body: { email: 'a@test.com', password: 'good' } })
    const res = mockRes()

    await login(req, res)

    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ token: 'jwt-token' }))
  })

  it('renvoie 500 si le service lève une erreur', async () => {
    mockLogin.mockRejectedValueOnce(new Error('db down'))
    const req = mockReq({ body: { email: 'a@test.com', password: 'good' } })
    const res = mockRes()

    await login(req, res)

    expect(res.status).toHaveBeenCalledWith(500)
  })
})

describe('authController.verifyToken', () => {
  it('renvoie valid:true et les infos admin attachées par le middleware', () => {
    const req = mockReq({ admin: { id: 1, email: 'a@test.com' } })
    const res = mockRes()

    verifyToken(req, res)

    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({ valid: true, admin: req.admin })
  })
})
