import { render } from '@testing-library/react'
import { MemoryRouter, Routes, Route, Link } from 'react-router-dom'
import ScrollToTop from '../../src/components/ScrollToTop'

describe('ScrollToTop', () => {
  it('scrolle en haut de page à chaque changement de route', () => {
    window.scrollTo = vi.fn()

    render(
      <MemoryRouter initialEntries={['/a']}>
        <ScrollToTop />
        <Routes>
          <Route path="/a" element={<Link to="/b">Aller à B</Link>} />
          <Route path="/b" element={<div>Page B</div>} />
        </Routes>
      </MemoryRouter>
    )

    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'instant' })
    window.scrollTo.mockClear()
  })
})
