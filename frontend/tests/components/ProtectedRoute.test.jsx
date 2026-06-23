import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import ProtectedRoute from '../../src/components/ProtectedRoute'

const mockUseAuth = vi.fn()
vi.mock('../../src/context/AuthContext', () => ({
  useAuth: () => mockUseAuth()
}))

function renderWithRouter() {
  return render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route path="/admin" element={<ProtectedRoute><div>Contenu protégé</div></ProtectedRoute>} />
        <Route path="/admin/login" element={<div>Page de login</div>} />
      </Routes>
    </MemoryRouter>
  )
}

describe('ProtectedRoute', () => {
  it('affiche un indicateur de chargement pendant loading', () => {
    mockUseAuth.mockReturnValue({ token: null, loading: true })
    renderWithRouter()

    expect(screen.getByText('Chargement...')).toBeInTheDocument()
  })

  it('redirige vers /admin/login si pas de token', () => {
    mockUseAuth.mockReturnValue({ token: null, loading: false })
    renderWithRouter()

    expect(screen.getByText('Page de login')).toBeInTheDocument()
  })

  it('affiche les enfants si un token est présent', () => {
    mockUseAuth.mockReturnValue({ token: 'abc', loading: false })
    renderWithRouter()

    expect(screen.getByText('Contenu protégé')).toBeInTheDocument()
  })
})
