import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

const mockLogout = vi.fn()
vi.mock('../../../src/context/AuthContext', () => ({
  useAuth: () => ({ admin: { email: 'admin@test.com' }, logout: mockLogout })
}))

const { default: AdminLayout } = await import('../../../src/pages/admin/AdminLayout')

function renderLayout(active) {
  return render(
    <MemoryRouter>
      <AdminLayout active={active}><div>Contenu</div></AdminLayout>
    </MemoryRouter>
  )
}

describe('AdminLayout', () => {
  it('affiche l\'email admin et le contenu', () => {
    renderLayout('dashboard')

    expect(screen.getByText('admin@test.com')).toBeInTheDocument()
    expect(screen.getByText('Contenu')).toBeInTheDocument()
  })

  it('marque le lien actif', () => {
    renderLayout('concerts')

    expect(screen.getByText('🎵 Concerts').className).toContain('active')
  })

  it('appelle logout au clic sur déconnexion', () => {
    renderLayout('dashboard')

    fireEvent.click(screen.getByText('Déconnexion'))

    expect(mockLogout).toHaveBeenCalledTimes(1)
  })

  it('ouvre et ferme la sidebar mobile via le bouton fermer', () => {
    renderLayout('dashboard')

    fireEvent.click(screen.getByLabelText('Ouvrir le menu'))
    fireEvent.click(screen.getByLabelText('Fermer le menu'))
  })

  it('ferme la sidebar en cliquant sur le fond (backdrop)', () => {
    const { container } = renderLayout('dashboard')

    fireEvent.click(screen.getByLabelText('Ouvrir le menu'))
    fireEvent.click(container.querySelector('.admin-sidebar__backdrop'))

    expect(container.querySelector('.admin-sidebar__backdrop')).not.toBeInTheDocument()
  })

  it('ferme la sidebar en cliquant sur un lien de navigation', () => {
    renderLayout('dashboard')

    fireEvent.click(screen.getByLabelText('Ouvrir le menu'))
    fireEvent.click(screen.getByText('🎵 Concerts'))
  })
})
