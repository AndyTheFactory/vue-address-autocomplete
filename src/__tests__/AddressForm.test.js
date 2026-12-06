import { fireEvent, render, screen, waitFor } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AddressForm from '../components/AddressForm.vue'
import {
    mockAutocompleteSuccessResponse,
    mockFetchResponse,
    mockValidateCorrectionResponse,
    mockValidateNotFoundResponse,
    mockValidateSuccessResponse
} from './mockApi'

const mockFetch = vi.fn()
global.fetch = mockFetch

beforeEach(() => {
  mockFetch.mockReset()
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

const defaultProps = {
  apiKey: 'test-key',
  countryCode: 'DE',
  debounceMs: 0
}

describe('AddressForm', () => {
  it('renders all four address fields', () => {
    render(AddressForm, { props: defaultProps })

    expect(screen.getByLabelText(/street/i)).toBeTruthy()
    expect(screen.getByLabelText(/house number/i)).toBeTruthy()
    expect(screen.getByLabelText(/zip/i)).toBeTruthy()
    expect(screen.getByLabelText(/city/i)).toBeTruthy()
  })

  it('renders the submit button with the given label', () => {
    render(AddressForm, {
      props: { ...defaultProps, submitButtonLabel: 'Check Address' }
    })
    expect(screen.getByRole('button', { name: 'Check Address' })).toBeTruthy()
  })

  it('hides the submit button when hideSubmitButton is true', () => {
    render(AddressForm, { props: { ...defaultProps, hideSubmitButton: true } })
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('populates all fields when an autocomplete suggestion is selected', async () => {
    // First fetch call: autocomplete suggestions
    mockFetch.mockResolvedValue(
      mockFetchResponse(mockAutocompleteSuccessResponse)
    )

    render(AddressForm, { props: defaultProps })

    // Type into the street autocomplete input
    const streetInput = screen.getByLabelText(/street/i)
    await fireEvent.update(streetInput, 'Elis')
    vi.runAllTimers()

    await waitFor(() =>
      expect(screen.getAllByRole('option').length).toBeGreaterThan(0)
    )

    // Click first suggestion
    await fireEvent.mouseDown(screen.getAllByRole('option')[0])

    // Fields should be filled from the first mock suggestion (München, 80796)
    expect(screen.getByLabelText(/zip/i).value).toBe('80796')
    expect(screen.getByLabelText(/city/i).value).toBe('München')
  })

  it('emits "field-change" when a field is manually updated', async () => {
    const { emitted } = render(AddressForm, { props: defaultProps })

    const zipInput = screen.getByLabelText(/zip/i)
    await fireEvent.update(zipInput, '10115')

    expect(emitted()['field-change']).toBeTruthy()
    expect(emitted()['field-change'][0][0]).toMatchObject({
      field: 'zip',
      value: '10115'
    })
  })

  it('calls /validateaddress on submit and emits the result', async () => {
    // First call: autocomplete (not triggered here, but mock is ready)
    // Only call: validateaddress
    mockFetch.mockResolvedValue(mockFetchResponse(mockValidateSuccessResponse))

    const { emitted } = render(AddressForm, { props: defaultProps })

    await fireEvent.click(screen.getByRole('button'))
    vi.runAllTimers()

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledOnce()
      const [url] = mockFetch.mock.calls[0]
      expect(url).toContain('/validateaddress')
      expect(emitted().submit).toBeTruthy()
      expect(emitted().submit[0][0]).toMatchObject({ Flag: 1 })
    })
  })

  it('shows a green banner for Flag 1 (address found)', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse(mockValidateSuccessResponse))

    render(AddressForm, { props: defaultProps })
    await fireEvent.click(screen.getByRole('button'))
    vi.runAllTimers()

    await waitFor(() => {
      const banner = document.querySelector(
        '.ap-address-form__validation--flag-1'
      )
      expect(banner).toBeTruthy()
      expect(banner.textContent).toContain('Address Found')
    })
  })

  it('shows a yellow banner and patches fields for Flag 2 (correction applied)', async () => {
    mockFetch.mockResolvedValue(
      mockFetchResponse(mockValidateCorrectionResponse)
    )

    render(AddressForm, { props: defaultProps })
    await fireEvent.click(screen.getByRole('button'))
    vi.runAllTimers()

    await waitFor(() => {
      const banner = document.querySelector(
        '.ap-address-form__validation--flag-2'
      )
      expect(banner).toBeTruthy()
      // City should have been patched
      expect(screen.getByLabelText(/city/i).value).toBe('München')
    })
  })

  it('shows a red banner for Flag 0 (not found)', async () => {
    mockFetch.mockResolvedValue(
      mockFetchResponse(mockValidateNotFoundResponse)
    )

    render(AddressForm, { props: defaultProps })
    await fireEvent.click(screen.getByRole('button'))
    vi.runAllTimers()

    await waitFor(() => {
      const banner = document.querySelector(
        '.ap-address-form__validation--flag-0'
      )
      expect(banner).toBeTruthy()
    })
  })

  it('skips validation and emits raw form when skipValidation is true', async () => {
    const { emitted } = render(AddressForm, {
      props: { ...defaultProps, skipValidation: true }
    })

    const zipInput = screen.getByLabelText(/zip/i)
    await fireEvent.update(zipInput, '80796')
    await fireEvent.click(screen.getByRole('button'))

    expect(mockFetch).not.toHaveBeenCalled()
    expect(emitted().submit).toBeTruthy()
    expect(emitted().submit[0][0]).toMatchObject({ zip: '80796' })
  })

  it('emits "error" and shows error text when the API call fails', async () => {
    mockFetch.mockResolvedValue(
      mockFetchResponse({ detail: [{ msg: 'server error' }] }, 500)
    )

    const { emitted } = render(AddressForm, { props: defaultProps })
    await fireEvent.click(screen.getByRole('button'))
    vi.runAllTimers()

    await waitFor(() => {
      expect(emitted().error).toBeTruthy()
      expect(document.querySelector('.ap-address-form__error')).toBeTruthy()
    })
  })

  it('accepts custom labels via the labels prop', () => {
    render(AddressForm, {
      props: {
        ...defaultProps,
        labels: { street: 'Strasse', hnr: 'Nr', zip: 'PLZ', city: 'Stadt' }
      }
    })

    expect(screen.getByLabelText('Strasse')).toBeTruthy()
    expect(screen.getByLabelText('PLZ')).toBeTruthy()
    expect(screen.getByLabelText('Stadt')).toBeTruthy()
  })
})
