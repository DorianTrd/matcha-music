import { render, screen } from '@testing-library/react'
import PageHero from '../../src/components/PageHero'

vi.mock('../../src/utils/gsap', () => {
  const tl = { to: vi.fn().mockReturnThis() }
  return {
    gsap: { set: vi.fn(), timeline: vi.fn(() => tl) },
    ScrollTrigger: { create: vi.fn(() => ({ kill: vi.fn() })) }
  }
})

describe('PageHero', () => {
  it('affiche le nom de la page fourni', () => {
    render(<PageHero pageName="concerts" />)

    expect(screen.getByText('Matcha')).toBeInTheDocument()
    expect(screen.getByText('concerts')).toBeInTheDocument()
  })
})
