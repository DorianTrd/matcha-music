import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { HelmetProvider } from 'react-helmet-async'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../src/utils/gsap', () => ({
  gsap: { set: vi.fn(), to: vi.fn(), timeline: vi.fn(() => ({ to: vi.fn().mockReturnThis() })) },
  ScrollTrigger: { create: vi.fn(() => ({ kill: vi.fn() })) }
}))

const { default: BlogPage } = await import('../../src/pages/BlogPage')

function renderPage() {
  return render(
    <HelmetProvider>
      <MemoryRouter><BlogPage /></MemoryRouter>
    </HelmetProvider>
  )
}

const posts = [
  { id: 1, title: 'Article concert', slug: 'article-concert', category: 'concerts', excerpt: 'Résumé 1', published_at: '2026-01-01T00:00:00Z' },
  { id: 2, title: 'Article cours', slug: 'article-cours', category: 'cours-guitare', excerpt: 'Résumé 2', published_at: '2026-02-01T00:00:00Z' }
]

describe('BlogPage', () => {
  beforeEach(() => {
    global.fetch = vi.fn()
  })

  it('affiche les articles après chargement', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve(posts) })

    renderPage()

    await waitFor(() => expect(screen.getByText('Article concert')).toBeInTheDocument())
    expect(screen.getByText('Article cours')).toBeInTheDocument()
  })

  it('filtre les articles par catégorie', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve(posts) })

    renderPage()
    await waitFor(() => expect(screen.getByText('Article concert')).toBeInTheDocument())

    fireEvent.click(screen.getByRole('button', { name: 'Concerts' }))

    expect(screen.getByText('Article concert')).toBeInTheDocument()
    expect(screen.queryByText('Article cours')).not.toBeInTheDocument()
  })

  it('affiche un message si aucun article n\'est publié', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve([]) })

    renderPage()

    await waitFor(() => expect(screen.getByText(/Aucun article pour le moment/)).toBeInTheDocument())
  })

  it('arrête le chargement même si le fetch échoue', async () => {
    global.fetch.mockRejectedValueOnce(new Error('down'))

    renderPage()

    await waitFor(() => expect(screen.queryByText('Chargement des articles...')).not.toBeInTheDocument())
  })
})
