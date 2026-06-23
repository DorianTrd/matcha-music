import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { HelmetProvider } from 'react-helmet-async'

vi.mock('../../src/utils/gsap', () => ({
  gsap: { set: vi.fn(), to: vi.fn() },
  ScrollTrigger: { create: vi.fn(() => ({ kill: vi.fn() })) }
}))

const { default: ContactPage } = await import('../../src/pages/ContactPage')

function renderPage() {
  return render(<HelmetProvider><ContactPage /></HelmetProvider>)
}

describe('ContactPage', () => {
  beforeEach(() => {
    global.fetch = vi.fn()
  })

  it('envoie le message et affiche la confirmation de succès', async () => {
    global.fetch.mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ message: 'ok' }) })

    renderPage()
    fireEvent.change(screen.getByLabelText('Prénom *'), { target: { value: 'Jean' } })
    fireEvent.change(screen.getByLabelText('Email *'), { target: { value: 'jean@test.com' } })
    fireEvent.change(screen.getByLabelText('Message *'), { target: { value: 'Bonjour' } })
    fireEvent.click(screen.getByRole('button', { name: /Envoyer le message/ }))

    await waitFor(() => expect(screen.getByText(/Message envoyé/)).toBeInTheDocument())
    expect(global.fetch).toHaveBeenCalledWith('/api/contact', expect.objectContaining({ method: 'POST' }))
  })

  it('affiche l\'erreur du serveur en cas d\'échec', async () => {
    global.fetch.mockResolvedValueOnce({ ok: false, json: () => Promise.resolve({ error: 'Trop de messages.' }) })

    renderPage()
    fireEvent.change(screen.getByLabelText('Prénom *'), { target: { value: 'Jean' } })
    fireEvent.change(screen.getByLabelText('Email *'), { target: { value: 'jean@test.com' } })
    fireEvent.change(screen.getByLabelText('Message *'), { target: { value: 'Bonjour' } })
    fireEvent.click(screen.getByRole('button', { name: /Envoyer le message/ }))

    await waitFor(() => expect(screen.getByText('Trop de messages.')).toBeInTheDocument())
  })

  it('affiche un message générique en cas d\'erreur réseau', async () => {
    global.fetch.mockRejectedValueOnce(new Error('down'))

    renderPage()
    fireEvent.change(screen.getByLabelText('Prénom *'), { target: { value: 'Jean' } })
    fireEvent.change(screen.getByLabelText('Email *'), { target: { value: 'jean@test.com' } })
    fireEvent.change(screen.getByLabelText('Message *'), { target: { value: 'Bonjour' } })
    fireEvent.click(screen.getByRole('button', { name: /Envoyer le message/ }))

    await waitFor(() => expect(screen.getByText('Impossible de contacter le serveur.')).toBeInTheDocument())
  })

  it('met à jour le compteur de caractères du message', () => {
    renderPage()

    fireEvent.change(screen.getByLabelText('Message *'), { target: { value: 'Bonjour' } })

    expect(screen.getByText('7/1000')).toBeInTheDocument()
  })

  it('met à jour le numéro de téléphone', () => {
    renderPage()

    fireEvent.change(document.getElementById('phone'), { target: { value: '0612345678' } })
  })
})
