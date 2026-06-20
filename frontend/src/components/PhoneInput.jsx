import RPNInput from 'react-phone-number-input'
import 'react-phone-number-input/style.css'
import './PhoneInput.css'

const PhoneInput = ({ id, value, onChange }) => (
  <RPNInput
    id={id}
    className="phone-input"
    international
    defaultCountry="FR"
    value={value}
    onChange={(val) => onChange(val || '')}
    placeholder="06 12 34 56 78"
  />
)

export default PhoneInput
