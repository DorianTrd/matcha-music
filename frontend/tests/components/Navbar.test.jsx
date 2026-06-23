import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Navbar from '../../src/components/Navbar'

describe('Navbar', () => {
  it('affiche le logo et les liens de navigation', () => {
    render(<Navbar />, { wrapper: MemoryRouter })

    expect(screen.getByText('MATCHA')).toBeInTheDocument()
    expect(screen.getByText('Concerts')).toBeInTheDocument()
    expect(screen.getByText('Cours')).toBeInTheDocument()
  })

  it('ouvre et ferme le menu burger au clic', () => {
    render(<Navbar />, { wrapper: MemoryRouter })
    const burger = screen.getByLabelText('Menu')

    fireEvent.click(burger)
    expect(burger.className).toContain('open')

    fireEvent.click(burger)
    expect(burger.className).not.toContain('open')
  })

  it('ferme le menu si on clique en dehors de la navbar', () => {
    render(<Navbar />, { wrapper: MemoryRouter })
    const burger = screen.getByLabelText('Menu')

    fireEvent.click(burger)
    expect(burger.className).toContain('open')

    fireEvent.mouseDown(document.body)
    expect(burger.className).not.toContain('open')
  })

  it('ferme le menu en cliquant sur le logo', () => {
    render(<Navbar />, { wrapper: MemoryRouter })
    const burger = screen.getByLabelText('Menu')

    fireEvent.click(burger)
    fireEvent.click(screen.getByText('MATCHA'))

    expect(burger.className).not.toContain('open')
  })

  it('ferme le menu en cliquant sur un lien de navigation', () => {
    render(<Navbar />, { wrapper: MemoryRouter })
    const burger = screen.getByLabelText('Menu')

    fireEvent.click(burger)
    fireEvent.click(screen.getByText('Concerts'))

    expect(burger.className).not.toContain('open')
  })

  it.each(['Accueil', 'Cours', 'Blog', 'Contact'])('ferme le menu en cliquant sur le lien %s', (label) => {
    render(<Navbar />, { wrapper: MemoryRouter })
    const burger = screen.getByLabelText('Menu')

    fireEvent.click(burger)
    fireEvent.click(screen.getByText(label))

    expect(burger.className).not.toContain('open')
  })
})
