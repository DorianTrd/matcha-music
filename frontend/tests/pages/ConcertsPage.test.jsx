import { render, screen, waitFor } from '@testing-library/react'
import { HelmetProvider } from 'react-helmet-async'

vi.mock('../../src/utils/gsap', () => ({
  gsap: { set: vi.fn(), to: vi.fn(), timeline: vi.fn(() => ({ to: vi.fn().mockReturnThis() })) },
  ScrollTrigger: { create: vi.fn(() => ({ kill: vi.fn() })) }
}))

const { default: ConcertsPage } = await import('../../src/pages/ConcertsPage')

function renderPage() {
  return render(<HelmetProvider><ConcertsPage /></HelmetProvider>)
}

describe('ConcertsPage', () => {
  beforeEach(() => {
    global.fetch = vi.fn()
  })

  it('affiche un état de chargement puis la liste des concerts', async () => {
    global.fetch.mockResolvedValueOnce({
      json: () => Promise.resolve([
        { id: 1, title: 'Concert A', date: '2026-05-01T20:00:00Z', location: 'Salle X', city: 'Annecy' }
      ])
    })

    renderPage()

    expect(screen.getByText('Chargement des dates...')).toBeInTheDocument()
    await waitFor(() => expect(screen.getByText('Concert A')).toBeInTheDocument())
    expect(screen.getByText(/Salle X/)).toBeInTheDocument()
  })

  it('affiche un message si aucun concert n\'est programmé', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve([]) })

    renderPage()

    await waitFor(() => expect(screen.getByText(/Aucun concert programmé/)).toBeInTheDocument())
  })

  it('affiche une erreur si le chargement échoue', async () => {
    global.fetch.mockRejectedValueOnce(new Error('network down'))

    renderPage()

    await waitFor(() => expect(screen.getByText('Impossible de charger les concerts.')).toBeInTheDocument())
  })

  it('affiche le lien billetterie si ticket_url est présent', async () => {
    global.fetch.mockResolvedValueOnce({
      json: () => Promise.resolve([
        { id: 1, title: 'Concert A', date: '2026-05-01T20:00:00Z', location: 'Salle X', ticket_url: 'https://example.com' }
      ])
    })

    renderPage()

    await waitFor(() => expect(screen.getByText('Voir le lieu')).toHaveAttribute('href', 'https://example.com'))
  })
})
