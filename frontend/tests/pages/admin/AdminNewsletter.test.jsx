import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { HelmetProvider } from 'react-helmet-async'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../../src/context/AuthContext', () => ({
  useAuth: () => ({ token: 'tok', admin: { email: 'admin@test.com' }, logout: vi.fn() })
}))

const { AdminNewsletter, AdminMessages, AdminBlog } = await import('../../../src/pages/admin/AdminNewsletter')

function renderComp(Component) {
  return render(
    <HelmetProvider>
      <MemoryRouter><Component /></MemoryRouter>
    </HelmetProvider>
  )
}

const subscriber = { id: 1, first_name: 'Jean', email: 'jean@test.com', created_at: '2026-01-01T00:00:00Z' }
const message = { id: 1, first_name: 'Jean', last_name: 'Dupont', email: 'jean@test.com', subject: 'Sujet', message: 'Bonjour', read: false, created_at: '2026-01-01T00:00:00Z' }
const post = { id: 1, title: 'Article', category: 'concerts', published: false, published_at: null }

describe('AdminNewsletter', () => {
  beforeEach(() => {
    global.fetch = vi.fn()
    window.confirm = vi.fn(() => true)
    URL.createObjectURL = vi.fn(() => 'blob:fake')
    HTMLAnchorElement.prototype.click = vi.fn()
  })

  it('affiche les abonnés chargés', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve([subscriber]) })
    renderComp(AdminNewsletter)

    await waitFor(() => expect(screen.getByText('jean@test.com')).toBeInTheDocument())
    expect(screen.getByText('1 abonné(s) actif(s)')).toBeInTheDocument()
  })

  it('exporte les abonnés en CSV', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve([subscriber]) })
    renderComp(AdminNewsletter)
    await waitFor(() => expect(screen.getByText('jean@test.com')).toBeInTheDocument())

    fireEvent.click(screen.getByText('⬇ Exporter CSV'))

    expect(URL.createObjectURL).toHaveBeenCalled()
    expect(HTMLAnchorElement.prototype.click).toHaveBeenCalled()
  })

  it('supprime un abonné après confirmation', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve([subscriber]) })
      .mockResolvedValueOnce({ ok: true })
    renderComp(AdminNewsletter)
    await waitFor(() => expect(screen.getByText('jean@test.com')).toBeInTheDocument())

    fireEvent.click(screen.getByText('Supprimer'))

    await waitFor(() => expect(screen.queryByText('jean@test.com')).not.toBeInTheDocument())
  })

  it('envoie une campagne après confirmation', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve([subscriber]) })
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ message: 'Newsletter envoyée à 1/1 abonné(s).' }) })
    const { container } = renderComp(AdminNewsletter)
    await waitFor(() => expect(screen.getByText('jean@test.com')).toBeInTheDocument())

    fireEvent.click(screen.getByText('✉ Composer une newsletter'))
    fireEvent.change(container.querySelector('input[name="subject"]'), { target: { value: 'Sujet' } })
    fireEvent.change(container.querySelector('textarea[name="message"]'), { target: { value: 'Message' } })
    fireEvent.click(screen.getByRole('button', { name: /Envoyer à/ }))

    await waitFor(() => expect(screen.getByText('Newsletter envoyée à 1/1 abonné(s).')).toBeInTheDocument())
  })

  it('n\'envoie rien si la confirmation est annulée', async () => {
    window.confirm = vi.fn(() => false)
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve([subscriber]) })
    const { container } = renderComp(AdminNewsletter)
    await waitFor(() => expect(screen.getByText('jean@test.com')).toBeInTheDocument())

    fireEvent.click(screen.getByText('✉ Composer une newsletter'))
    fireEvent.change(container.querySelector('input[name="subject"]'), { target: { value: 'Sujet' } })
    fireEvent.change(container.querySelector('textarea[name="message"]'), { target: { value: 'Message' } })
    fireEvent.click(screen.getByRole('button', { name: /Envoyer à/ }))

    expect(global.fetch).toHaveBeenCalledTimes(1)
  })
})

