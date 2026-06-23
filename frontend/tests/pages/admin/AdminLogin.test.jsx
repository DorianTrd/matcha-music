import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { HelmetProvider } from 'react-helmet-async'
import { MemoryRouter, Routes, Route } from 'react-router-dom'

const mockLogin = vi.fn()
vi.mock('../../../src/context/AuthContext', () => ({
  useAuth: () => ({ login: mockLogin })
}))

const { default: AdminLogin } = await import('../../../src/pages/admin/AdminLogin')

function renderPage() {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={['/admin/login']}>
        <Routes>
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<div>Dashboard admin</div>} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>
  )
}

describe('AdminLogin', () => {
  beforeEach(() => mockLogin.mockReset())

  it('connecte et redirige vers /admin en cas de succès', async () => {
    mockLogin.mockResolvedValueOnce({ token: 'abc' })
    renderPage()

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'admin@test.com' } })
    fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: 'secret' } })
    fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }))

    await waitFor(() => expect(screen.getByText('Dashboard admin')).toBeInTheDocument())
    expect(mockLogin).toHaveBeenCalledWith('admin@test.com', 'secret')
  })

  it('affiche l\'erreur en cas d\'échec de connexion', async () => {
    mockLogin.mockRejectedValueOnce(new Error('Identifiants incorrects.'))
    renderPage()

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'admin@test.com' } })
    fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: 'wrong' } })
    fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }))

    await waitFor(() => expect(screen.getByText('Identifiants incorrects.')).toBeInTheDocument())
  })
})
