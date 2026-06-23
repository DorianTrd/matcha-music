import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { HelmetProvider } from 'react-helmet-async'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../../src/context/AuthContext', () => ({
  useAuth: () => ({ token: 'tok', admin: { email: 'admin@test.com' }, logout: vi.fn() })
}))

const { default: AdminConcerts } = await import('../../../src/pages/admin/AdminConcerts')

function renderPage() {
  return render(
    <HelmetProvider>
      <MemoryRouter><AdminConcerts /></MemoryRouter>
    </HelmetProvider>
  )
}

const concert = { id: 1, title: 'Concert A', date: '2026-05-01T20:00:00Z', location: 'Salle X', city: 'Annecy' }

describe('AdminConcerts', () => {
  beforeEach(() => {
    global.fetch = vi.fn()
    window.confirm = vi.fn(() => true)
  })

  it('affiche la liste des concerts chargés', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve([concert]) })
    renderPage()

    await waitFor(() => expect(screen.getByText('Concert A')).toBeInTheDocument())
    expect(screen.getByText('1 concert(s) au total')).toBeInTheDocument()
  })

  it('génère un slug automatiquement à partir du titre', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve([]) })
    const { container } = renderPage()
    await waitFor(() => expect(screen.getByText('0 concert(s) au total')).toBeInTheDocument())

    fireEvent.click(screen.getByText('+ Ajouter un concert'))
    fireEvent.change(container.querySelector('input[name="title"]'), { target: { value: 'Mon Super Concert !' } })

    expect(container.querySelector('input[name="slug"]')).toHaveValue('mon-super-concert')
  })

  it('crée un nouveau concert via le formulaire', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve([]) }) // fetch initial
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ id: 2 }) }) // create
      .mockResolvedValueOnce({ json: () => Promise.resolve([concert]) }) // refetch

    const { container } = renderPage()
    await waitFor(() => expect(screen.getByText('0 concert(s) au total')).toBeInTheDocument())

    fireEvent.click(screen.getByText('+ Ajouter un concert'))
    fireEvent.change(container.querySelector('input[name="title"]'), { target: { value: 'Concert A' } })
    fireEvent.change(container.querySelector('input[name="date"]'), { target: { value: '2026-05-01T20:00' } })
    fireEvent.change(container.querySelector('input[name="location"]'), { target: { value: 'Salle X' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    await waitFor(() => expect(screen.getByText('Concert ajouté !')).toBeInTheDocument())
  })

  it('affiche l\'erreur du serveur si la création échoue', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve([]) })
      .mockResolvedValueOnce({ ok: false, json: () => Promise.resolve({ error: 'Champs invalides.' }) })

    const { container } = renderPage()
    await waitFor(() => expect(screen.getByText('0 concert(s) au total')).toBeInTheDocument())

    fireEvent.click(screen.getByText('+ Ajouter un concert'))
    fireEvent.change(container.querySelector('input[name="title"]'), { target: { value: 'Concert A' } })
    fireEvent.change(container.querySelector('input[name="date"]'), { target: { value: '2026-05-01T20:00' } })
    fireEvent.change(container.querySelector('input[name="location"]'), { target: { value: 'Salle X' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    await waitFor(() => expect(screen.getByText('Champs invalides.')).toBeInTheDocument())
  })

  it('pré-remplit le formulaire en mode édition', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve([concert]) })
    const { container } = renderPage()
    await waitFor(() => expect(screen.getByText('Concert A')).toBeInTheDocument())

    fireEvent.click(screen.getByText('Modifier'))

    expect(container.querySelector('input[name="title"]')).toHaveValue('Concert A')
    expect(screen.getByRole('button', { name: 'Mettre à jour' })).toBeInTheDocument()
  })

  it('supprime un concert après confirmation', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve([concert]) })
      .mockResolvedValueOnce({ ok: true })
      .mockResolvedValueOnce({ json: () => Promise.resolve([]) })

    renderPage()
    await waitFor(() => expect(screen.getByText('Concert A')).toBeInTheDocument())

    fireEvent.click(screen.getByText('Supprimer'))

    expect(window.confirm).toHaveBeenCalled()
    await waitFor(() => expect(screen.getByText('0 concert(s) au total')).toBeInTheDocument())
  })

  it('ne supprime pas si la confirmation est annulée', async () => {
    window.confirm = vi.fn(() => false)
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve([concert]) })

    renderPage()
    await waitFor(() => expect(screen.getByText('Concert A')).toBeInTheDocument())

    fireEvent.click(screen.getByText('Supprimer'))

    expect(global.fetch).toHaveBeenCalledTimes(1)
  })
})
