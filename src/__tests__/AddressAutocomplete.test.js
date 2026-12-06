import { fireEvent, render, screen, waitFor } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AddressPerfect from '../index'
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

    await fireEvent.update(input, 'E')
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

  it('triggers at the default minChars of 2', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse([]))
    render(AddressAutocomplete, { props: defaultProps })

    await fireEvent.update(screen.getByRole('combobox'), 'El')
    vi.runAllTimers()

    expect(mockFetch).toHaveBeenCalledOnce()
  })
})

// ─── helpers ─────────────────────────────────────────────────────────────────

const deferred = () => {
  let resolve
  const promise = new Promise((r) => (resolve = r))
  return { promise, resolve }
}

const flush = async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve()
}

const berlinOnly = [mockAutocompleteSuccessResponse[1]]

describe('AddressAutocomplete — stale responses', () => {
  it('drops a late response that belongs to an older query', async () => {
    const first = deferred()
    const second = deferred()
    mockFetch.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise)

    render(AddressAutocomplete, { props: { ...defaultProps, debounceMs: 0 } })
    const input = screen.getByRole('combobox')

    await fireEvent.update(input, 'Elis')
    vi.runAllTimers()
    await fireEvent.update(input, 'Elisa')
    vi.runAllTimers()
    expect(mockFetch).toHaveBeenCalledTimes(2)
    // The superseded request is aborted
    expect(mockFetch.mock.calls[0][1].signal.aborted).toBe(true)

    second.resolve(mockFetchResponse(berlinOnly))
    await waitFor(() => expect(screen.getAllByRole('option').length).toBe(1))

    first.resolve(mockFetchResponse(mockAutocompleteSuccessResponse))
    await flush()
    expect(screen.getAllByRole('option').length).toBe(1)
  })

  it('does not reopen the list when a response arrives after the input dropped below minChars', async () => {
    const pending = deferred()
    mockFetch.mockReturnValueOnce(pending.promise)

    render(AddressAutocomplete, { props: { ...defaultProps, debounceMs: 0 } })
    const input = screen.getByRole('combobox')

    await fireEvent.update(input, 'Elis')
    vi.runAllTimers()
    await fireEvent.update(input, 'E')

    pending.resolve(mockFetchResponse(mockAutocompleteSuccessResponse))
    await flush()
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('does not reopen the list when a response arrives after Escape', async () => {
    const pending = deferred()
    mockFetch.mockReturnValueOnce(pending.promise)

    render(AddressAutocomplete, { props: { ...defaultProps, debounceMs: 0 } })
    const input = screen.getByRole('combobox')

    await fireEvent.update(input, 'Elis')
    vi.runAllTimers()
    await fireEvent.keyDown(input, { key: 'Escape' })

    pending.resolve(mockFetchResponse(mockAutocompleteSuccessResponse))
    await flush()
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('ignores errors from superseded requests', async () => {
    const pending = deferred()
    mockFetch.mockReturnValueOnce(pending.promise)

    const { emitted } = render(AddressAutocomplete, {
      props: { ...defaultProps, debounceMs: 0 }
    })
    const input = screen.getByRole('combobox')

    await fireEvent.update(input, 'Elis')
    vi.runAllTimers()
    await fireEvent.update(input, 'E')

    pending.resolve(mockFetchResponse({ detail: 'boom' }, 500))
    await flush()
    expect(emitted().error).toBeUndefined()
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('AddressAutocomplete — keyboard and ARIA', () => {
  const openList = async (input) => {
    await fireEvent.update(input, 'Elis')
    vi.runAllTimers()
    await waitFor(() => expect(screen.getAllByRole('option').length).toBe(2))
  }

  it('ArrowDown on a closed list fetches and opens it', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse(mockAutocompleteSuccessResponse))
    render(AddressAutocomplete, { props: { ...defaultProps, debounceMs: 0 } })
    const input = screen.getByRole('combobox')

    await openList(input)
    await fireEvent.keyDown(input, { key: 'Escape' })
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(input).toHaveAttribute('aria-expanded', 'false')

    await fireEvent.keyDown(input, { key: 'ArrowDown' })
    await waitFor(() => expect(screen.getAllByRole('option').length).toBe(2))
    expect(input).toHaveAttribute('aria-expanded', 'true')
    expect(mockFetch).toHaveBeenCalledTimes(2)
  })

  it('tracks the active option via aria-activedescendant and aria-selected', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse(mockAutocompleteSuccessResponse))
    render(AddressAutocomplete, { props: { ...defaultProps, debounceMs: 0 } })
    const input = screen.getByRole('combobox')

    await openList(input)
    const listbox = screen.getByRole('listbox')
    expect(input).toHaveAttribute('aria-controls', listbox.id)
    expect(input).not.toHaveAttribute('aria-activedescendant')
    screen.getAllByRole('option').forEach((o) => expect(o).not.toHaveAttribute('aria-selected'))

    await fireEvent.keyDown(input, { key: 'ArrowDown' })
    const [first, second] = screen.getAllByRole('option')
    expect(input).toHaveAttribute('aria-activedescendant', first.id)
    expect(first).toHaveAttribute('aria-selected', 'true')
    expect(second).not.toHaveAttribute('aria-selected')
  })

  it('Enter only prevents default when an option is active', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse(mockAutocompleteSuccessResponse))
    const { emitted } = render(AddressAutocomplete, {
      props: { ...defaultProps, debounceMs: 0 }
    })
    const input = screen.getByRole('combobox')
    await openList(input)

    const plain = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true, bubbles: true })
    input.dispatchEvent(plain)
    expect(plain.defaultPrevented).toBe(false)
    expect(emitted().select).toBeUndefined()

    await fireEvent.keyDown(input, { key: 'ArrowDown' })
    const active = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true, bubbles: true })
    input.dispatchEvent(active)
    expect(active.defaultPrevented).toBe(true)
    expect(emitted().select[0][0]).toMatchObject({ City: 'München' })
  })

  it('announces the result count in a polite live region', async () => {
    mockFetch.mockResolvedValueOnce(mockFetchResponse(mockAutocompleteSuccessResponse))
    mockFetch.mockResolvedValueOnce(mockFetchResponse([]))
    render(AddressAutocomplete, { props: { ...defaultProps, debounceMs: 0 } })
    const input = screen.getByRole('combobox')
    const status = screen.getByRole('status')
    expect(status).toHaveAttribute('aria-live', 'polite')

    await openList(input)
    expect(status).toHaveTextContent('2 suggestions available')

    await fireEvent.update(input, 'Zzzz')
    vi.runAllTimers()
    await waitFor(() => expect(status).toHaveTextContent('No results'))
    expect(input).toHaveAttribute('aria-expanded', 'false')
  })

  it('gives each instance unique ids', () => {
    render({
      components: { AddressAutocomplete },
      template: `<div>
        <AddressAutocomplete api-key="k" country-code="DE" />
        <AddressAutocomplete api-key="k" country-code="DE" />
      </div>`
    })
    const [a, b] = screen.getAllByRole('combobox')
    expect(a.id).toBeTruthy()
    expect(a.id).not.toBe(b.id)
    expect(a.getAttribute('aria-controls')).not.toBe(b.getAttribute('aria-controls'))
  })

  it('keeps the list open when the input is refocused before the blur timer fires', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse(mockAutocompleteSuccessResponse))
    render(AddressAutocomplete, { props: { ...defaultProps, debounceMs: 0 } })
    const input = screen.getByRole('combobox')
    await openList(input)

    await fireEvent.blur(input)
    await fireEvent.focus(input)
    vi.advanceTimersByTime(500)
    await flush()
    expect(screen.getAllByRole('option').length).toBe(2)
  })

  it('bolds every case-insensitive query token in the suggestion', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse(mockAutocompleteSuccessResponse))
    render(AddressAutocomplete, { props: { ...defaultProps, debounceMs: 0 } })
    const input = screen.getByRole('combobox')

    await fireEvent.update(input, 'STRASSE elis')
    vi.runAllTimers()
    await waitFor(() => expect(screen.getAllByRole('option').length).toBe(2))
    const strong = screen.getAllByRole('option')[0].querySelectorAll('strong')
    expect([...strong].map((s) => s.textContent)).toEqual(['Elis'])
  })
})

