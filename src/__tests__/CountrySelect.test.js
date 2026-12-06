import { fireEvent, render, screen } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import CountrySelect from '../components/CountrySelect.vue'
import { getSupportedCountries } from '../countries'

const defaultProps = {
  modelValue: ''
}

describe('CountrySelect', () => {
  it('renders a select element with a label', () => {
    render(CountrySelect, { props: { ...defaultProps, label: 'Country' } })
    expect(screen.getByLabelText('Country')).toBeTruthy()
  })

  it('renders an option for every supported country', () => {
    render(CountrySelect, { props: defaultProps })
    const supported = getSupportedCountries()
    supported.forEach(({ code }) => {
      // Each option text contains the code
      expect(
        screen.getAllByRole('option').some((opt) => opt.textContent.includes(code))
      ).toBe(true)
    })
  })

  it('shows a placeholder disabled option by default', () => {
    render(CountrySelect, {
      props: { ...defaultProps, placeholder: 'Pick a country' }
    })
    const placeholder = screen.getByRole('option', { name: /pick a country/i })
    expect(placeholder).toBeTruthy()
    expect(placeholder.disabled).toBe(true)
  })

  it('reflects the current modelValue as the selected option', () => {
    render(CountrySelect, { props: { ...defaultProps, modelValue: 'DE' } })
    const select = screen.getByRole('combobox')
    expect(select.value).toBe('DE')
  })

  it('emits update:modelValue with the new code on change', async () => {
    const { emitted } = render(CountrySelect, { props: defaultProps })
    const select = screen.getByRole('combobox')

    await fireEvent.change(select, { target: { value: 'FR' } })

    expect(emitted()['update:modelValue']).toBeTruthy()
    expect(emitted()['update:modelValue'][0][0]).toBe('FR')
  })

  it('respects the disabled prop', () => {
    render(CountrySelect, { props: { ...defaultProps, disabled: true } })
    expect(screen.getByRole('combobox')).toBeDisabled()
  })

  it('uses the inputId prop as the select element id', () => {
    render(CountrySelect, {
      props: { ...defaultProps, inputId: 'my-country', label: 'Country' }
    })
    expect(document.getElementById('my-country')).toBeTruthy()
  })
})
