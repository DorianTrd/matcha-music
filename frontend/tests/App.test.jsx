import { render, screen, waitFor } from '@testing-library/react'

vi.mock('../src/utils/gsap', () => ({
  gsap: {
    set: vi.fn(), to: vi.fn(), fromTo: vi.fn(),
    timeline: vi.fn(() => ({ to: vi.fn().mockReturnThis() }))
  },
  ScrollTrigger: { create: vi.fn(() => ({ kill: vi.fn() })), refresh: vi.fn() }
}))

const { default: App } = await import('../src/App')

function renderAt(path) {
  window.history.pushState({}, '', path)
  return render(<App />)
}

describe('App (routing)', () => {
  beforeEach(() => {
    localStorage.clear()
    global.fetch = vi.fn(() => Promise.resolve({ ok: false }))
  })

  it('affiche la page d\'accueil sur "/"', async () => {
    renderAt('/')

    await waitFor(() => expect(screen.getByRole('heading', { name: 'MATCHA' })).toBeInTheDocument())
  })

  it('affiche une page 404 sur une route inconnue', async () => {
    renderAt('/cette-route-n-existe-pas')

    await waitFor(() => expect(screen.getByText('404 — Page introuvable')).toBeInTheDocument())
  })

  it('affiche le formulaire de login sur /admin/login', async () => {
    renderAt('/admin/login')

    await waitFor(() => expect(screen.getByRole('button', { name: 'Se connecter' })).toBeInTheDocument())
  })

  it('redirige vers /admin/login si on accède à /admin sans être connecté', async () => {
    renderAt('/admin')

    await waitFor(() => expect(screen.getByRole('button', { name: 'Se connecter' })).toBeInTheDocument())
  })
})