describe('AddressAutocomplete — cleanup', () => {
  it('clears the debounce timer on unmount', async () => {
    const { unmount } = render(AddressAutocomplete, { props: defaultProps })
    await fireEvent.update(screen.getByRole('combobox'), 'Elis')
    unmount()
    vi.runAllTimers()
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('clears the blur timer and aborts in-flight requests on unmount', async () => {
    const pending = deferred()
    mockFetch.mockReturnValueOnce(pending.promise)
    const { unmount, emitted } = render(AddressAutocomplete, {
      props: { ...defaultProps, debounceMs: 0 }
    })
    const input = screen.getByRole('combobox')
    await fireEvent.update(input, 'Elis')
    vi.runAllTimers()
    await fireEvent.blur(input)
    expect(vi.getTimerCount()).toBe(1)

    unmount()
    expect(vi.getTimerCount()).toBe(0)
    expect(mockFetch.mock.calls[0][1].signal.aborted).toBe(true)

    pending.resolve(mockFetchResponse({ detail: 'late' }, 500))
    await flush()
    expect(emitted().error).toBeUndefined()
  })
})

describe('AddressAutocomplete — baseUrl', () => {
  it('uses the baseUrl prop and omits the key header when no apiKey is given', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse([]))
    render(AddressAutocomplete, {
      props: { countryCode: 'DE', baseUrl: 'https://proxy.example/ap/', debounceMs: 0 }
    })
    await fireEvent.update(screen.getByRole('combobox'), 'Elis')
    vi.runAllTimers()

    const [url, init] = mockFetch.mock.calls[0]
    expect(url).toBe('https://proxy.example/ap/autocomplete?query=Elis')
    expect(init.headers['x-rapidapi-key']).toBeUndefined()
    expect(init.headers['x-rapidapi-host']).toBe('addressperfect-german-streets.p.rapidapi.com')
  })

  it('falls back to the plugin-level baseUrl option', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse([]))
    render(AddressAutocomplete, {
      props: { countryCode: 'DE', debounceMs: 0 },
      global: { plugins: [[AddressPerfect, { baseUrl: 'https://plugin.example' }]] }
    })
    await fireEvent.update(screen.getByRole('combobox'), 'Elis')
    vi.runAllTimers()

    expect(mockFetch.mock.calls[0][0]).toBe('https://plugin.example/autocomplete?query=Elis')
  })
})
