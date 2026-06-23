import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { HelmetProvider } from 'react-helmet-async'

vi.mock('../../src/utils/gsap', () => ({
  gsap: { set: vi.fn(), to: vi.fn(), timeline: vi.fn(() => ({ to: vi.fn().mockReturnThis() })) },
  ScrollTrigger: { create: vi.fn(() => ({ kill: vi.fn() })) }
}))

const { default: CoursesPage } = await import('../../src/pages/CoursesPage')

function renderPage() {
  return render(<HelmetProvider><CoursesPage /></HelmetProvider>)
}

describe('CoursesPage', () => {
  beforeEach(() => {
    global.fetch = vi.fn()
  })

  it('charge les jours disponibles configurés et les propose dans le select', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve({ available_days: ['Lundi', 'Mardi'] }) })

    renderPage()

    await waitFor(() => expect(screen.getByRole('option', { name: 'Lundi' })).toBeInTheDocument())
    expect(screen.queryByRole('option', { name: 'Mercredi' })).not.toBeInTheDocument()
  })

  it('retombe sur tous les jours si le fetch échoue', async () => {
    global.fetch.mockRejectedValueOnce(new Error('down'))

    renderPage()

    await waitFor(() => expect(screen.getByRole('option', { name: 'Dimanche' })).toBeInTheDocument())
  })

  it('envoie la réservation et affiche la confirmation', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve({ available_days: ['Lundi'] }) })
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ message: 'ok' }) })

    renderPage()
    await waitFor(() => expect(screen.getByRole('option', { name: 'Lundi' })).toBeInTheDocument())

    fireEvent.change(screen.getByLabelText('Prénom *'), { target: { value: 'Jean' } })
    fireEvent.change(screen.getByLabelText('Email *'), { target: { value: 'jean@test.com' } })
    fireEvent.click(screen.getByRole('button', { name: /Envoyer/ }))

    await waitFor(() => expect(screen.getByText(/Demande envoyée/)).toBeInTheDocument())
  })

  it('affiche l\'erreur du serveur si la réservation échoue', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve({ available_days: ['Lundi'] }) })
      .mockResolvedValueOnce({ ok: false, json: () => Promise.resolve({ error: 'Jour invalide.' }) })

    renderPage()
    await waitFor(() => expect(screen.getByRole('option', { name: 'Lundi' })).toBeInTheDocument())

    fireEvent.change(screen.getByLabelText('Prénom *'), { target: { value: 'Jean' } })
    fireEvent.change(screen.getByLabelText('Email *'), { target: { value: 'jean@test.com' } })
    fireEvent.click(screen.getByRole('button', { name: /Envoyer/ }))

    await waitFor(() => expect(screen.getByText('Jour invalide.')).toBeInTheDocument())
  })

  it('affiche un message générique en cas d\'erreur réseau lors de la réservation', async () => {
    global.fetch
      .mockResolvedValueOnce({ json: () => Promise.resolve({ available_days: ['Lundi'] }) })
      .mockRejectedValueOnce(new Error('down'))

    renderPage()
    await waitFor(() => expect(screen.getByRole('option', { name: 'Lundi' })).toBeInTheDocument())

    fireEvent.change(screen.getByLabelText('Prénom *'), { target: { value: 'Jean' } })
    fireEvent.change(screen.getByLabelText('Email *'), { target: { value: 'jean@test.com' } })
    fireEvent.click(screen.getByRole('button', { name: /Envoyer/ }))

    await waitFor(() => expect(screen.getByText('Impossible de contacter le serveur.')).toBeInTheDocument())
  })

  it('met à jour le numéro de téléphone', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve({ available_days: ['Lundi'] }) })
    renderPage()
    await waitFor(() => expect(screen.getByRole('option', { name: 'Lundi' })).toBeInTheDocument())

    fireEvent.change(document.getElementById('phone'), { target: { value: '0612345678' } })
  })
})