describe('AdminMessages', () => {
  beforeEach(() => {
    global.fetch = vi.fn()
    window.confirm = vi.fn(() => true)
    window.open = vi.fn()
  })

  it('affiche les messages reçus', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve([message]) })
    renderComp(AdminMessages)

    await waitFor(() => expect(screen.getByText('Objet : Sujet')).toBeInTheDocument())
    expect(screen.getByText('1 non lu(s)')).toBeInTheDocument()
  })

  it('marque comme lu puis comme non lu', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve([message]) })
      .mockResolvedValueOnce({ ok: true })
    renderComp(AdminMessages)
    await waitFor(() => expect(screen.getByText('Marquer comme lu')).toBeInTheDocument())

    fireEvent.click(screen.getByText('Marquer comme lu'))

    await waitFor(() => expect(screen.getByText('Marquer non lu')).toBeInTheDocument())
  })

  it('répond via mailto', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve([message]) })
    renderComp(AdminMessages)
    await waitFor(() => expect(screen.getByText('Répondre')).toBeInTheDocument())

    fireEvent.click(screen.getByText('Répondre'))

    expect(window.open).toHaveBeenCalledWith(expect.stringContaining('mailto:jean@test.com'), '_blank', 'noopener,noreferrer')
  })

  it('supprime un message après confirmation', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve([message]) })
      .mockResolvedValueOnce({ ok: true })
    renderComp(AdminMessages)
    await waitFor(() => expect(screen.getByText('Répondre')).toBeInTheDocument())

    fireEvent.click(screen.getByText('Supprimer'))

    await waitFor(() => expect(screen.getByText('Aucun message')).toBeInTheDocument())
  })
})

describe('AdminBlog', () => {
  beforeEach(() => {
    global.fetch = vi.fn()
    window.confirm = vi.fn(() => true)
  })

  it('affiche les articles chargés', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve([post]) })
    renderComp(AdminBlog)

    await waitFor(() => expect(screen.getByText('Article')).toBeInTheDocument())
    expect(screen.getByText('Brouillon')).toBeInTheDocument()
  })

  it('crée un article via FormData', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve([]) })
      .mockResolvedValueOnce({ ok: true })
      .mockResolvedValueOnce({ json: () => Promise.resolve([post]) })

    const { container } = renderComp(AdminBlog)
    await waitFor(() => expect(screen.getByText('0 article(s)')).toBeInTheDocument())

    fireEvent.click(screen.getByText('+ Nouvel article'))
    fireEvent.change(container.querySelector('input[name="title"]'), { target: { value: 'Article' } })
    fireEvent.change(container.querySelector('textarea[name="content"]'), { target: { value: 'Contenu' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(3))
    const [, options] = global.fetch.mock.calls[1]
    expect(options.body).toBeInstanceOf(FormData)
  })

  it('affiche l\'erreur du serveur si la création échoue', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve([]) })
      .mockResolvedValueOnce({ ok: false, json: () => Promise.resolve({ error: 'Slug déjà utilisé.' }) })

    const { container } = renderComp(AdminBlog)
    await waitFor(() => expect(screen.getByText('0 article(s)')).toBeInTheDocument())

    fireEvent.click(screen.getByText('+ Nouvel article'))
    fireEvent.change(container.querySelector('input[name="title"]'), { target: { value: 'Article' } })
    fireEvent.change(container.querySelector('textarea[name="content"]'), { target: { value: 'Contenu' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    await waitFor(() => expect(screen.getByText('Slug déjà utilisé.')).toBeInTheDocument())
  })

  it('bascule la publication d\'un article', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve([post]) })
      .mockResolvedValueOnce({ ok: true })
      .mockResolvedValueOnce({ json: () => Promise.resolve([{ ...post, published: true }]) })

    renderComp(AdminBlog)
    await waitFor(() => expect(screen.getByText('Publier')).toBeInTheDocument())

    fireEvent.click(screen.getByText('Publier'))

    await waitFor(() => expect(screen.getByText('Publié')).toBeInTheDocument())
  })

  it('supprime un article après confirmation', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve([post]) })
      .mockResolvedValueOnce({ ok: true })
      .mockResolvedValueOnce({ json: () => Promise.resolve([]) })

    renderComp(AdminBlog)
    await waitFor(() => expect(screen.getByText('Article')).toBeInTheDocument())

    fireEvent.click(screen.getByText('Supprimer'))

    await waitFor(() => expect(screen.getByText('0 article(s)')).toBeInTheDocument())
  })
})
