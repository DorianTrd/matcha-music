import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../src/utils/gsap', () => {
  const chainable = { to: () => chainable, set: () => chainable }
  return {
    gsap: {
      set: vi.fn(),
      timeline: vi.fn((config) => {
        if (config?.onComplete) config.onComplete()
        return chainable
      })
    },
    ScrollTrigger: { create: vi.fn(() => ({ kill: vi.fn() })) }
  }
})

const { default: MenuButton } = await import('../../src/components/MenuButton')

describe('MenuButton', () => {
  it('affiche MENU fermé par défaut', () => {
    render(<MenuButton />, { wrapper: MemoryRouter })

    expect(screen.getByLabelText('Ouvrir le menu')).toBeInTheDocument()
    expect(screen.getByText('MENU')).toBeInTheDocument()
  })

  it('ouvre le menu au clic et affiche CLOSE', () => {
    render(<MenuButton />, { wrapper: MemoryRouter })

    fireEvent.click(screen.getByLabelText('Ouvrir le menu'))

    expect(screen.getByLabelText('Fermer le menu')).toBeInTheDocument()
    expect(screen.getByText('CLOSE')).toBeInTheDocument()
  })

  it('ferme le menu au second clic', () => {
    render(<MenuButton />, { wrapper: MemoryRouter })

    fireEvent.click(screen.getByLabelText('Ouvrir le menu'))
    fireEvent.click(screen.getByLabelText('Fermer le menu'))

    expect(screen.getByLabelText('Ouvrir le menu')).toBeInTheDocument()
  })

  it('ferme le menu en cliquant sur un lien de navigation', () => {
    render(<MenuButton />, { wrapper: MemoryRouter })

    fireEvent.click(screen.getByLabelText('Ouvrir le menu'))
    fireEvent.click(screen.getByText('Concerts'))

    expect(screen.getByLabelText('Ouvrir le menu')).toBeInTheDocument()
  })

  it('affiche tous les liens de navigation et réseaux sociaux', () => {
    render(<MenuButton />, { wrapper: MemoryRouter })

    expect(screen.getByText('Accueil')).toBeInTheDocument()
    expect(screen.getByText('Blog')).toBeInTheDocument()
    expect(screen.getByLabelText('Instagram')).toBeInTheDocument()
    expect(screen.getByLabelText('YouTube')).toBeInTheDocument()
    expect(screen.getByLabelText('Spotify')).toBeInTheDocument()
  })
})
