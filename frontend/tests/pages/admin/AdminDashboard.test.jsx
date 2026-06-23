import { render, screen, waitFor } from '@testing-library/react'
import { HelmetProvider } from 'react-helmet-async'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../../src/context/AuthContext', () => ({
  useAuth: () => ({ token: 'tok', admin: { email: 'admin@test.com' }, logout: vi.fn() })
}))

const { default: AdminDashboard } = await import('../../../src/pages/admin/AdminDashboard')

function renderPage() {
  return render(
    <HelmetProvider>
      <MemoryRouter><AdminDashboard /></MemoryRouter>
    </HelmetProvider>
  )
}

describe('AdminDashboard', () => {
  beforeEach(() => {
    global.fetch = vi.fn()
  })

  it('affiche les statistiques calculées depuis les 4 endpoints', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve([{ id: 1 }, { id: 2 }]) }) // concerts
      .mockResolvedValueOnce({ json: () => Promise.resolve([{ status: 'pending' }, { status: 'confirmed' }]) }) // reservations
      .mockResolvedValueOnce({ json: () => Promise.resolve([{ id: 1 }, { id: 2 }, { id: 3 }]) }) // subscribers
      .mockResolvedValueOnce({ json: () => Promise.resolve([{ read: false }, { read: true }]) }) // messages

    renderPage()

    await waitFor(() => expect(screen.getByText('2')).toBeInTheDocument()) // concerts count
    expect(screen.getAllByText('1').length).toBeGreaterThan(0) // pending reservations + unread messages
    expect(screen.getByText('3')).toBeInTheDocument() // subscribers
  })

  it('n\'affiche aucune statistique si les réponses ne sont pas des tableaux', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve({ error: 'unauthorized' }) })
      .mockResolvedValueOnce({ json: () => Promise.resolve({ error: 'unauthorized' }) })
      .mockResolvedValueOnce({ json: () => Promise.resolve({ error: 'unauthorized' }) })
      .mockResolvedValueOnce({ json: () => Promise.resolve({ error: 'unauthorized' }) })

    renderPage()

    await waitFor(() => expect(screen.getAllByText('0').length).toBe(4))
  })
})
