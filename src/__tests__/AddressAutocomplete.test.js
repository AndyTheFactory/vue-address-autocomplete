import { fireEvent, render, screen, waitFor } from '@testing-library/vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AddressAutocomplete from '../components/AddressAutocomplete.vue'
import {
    mockAutocompleteErrorResponse,
    mockAutocompleteSuccessResponse,
    mockFetchResponse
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
  countryCode: 'DE'
}

describe('AddressAutocomplete', () => {
  it('renders an input with the given placeholder', () => {
    render(AddressAutocomplete, {
      props: { ...defaultProps, placeholder: 'Type an address' }
    })
    expect(screen.getByPlaceholderText('Type an address')).toBeTruthy()
  })

  it('does not call the API until minChars threshold is reached', async () => {
    render(AddressAutocomplete, { props: defaultProps })
    const input = screen.getByRole('combobox')

    await fireEvent.update(input, 'El')
    vi.runAllTimers()

    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('calls the API after debounce when enough characters are typed', async () => {
    mockFetch.mockResolvedValue(
      mockFetchResponse(mockAutocompleteSuccessResponse)
    )

    render(AddressAutocomplete, { props: defaultProps })
    const input = screen.getByRole('combobox')

    await fireEvent.update(input, 'Elis')
    vi.runAllTimers()

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledOnce()
      const [url] = mockFetch.mock.calls[0]
      expect(url).toContain('query=Elis')
    })
  })

  it('renders suggestions in the dropdown after a successful API response', async () => {
    mockFetch.mockResolvedValue(
      mockFetchResponse(mockAutocompleteSuccessResponse)
    )

    render(AddressAutocomplete, { props: { ...defaultProps, debounceMs: 0 } })
    const input = screen.getByRole('combobox')

    await fireEvent.update(input, 'Elis')
    vi.runAllTimers()

    await waitFor(() => {
      // Both suggestions from mockAutocompleteSuccessResponse should appear
      expect(screen.getAllByRole('option').length).toBe(2)
    })
  })

  it('populates the input and emits "select" when a suggestion is clicked', async () => {
    mockFetch.mockResolvedValue(
      mockFetchResponse(mockAutocompleteSuccessResponse)
    )

    const { emitted } = render(AddressAutocomplete, {
      props: { ...defaultProps, debounceMs: 0 }
    })
    const input = screen.getByRole('combobox')

    await fireEvent.update(input, 'Elis')
    vi.runAllTimers()

    await waitFor(() => expect(screen.getAllByRole('option').length).toBe(2))

    const firstOption = screen.getAllByRole('option')[0]
    await fireEvent.mouseDown(firstOption)

    expect(emitted().select).toBeTruthy()
    expect(emitted().select[0][0]).toMatchObject({
      Street_Long: 'Elisabethstraße',
      Zipcode: '80796',
      City: 'München'
    })

    // Dropdown should close
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('closes the dropdown on Escape key', async () => {
    mockFetch.mockResolvedValue(
      mockFetchResponse(mockAutocompleteSuccessResponse)
    )

    render(AddressAutocomplete, { props: { ...defaultProps, debounceMs: 0 } })
    const input = screen.getByRole('combobox')

    await fireEvent.update(input, 'Elis')
    vi.runAllTimers()
    await waitFor(() => expect(screen.getAllByRole('option').length).toBe(2))

    await fireEvent.keyDown(input, { key: 'Escape' })
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('navigates suggestions with arrow keys and selects with Enter', async () => {
    mockFetch.mockResolvedValue(
      mockFetchResponse(mockAutocompleteSuccessResponse)
    )

    const { emitted } = render(AddressAutocomplete, {
      props: { ...defaultProps, debounceMs: 0 }
    })
    const input = screen.getByRole('combobox')

    await fireEvent.update(input, 'Elis')
    vi.runAllTimers()
    await waitFor(() => expect(screen.getAllByRole('option').length).toBe(2))

    // Navigate down twice then select second item
    await fireEvent.keyDown(input, { key: 'ArrowDown' })
    await fireEvent.keyDown(input, { key: 'ArrowDown' })
    await fireEvent.keyDown(input, { key: 'Enter' })

    expect(emitted().select).toBeTruthy()
    // Second suggestion: Berlin
    expect(emitted().select[0][0]).toMatchObject({ City: 'Berlin' })
  })

  it('shows an error message and emits "error" on API failure', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse(mockAutocompleteErrorResponse, 422))

    const { emitted } = render(AddressAutocomplete, {
      props: { ...defaultProps, debounceMs: 0 }
    })
    const input = screen.getByRole('combobox')

    await fireEvent.update(input, 'Elis')
    vi.runAllTimers()

    await waitFor(() => {
      expect(emitted().error).toBeTruthy()
    })
  })

  it('respects the disabled prop', () => {
    render(AddressAutocomplete, { props: { ...defaultProps, disabled: true } })
    expect(screen.getByRole('combobox')).toBeDisabled()
  })

  it('emits update:modelValue on each keystroke', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse([]))

    const { emitted } = render(AddressAutocomplete, { props: defaultProps })
    const input = screen.getByRole('combobox')

    await fireEvent.update(input, 'Burg')
    expect(emitted()['update:modelValue']).toBeTruthy()
    expect(emitted()['update:modelValue'][0][0]).toBe('Burg')
  })
})
