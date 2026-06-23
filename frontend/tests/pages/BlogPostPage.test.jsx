import { render, screen, waitFor } from '@testing-library/react'
import { HelmetProvider } from 'react-helmet-async'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import BlogPostPage from '../../src/pages/BlogPostPage'

function renderAt(slug) {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[`/blog/${slug}`]}>
        <Routes>
          <Route path="/blog/:slug" element={<BlogPostPage />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>
  )
}

describe('BlogPostPage', () => {
  beforeEach(() => {
    global.fetch = vi.fn()
  })

  it('affiche le chargement puis l\'article', async () => {
    global.fetch.mockResolvedValueOnce({
      status: 200,
      json: () => Promise.resolve({
        title: 'Mon article', slug: 'mon-article', content: 'Paragraphe 1\nParagraphe 2',
        author_name: 'Mathieu', published_at: '2026-01-01T00:00:00Z'
      })
    })

    renderAt('mon-article')

    expect(screen.getByText('Chargement...')).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Mon article' })).toBeInTheDocument())
    expect(screen.getByText('Paragraphe 1')).toBeInTheDocument()
    expect(screen.getByText('Mathieu')).toBeInTheDocument()
  })

  it('affiche "introuvable" sur une réponse 404', async () => {
    global.fetch.mockResolvedValueOnce({ status: 404 })

    renderAt('inconnu')

    await waitFor(() => expect(screen.getByText('Article introuvable')).toBeInTheDocument())
  })

  it('affiche "introuvable" en cas d\'erreur réseau', async () => {
    global.fetch.mockRejectedValueOnce(new Error('down'))

    renderAt('mon-article')

    await waitFor(() => expect(screen.getByText('Article introuvable')).toBeInTheDocument())
  })

  it('utilise "MATCHA" comme auteur par défaut si non renseigné', async () => {
    global.fetch.mockResolvedValueOnce({
      status: 200,
      json: () => Promise.resolve({ title: 'T', slug: 't', content: 'C' })
    })

    renderAt('t')

    await waitFor(() => expect(screen.getByText(/Article écrit par/)).toBeInTheDocument())
    expect(screen.getByText('MATCHA')).toBeInTheDocument()
  })
})
