import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
    fetchAutocomplete,
    fetchCityList,
    fetchStreetList,
    fetchValidateAddress,
    fetchZipList,
    resolveJson
} from '../api'
import {
    mock422Response,
    mockAutocompleteSuccessResponse,
    mockCityListResponse,
    mockFetchResponse,
    mockStreetListResponse,
    mockValidateSuccessResponse,
    mockZipListResponse
} from './mockApi'

const mockFetch = vi.fn()
global.fetch = mockFetch

beforeEach(() => {
  mockFetch.mockReset()
})

// ─── fetchAutocomplete ───────────────────────────────────────────────────────

describe('fetchAutocomplete', () => {
  it('calls the correct URL with query param', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse(mockAutocompleteSuccessResponse))

    await fetchAutocomplete('key123', 'DE', 'Elisabeth')

    expect(mockFetch).toHaveBeenCalledOnce()
    const [url] = mockFetch.mock.calls[0]
    expect(url).toContain('addressperfect-german-streets.p.rapidapi.com')
    expect(url).toContain('/autocomplete')
    expect(url).toContain('query=Elisabeth')
  })

  it('sends the correct RapidAPI headers', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse(mockAutocompleteSuccessResponse))

    await fetchAutocomplete('my-key', 'AT', 'Wien')

    const [, init] = mockFetch.mock.calls[0]
    expect(init.headers['x-rapidapi-key']).toBe('my-key')
    expect(init.headers['x-rapidapi-host']).toBe(
      'addressperfect-austrian-streets.p.rapidapi.com'
    )
  })

  it('throws for an unsupported country code', () => {
    expect(() => fetchAutocomplete('key', 'XX', 'test')).toThrow(
      /unsupported country code/i
    )
  })
})

// ─── fetchZipList ────────────────────────────────────────────────────────────

describe('fetchZipList', () => {
  it('calls /getziplist with zip param', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse(mockZipListResponse))

    await fetchZipList('key', 'DE', '807')

    const [url] = mockFetch.mock.calls[0]
    expect(url).toContain('/getziplist')
    expect(url).toContain('zip=807')
  })

  it('appends optional city param when provided', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse(mockZipListResponse))

    await fetchZipList('key', 'DE', '807', 'München')

    const [url] = mockFetch.mock.calls[0]
    expect(url).toContain('city=M%C3%BCnchen')
  })
})

// ─── fetchCityList ───────────────────────────────────────────────────────────

describe('fetchCityList', () => {
  it('calls /getcitylist with city param', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse(mockCityListResponse))

    await fetchCityList('key', 'DE', 'Mü')

    const [url] = mockFetch.mock.calls[0]
    expect(url).toContain('/getcitylist')
    expect(url).toContain('city=M%C3%BC')
  })

  it('appends optional zip param when provided', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse(mockCityListResponse))

    await fetchCityList('key', 'DE', 'München', '80797')

    const [url] = mockFetch.mock.calls[0]
    expect(url).toContain('zip=80797')
  })
})

// ─── fetchStreetList ─────────────────────────────────────────────────────────

describe('fetchStreetList', () => {
  it('calls /getstreetlist with street param', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse(mockStreetListResponse))

    await fetchStreetList('key', 'FR', 'Rue')

    const [url] = mockFetch.mock.calls[0]
    expect(url).toContain('addressperfect-france-streets.p.rapidapi.com')
    expect(url).toContain('/getstreetlist')
    expect(url).toContain('street=Rue')
  })

  it('appends zip and city when provided', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse(mockStreetListResponse))

    await fetchStreetList('key', 'DE', 'Elisab', '80796', 'München')

    const [url] = mockFetch.mock.calls[0]
    expect(url).toContain('zip=80796')
    expect(url).toContain('city=M%C3%BCnchen')
  })
})

// ─── fetchValidateAddress ────────────────────────────────────────────────────

describe('fetchValidateAddress', () => {
  it('calls /validateaddress with address fields', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse(mockValidateSuccessResponse))

    await fetchValidateAddress('key', 'DE', {
      street: 'Elisabethstr',
      hnr: '52',
      zip: '80796',
      city: 'München'
    })

    const [url] = mockFetch.mock.calls[0]
    expect(url).toContain('/validateaddress')
    expect(url).toContain('street=Elisabethstr')
    expect(url).toContain('hnr=52')
    expect(url).toContain('zip=80796')
  })

  it('omits undefined address fields', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse(mockValidateSuccessResponse))

    await fetchValidateAddress('key', 'DE', { zip: '80796' })

    const [url] = mockFetch.mock.calls[0]
    expect(url).not.toContain('street=')
    expect(url).not.toContain('hnr=')
    expect(url).toContain('zip=80796')
  })
})

// ─── resolveJson ─────────────────────────────────────────────────────────────

describe('resolveJson', () => {
  it('returns parsed JSON for a successful response', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse(mockAutocompleteSuccessResponse))
    const result = await resolveJson(fetchAutocomplete('key', 'DE', 'test'))
    expect(result).toEqual(mockAutocompleteSuccessResponse)
  })

  it('rejects with an error message on a non-OK response', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse(mock422Response, 422))
    await expect(
      resolveJson(fetchAutocomplete('key', 'DE', 'test'))
    ).rejects.toThrow()
  })
})
