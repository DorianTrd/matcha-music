import { render, screen, fireEvent } from '@testing-library/react'
import PhoneInput from '../../src/components/PhoneInput'

describe('PhoneInput', () => {
  it('rend un champ de saisie de téléphone', () => {
    render(<PhoneInput id="phone" value="" onChange={() => {}} />)

    expect(document.getElementById('phone')).toBeInTheDocument()
  })

  it('appelle onChange avec la valeur saisie', () => {
    const onChange = vi.fn()
    render(<PhoneInput id="phone" value="" onChange={onChange} />)

    fireEvent.change(document.getElementById('phone'), { target: { value: '0612345678' } })

    expect(onChange).toHaveBeenCalled()
  })

  it('appelle onChange avec une chaîne vide si la valeur est effacée', () => {
    const onChange = vi.fn()
    render(<PhoneInput id="phone" value="0612345678" onChange={onChange} />)

    fireEvent.change(document.getElementById('phone'), { target: { value: '' } })

    expect(onChange).toHaveBeenCalledWith('')
  })
})
