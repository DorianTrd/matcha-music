import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { HelmetProvider } from 'react-helmet-async'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../src/utils/gsap', () => ({
  gsap: {
    set: vi.fn(),
    to: vi.fn(),
    fromTo: vi.fn(),
    timeline: vi.fn(() => ({ to: vi.fn().mockReturnThis() }))
  },
  ScrollTrigger: { create: vi.fn(() => ({ kill: vi.fn() })), refresh: vi.fn() }
}))

const { default: HomePage } = await import('../../src/pages/HomePage')

function renderPage() {
  return render(
    <HelmetProvider>
      <MemoryRouter><HomePage /></MemoryRouter>
    </HelmetProvider>
  )
}

describe('HomePage', () => {
  beforeEach(() => {
    sessionStorage.clear()
    global.fetch = vi.fn((url) => {
      if (String(url).includes('youtube')) return Promise.resolve({ ok: false })
      return Promise.resolve({ ok: true, json: () => Promise.resolve({ message: 'ok' }) })
    })
  })

  it('affiche le titre hero et le lien vers les concerts', () => {
    renderPage()

    expect(screen.getByRole('heading', { name: 'MATCHA' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Voir les concerts/ })).toHaveAttribute('href', '/concerts')
  })

  it('change de slide au clic sur un point du carousel', () => {
    renderPage()
    const dots = screen.getAllByLabelText(/Aller à la diapositive/)

    fireEvent.click(dots[2])

    expect(dots[2].className).toContain('is-active')
  })

  it('inscrit à la newsletter avec succès', async () => {
    renderPage()

    fireEvent.change(screen.getByLabelText('Email *'), { target: { value: 'a@test.com' } })
    fireEvent.click(screen.getByRole('button', { name: /S'inscrire/ }))

    await waitFor(() => expect(screen.getByText(/Bienvenue/)).toBeInTheDocument())
  })

  it('affiche une erreur newsletter si le serveur refuse', async () => {
    global.fetch = vi.fn((url) => {
      if (String(url).includes('youtube')) return Promise.resolve({ ok: false })
      return Promise.resolve({ ok: false, json: () => Promise.resolve({ error: 'Déjà inscrit.' }) })
    })
    renderPage()

    fireEvent.change(screen.getByLabelText('Email *'), { target: { value: 'a@test.com' } })
    fireEvent.click(screen.getByRole('button', { name: /S'inscrire/ }))

    await waitFor(() => expect(screen.getByText('Déjà inscrit.')).toBeInTheDocument())
  })
})
