import { getApiHost } from './countries'

/**
 * Builds fetch init options with the required RapidAPI headers.
 * @param {string} apiKey - RapidAPI key
 * @param {string} host   - RapidAPI host (e.g. "addressperfect-german-streets.p.rapidapi.com")
 * @returns {RequestInit}
 */
const buildInit = (apiKey, host) => ({
  method: 'GET',
  headers: {
    'x-rapidapi-key': apiKey,
    'x-rapidapi-host': host
  }
})

/**
 * Resolves the base URL and headers for a given country, or throws if unsupported.
 * @param {string} apiKey
 * @param {string} countryCode
 * @returns {{ baseUrl: string, init: RequestInit }}
 */
const resolveCountry = (apiKey, countryCode) => {
  const host = getApiHost(countryCode)
  if (!host) {
    throw new Error(
      `[@addressperfect/vue-address-autocomplete] Unsupported country code: "${countryCode}"`
    )
  }
  return {
    baseUrl: `https://${host}`,
    init: buildInit(apiKey, host)
  }
}

/**
 * Full-text address autocomplete.
 * Returns an array of AddressResponse objects ordered by relevance.
 *
 * @param {string} apiKey       - RapidAPI key
 * @param {string} countryCode  - ISO 3166-1 alpha-2 (e.g. "DE")
 * @param {string} query        - Free-text query (min 4 chars)
 * @returns {Promise<Response>}
 */
export const fetchAutocomplete = (apiKey, countryCode, query) => {
  const { baseUrl, init } = resolveCountry(apiKey, countryCode)
  const url = new URL(`${baseUrl}/autocomplete`)
  url.searchParams.set('query', query)
  return fetch(url.toString(), init)
}

/**
 * Returns a list of ZIP codes matching the given prefix, optionally filtered by city.
 *
 * @param {string} apiKey
 * @param {string} countryCode
 * @param {string} zip         - ZIP prefix (min 2 chars when no city, any length with city)
 * @param {string} [city]      - Optional full city name
 * @returns {Promise<Response>}
 */
export const fetchZipList = (apiKey, countryCode, zip, city) => {
  const { baseUrl, init } = resolveCountry(apiKey, countryCode)
  const url = new URL(`${baseUrl}/getziplist`)
  url.searchParams.set('zip', zip)
  if (city) url.searchParams.set('city', city)
  return fetch(url.toString(), init)
}

/**
 * Returns a list of city names matching the given prefix, optionally filtered by ZIP.
 *
 * @param {string} apiKey
 * @param {string} countryCode
 * @param {string} city        - City prefix (min 2 chars when no ZIP)
 * @param {string} [zip]       - Optional complete ZIP code
 * @returns {Promise<Response>}
 */
export const fetchCityList = (apiKey, countryCode, city, zip) => {
  const { baseUrl, init } = resolveCountry(apiKey, countryCode)
  const url = new URL(`${baseUrl}/getcitylist`)
  url.searchParams.set('city', city)
  if (zip) url.searchParams.set('zip', zip)
  return fetch(url.toString(), init)
}

/**
 * Returns a list of street names matching the given prefix, optionally filtered by ZIP / city.
 *
 * @param {string} apiKey
 * @param {string} countryCode
 * @param {string} street      - Street prefix (min 2 chars)
 * @param {string} [zip]
 * @param {string} [city]
 * @returns {Promise<Response>}
 */
export const fetchStreetList = (apiKey, countryCode, street, zip, city) => {
  const { baseUrl, init } = resolveCountry(apiKey, countryCode)
  const url = new URL(`${baseUrl}/getstreetlist`)
  url.searchParams.set('street', street)
  if (zip) url.searchParams.set('zip', zip)
  if (city) url.searchParams.set('city', city)
  return fetch(url.toString(), init)
}

/**
 * Validates and corrects a full address.
 * Returns an AddressResponse with Flag / HnrValid / Rating fields.
 *
 * @param {string} apiKey
 * @param {string} countryCode
 * @param {{ street?: string, hnr?: string, zip?: string, city?: string }} address
 * @returns {Promise<Response>}
 */
export const fetchValidateAddress = (apiKey, countryCode, address) => {
  const { baseUrl, init } = resolveCountry(apiKey, countryCode)
  const url = new URL(`${baseUrl}/validateaddress`)
  if (address.street) url.searchParams.set('street', address.street)
  if (address.hnr) url.searchParams.set('hnr', address.hnr)
  if (address.zip) url.searchParams.set('zip', address.zip)
  if (address.city) url.searchParams.set('city', address.city)
  return fetch(url.toString(), init)
}

/**
 * Convenience wrapper: fetches JSON and rejects on API-level errors.
 * @param {Promise<Response>} responsePromise
 * @returns {Promise<any>}
 */
export const resolveJson = (responsePromise) =>
  responsePromise.then((res) => {
    if (!res.ok) {
      return res.json().then((body) => {
        const msg =
          body?.detail?.[0]?.msg || `HTTP ${res.status} ${res.statusText}`
        return Promise.reject(new Error(msg))
      })
    }
    return res.json()
  })
