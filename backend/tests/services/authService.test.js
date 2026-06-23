const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { createBuilder } = require('../helpers/supabaseMock')

jest.mock('../../config/supabase', () => ({ from: jest.fn() }))
const supabase = require('../../config/supabase')
const AuthService = require('../../services/authService')

describe('AuthService.login', () => {
  let authService

  beforeEach(() => {
    authService = new AuthService()
    jest.clearAllMocks()
  })

  it('renvoie null si aucun admin ne correspond à cet email', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: { message: 'not found' } }))

    const result = await authService.login('inconnu@test.com', 'password')

    expect(result).toBeNull()
  })

  it('renvoie null si le mot de passe ne correspond pas', async () => {
    const passwordHash = await bcrypt.hash('bonmotdepasse', 10)
    supabase.from.mockReturnValueOnce(createBuilder({
      data: { id: 1, email: 'admin@test.com', password_hash: passwordHash },
      error: null
    }))

    const result = await authService.login('admin@test.com', 'mauvaismotdepasse')

    expect(result).toBeNull()
  })

  it('renvoie un token JWT et les infos admin si les identifiants sont corrects', async () => {
    const passwordHash = await bcrypt.hash('bonmotdepasse', 10)
    supabase.from.mockReturnValueOnce(createBuilder({
      data: { id: 1, email: 'admin@test.com', password_hash: passwordHash },
      error: null
    }))

    const result = await authService.login('ADMIN@test.com', 'bonmotdepasse')

    expect(result).not.toBeNull()
    expect(result.admin).toEqual({ id: 1, email: 'admin@test.com' })
    const decoded = jwt.verify(result.token, process.env.JWT_SECRET)
    expect(decoded).toMatchObject({ id: 1, email: 'admin@test.com' })
  })

  it('met l\'email en minuscule avant la recherche', async () => {
    const builder = createBuilder({ data: null, error: { message: 'not found' } })
    supabase.from.mockReturnValueOnce(builder)

    await authService.login('ADMIN@TEST.COM', 'whatever')

    expect(builder.eq).toHaveBeenCalledWith('email', 'admin@test.com')
  })
})
