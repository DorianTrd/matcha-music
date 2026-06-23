import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import Layout from '../../src/components/Layout'

vi.mock('../../src/utils/gsap', () => ({
  gsap: { set: vi.fn(), to: vi.fn(), timeline: vi.fn(() => ({ to: vi.fn().mockReturnThis() })) },
  ScrollTrigger: { create: vi.fn(() => ({ kill: vi.fn() })) }
}))

describe('Layout', () => {
  it('rend la page courante via Outlet, entourée de MenuButton et Footer', () => {
    render(
      <MemoryRouter initialEntries={['/page']}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/page" element={<div>Contenu de la page</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    )

    expect(screen.getByText('Contenu de la page')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument() // footer présent
    expect(screen.getAllByText('MATCHA').length).toBeGreaterThan(0)
  })
})
