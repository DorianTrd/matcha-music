const jwt = require('jsonwebtoken')
const authMiddleware = require('../../middlewares/authMiddleware')

function mockRes() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis()
  }
}

describe('authMiddleware', () => {
  it('refuse la requête sans header Authorization', () => {
    const req = { headers: {} }
    const res = mockRes()
    const next = jest.fn()

    authMiddleware(req, res, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({ error: 'Token manquant. Accès refusé.' })
    expect(next).not.toHaveBeenCalled()
  })

  it('refuse un token invalide', () => {
    const req = { headers: { authorization: 'Bearer invalide' } }
    const res = mockRes()
    const next = jest.fn()

    authMiddleware(req, res, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({ error: 'Token invalide ou expiré.' })
    expect(next).not.toHaveBeenCalled()
  })

  it('refuse un token expiré', () => {
    const expiredToken = jwt.sign({ id: 1 }, process.env.JWT_SECRET, { expiresIn: -10 })
    const req = { headers: { authorization: `Bearer ${expiredToken}` } }
    const res = mockRes()
    const next = jest.fn()

    authMiddleware(req, res, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(next).not.toHaveBeenCalled()
  })

  it('laisse passer un token valide et attache req.admin', () => {
    const token = jwt.sign({ id: 1, email: 'admin@test.com' }, process.env.JWT_SECRET)
    const req = { headers: { authorization: `Bearer ${token}` } }
    const res = mockRes()
    const next = jest.fn()

    authMiddleware(req, res, next)

    expect(next).toHaveBeenCalledTimes(1)
    expect(req.admin).toMatchObject({ id: 1, email: 'admin@test.com' })
    expect(res.status).not.toHaveBeenCalled()
  })
})
