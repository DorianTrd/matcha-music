import { render, screen, waitFor, act } from '@testing-library/react'
import { AuthProvider, useAuth } from '../../src/context/AuthContext'

function Consumer() {
  const { token, admin, loading, login, logout } = useAuth()
  return (
    <div>
      <span data-testid="loading">{String(loading)}</span>
      <span data-testid="token">{token || 'none'}</span>
      <span data-testid="admin-email">{admin?.email || 'none'}</span>
      <button onClick={() => login('admin@test.com', 'secret').catch(() => {})}>login</button>
      <button onClick={logout}>logout</button>
    </div>
  )
}

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear()
    global.fetch = vi.fn()
  })

  it('démarre loading=false sans token stocké', async () => {
    render(<AuthProvider><Consumer /></AuthProvider>)

    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'))
    expect(screen.getByTestId('token')).toHaveTextContent('none')
  })

  it('vérifie le token stocké au démarrage et charge l\'admin si valide', async () => {
    localStorage.setItem('matcha_admin_token', 'stored-token')
    global.fetch.mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ admin: { email: 'admin@test.com' } }) })

    render(<AuthProvider><Consumer /></AuthProvider>)

    await waitFor(() => expect(screen.getByTestId('admin-email')).toHaveTextContent('admin@test.com'))
    expect(global.fetch).toHaveBeenCalledWith('/api/admin/auth/verify', {
      headers: { Authorization: 'Bearer stored-token' }
    })
  })

  it('déconnecte si le token stocké est invalide (réponse non ok)', async () => {
    localStorage.setItem('matcha_admin_token', 'stored-token')
    global.fetch.mockResolvedValueOnce({ ok: false })

    render(<AuthProvider><Consumer /></AuthProvider>)

    await waitFor(() => expect(screen.getByTestId('token')).toHaveTextContent('none'))
    expect(localStorage.getItem('matcha_admin_token')).toBeNull()
  })

  it('déconnecte si la vérification échoue (erreur réseau)', async () => {
    localStorage.setItem('matcha_admin_token', 'stored-token')
    global.fetch.mockRejectedValueOnce(new Error('network down'))

    render(<AuthProvider><Consumer /></AuthProvider>)

    await waitFor(() => expect(screen.getByTestId('token')).toHaveTextContent('none'))
  })

  it('login stocke le token et les infos admin en cas de succès', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ token: 'new-token', admin: { email: 'admin@test.com' } })
    })

    render(<AuthProvider><Consumer /></AuthProvider>)
    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'))

    await act(async () => {
      screen.getByText('login').click()
    })

    expect(screen.getByTestId('token')).toHaveTextContent('new-token')
    expect(screen.getByTestId('admin-email')).toHaveTextContent('admin@test.com')
    expect(localStorage.getItem('matcha_admin_token')).toBe('new-token')
  })

  it('login lève une erreur en cas d\'échec et ne stocke rien', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      json: () => Promise.resolve({ error: 'Identifiants incorrects.' })
    })

    render(<AuthProvider><Consumer /></AuthProvider>)
    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'))

    await act(async () => {
      screen.getByText('login').click()
    })

    expect(screen.getByTestId('token')).toHaveTextContent('none')
    expect(localStorage.getItem('matcha_admin_token')).toBeNull()
  })

  it('logout supprime le token et l\'admin', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ token: 'new-token', admin: { email: 'admin@test.com' } })
    })

    render(<AuthProvider><Consumer /></AuthProvider>)
    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'))
    await act(async () => { screen.getByText('login').click() })
    await act(async () => { screen.getByText('logout').click() })

    expect(screen.getByTestId('token')).toHaveTextContent('none')
    expect(localStorage.getItem('matcha_admin_token')).toBeNull()
  })
})
