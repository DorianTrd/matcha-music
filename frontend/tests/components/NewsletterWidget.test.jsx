import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import NewsletterWidget from '../../src/components/NewsletterWidget'

describe('NewsletterWidget', () => {
  beforeEach(() => {
    global.fetch = vi.fn()
  })

  it('inscrit avec succès et vide le formulaire', async () => {
    global.fetch.mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ message: 'ok' }) })
    render(<NewsletterWidget />)

    fireEvent.change(screen.getByPlaceholderText('Votre adresse email'), { target: { value: 'a@test.com' } })
    fireEvent.click(screen.getByRole('button', { name: "S'inscrire" }))

    await waitFor(() => expect(screen.getByText(/Inscription réussie/)).toBeInTheDocument())
    expect(screen.getByPlaceholderText('Votre adresse email')).toHaveValue('')
  })

  it('affiche le message d\'erreur du serveur en cas d\'échec', async () => {
    global.fetch.mockResolvedValueOnce({ ok: false, json: () => Promise.resolve({ error: 'Déjà inscrit.' }) })
    render(<NewsletterWidget />)

    fireEvent.change(screen.getByPlaceholderText('Votre adresse email'), { target: { value: 'a@test.com' } })
    fireEvent.click(screen.getByRole('button', { name: "S'inscrire" }))

    await waitFor(() => expect(screen.getByText('Déjà inscrit.')).toBeInTheDocument())
  })

  it('affiche un message générique en cas d\'erreur réseau', async () => {
    global.fetch.mockRejectedValueOnce(new Error('network down'))
    render(<NewsletterWidget />)

    fireEvent.change(screen.getByPlaceholderText('Votre adresse email'), { target: { value: 'a@test.com' } })
    fireEvent.click(screen.getByRole('button', { name: "S'inscrire" }))

    await waitFor(() => expect(screen.getByText('Impossible de contacter le serveur.')).toBeInTheDocument())
  })
})
