import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { HelmetProvider } from 'react-helmet-async'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../../src/context/AuthContext', () => ({
  useAuth: () => ({ token: 'tok', admin: { email: 'admin@test.com' }, logout: vi.fn() })
}))

const { default: AdminCourses } = await import('../../../src/pages/admin/AdminCourses')

function renderPage() {
  return render(
    <HelmetProvider>
      <MemoryRouter><AdminCourses /></MemoryRouter>
    </HelmetProvider>
  )
}

const reservation = { id: 1, first_name: 'Jean', last_name: 'Dupont', email: 'jean@test.com', phone: '0600000000', preferred_date: 'Lundi', message: 'Bonjour', status: 'pending' }

describe('AdminCourses', () => {
  beforeEach(() => {
    global.fetch = vi.fn()
    window.confirm = vi.fn(() => true)
    window.open = vi.fn()
  })

  it('affiche les réservations et les jours disponibles', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve([reservation]) })
      .mockResolvedValueOnce({ json: () => Promise.resolve({ available_days: ['Lundi', 'Mardi'] }) })

    renderPage()

    await waitFor(() => expect(screen.getByText('Jean Dupont')).toBeInTheDocument())
    expect(screen.getByLabelText('Lundi')).toBeChecked()
    expect(screen.getByLabelText('Mercredi')).not.toBeChecked()
  })

  it('coche/décoche un jour et sauvegarde', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve([]) })
      .mockResolvedValueOnce({ json: () => Promise.resolve({ available_days: ['Lundi'] }) })
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ available_days: ['Lundi', 'Mardi'] }) })

    renderPage()
    await waitFor(() => expect(screen.getByLabelText('Lundi')).toBeChecked())

    fireEvent.click(screen.getByLabelText('Mardi'))
    fireEvent.click(screen.getByText('Enregistrer les jours'))

    await waitFor(() => expect(screen.getByText('Jours souhaités mis à jour.')).toBeInTheDocument())
  })

  it('affiche une erreur si la sauvegarde des jours échoue', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve([]) })
      .mockResolvedValueOnce({ json: () => Promise.resolve({ available_days: ['Lundi'] }) })
      .mockResolvedValueOnce({ ok: false, json: () => Promise.resolve({ error: 'Erreur serveur.' }) })

    renderPage()
    await waitFor(() => expect(screen.getByLabelText('Lundi')).toBeChecked())

    fireEvent.click(screen.getByText('Enregistrer les jours'))

    await waitFor(() => expect(screen.getByText('Erreur serveur.')).toBeInTheDocument())
  })

  it('change le statut d\'une réservation', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve([reservation]) })
      .mockResolvedValueOnce({ json: () => Promise.resolve({ available_days: ['Lundi'] }) })
      .mockResolvedValueOnce({ ok: true })

    renderPage()
    await waitFor(() => expect(screen.getByText('Jean Dupont')).toBeInTheDocument())

    fireEvent.click(screen.getByText('Marquer confirmé'))

    await waitFor(() => expect(screen.getByText('Confirmé')).toBeInTheDocument())
  })

  it('ouvre un mailto en cliquant sur Répondre', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve([reservation]) })
      .mockResolvedValueOnce({ json: () => Promise.resolve({ available_days: ['Lundi'] }) })

    renderPage()
    await waitFor(() => expect(screen.getByText('Jean Dupont')).toBeInTheDocument())

    fireEvent.click(screen.getByText('Répondre'))

    expect(window.open).toHaveBeenCalledWith(expect.stringContaining('mailto:jean@test.com'), '_blank', 'noopener,noreferrer')
  })

  it('supprime une réservation après confirmation', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve([reservation]) })
      .mockResolvedValueOnce({ json: () => Promise.resolve({ available_days: ['Lundi'] }) })
      .mockResolvedValueOnce({ ok: true })

    renderPage()
    await waitFor(() => expect(screen.getByText('Jean Dupont')).toBeInTheDocument())

    fireEvent.click(screen.getByText('Supprimer'))

    await waitFor(() => expect(screen.queryByText('Jean Dupont')).not.toBeInTheDocument())
  })
})
