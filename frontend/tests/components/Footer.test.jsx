import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Footer from '../../src/components/Footer'

describe('Footer', () => {
  it('affiche le logo, les liens de navigation et l\'année courante', () => {
    render(<Footer />, { wrapper: MemoryRouter })

    expect(screen.getByText('MATCHA')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Concerts' })).toHaveAttribute('href', '/concerts')
    expect(screen.getByText(new RegExp(String(new Date().getFullYear())))).toBeInTheDocument()
  })
})
