import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
    fetchAutocomplete,
    fetchCityList,
    fetchStreetList,
    fetchValidateAddress,
    fetchZipList,
    resolveJson
} from '../api'
import { highlightParts } from '../highlight'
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

describe('resolveJson error normalization', () => {
  const fail = (body, status, extra = {}) =>
    resolveJson(Promise.resolve({ ...mockFetchResponse(body, status), ...extra }))

  it('uses a string detail (401/403/422 country)', async () => {
    await expect(fail({ detail: 'Country xx not supported' }, 422)).rejects.toThrow(
      'Country xx not supported'
    )
  })

  it('joins FastAPI validation messages from an array detail', async () => {
    const err = await fail(
      { detail: [{ msg: 'field required' }, { msg: 'too short' }] },
      422
    ).catch((e) => e)
    expect(err.message).toBe('field required; too short')
    expect(err.status).toBe(422)
    expect(err.body.detail).toHaveLength(2)
  })

  it('uses message and description from a 503 ErrorResponse', async () => {
    await expect(
      fail(
        { code: 'search_unavailable', message: 'Search unavailable', description: 'try later' },
        503
      )
    ).rejects.toThrow('Search unavailable: try later')
  })

  it('uses the gateway message body', async () => {
    await expect(fail({ message: 'You are not subscribed to this API.' }, 403)).rejects.toThrow(
      'You are not subscribed to this API.'
    )
  })

  it('falls back to the HTTP status for a non-JSON error body (e.g. 429)', async () => {
    const err = await fail(null, 429, {
      statusText: 'Too Many Requests',
      json: () => Promise.reject(new SyntaxError('Unexpected token'))
    }).catch((e) => e)
    expect(err.message).toBe('HTTP 429 Too Many Requests')
    expect(err.status).toBe(429)
  })

  it('rejects a 200 response that is not JSON', async () => {
    await expect(
      fail(null, 200, { json: () => Promise.reject(new SyntaxError('bad')) })
    ).rejects.toThrow(/Expected a JSON response/)
  })
})

describe('request options', () => {
  it('accepts a baseUrl function receiving the country code', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse([]))
    await fetchZipList('k', 'ch', '80', undefined, {
      baseUrl: (cc) => `https://proxy.example/${cc}`
    })
    expect(mockFetch.mock.calls[0][0]).toBe('https://proxy.example/CH/getziplist?zip=80')
  })

  it('passes the abort signal to fetch', async () => {
    mockFetch.mockResolvedValue(mockFetchResponse([]))
    const controller = new AbortController()
    await fetchAutocomplete('k', 'DE', 'Elis', { signal: controller.signal })
    expect(mockFetch.mock.calls[0][1].signal).toBe(controller.signal)
  })
})

describe('highlightParts', () => {
  it('marks case-insensitive matches of every query token', () => {
    expect(highlightParts('Elisabethstraße 52', 'elis 52')).toEqual([
      { text: 'Elis', match: true },
      { text: 'abethstraße ', match: false },
      { text: '52', match: true }
    ])
  })

  it('does not treat the query as a character subsequence', () => {
    expect(highlightParts('Hauptstraße', 'hs').some((p) => p.match)).toBe(false)
  })

  it('escapes regex characters and handles empty input', () => {
    expect(highlightParts('St. (Paul)', '(paul)')).toEqual([
      { text: 'St. ', match: false },
      { text: '(Paul)', match: true }
    ])
    expect(highlightParts('', 'x')).toEqual([])
    expect(highlightParts('Abc', '  ')).toEqual([{ text: 'Abc', match: false }])
  })
})

