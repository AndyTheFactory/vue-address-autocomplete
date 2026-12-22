import { getApiHost } from './countries'

const LIB = '[@addressperfect/vue-address-autocomplete]'

/**
 * Per-request options accepted by every fetch helper.
 *
 * @typedef {Object} RequestOptions
 * @property {string|((countryCode: string) => string)} [baseUrl]
 *   Send requests to this URL instead of `https://<rapidapi-host>`, e.g. your own
 *   proxy that adds the RapidAPI key server-side. A function receives the country
 *   code and returns the base URL. The `x-rapidapi-host` header is still sent so
 *   the proxy can tell which country API to forward to.
 * @property {AbortSignal} [signal] - Aborts the underlying fetch.
 */

/**
 * Resolves the request base URL and fetch init for a country, or throws if unsupported.
 * @param {string} apiKey
 * @param {string} countryCode
 * @param {RequestOptions} [options]
 * @returns {{ baseUrl: string, init: RequestInit }}
 */
const resolveCountry = (apiKey, countryCode, options = {}) => {
  const host = getApiHost(countryCode)
  if (!host) {
    const err = new Error(`${LIB} Unsupported country code: "${countryCode}"`)
    err.code = 'unsupported_country'
    err.country = countryCode
    throw err
  }
  const custom =
    typeof options.baseUrl === 'function'
      ? options.baseUrl(countryCode.toUpperCase())
      : options.baseUrl
  const headers = { 'x-rapidapi-host': host }
  if (apiKey) headers['x-rapidapi-key'] = apiKey
  const init = { method: 'GET', headers }
  if (options.signal) init.signal = options.signal
  return {
    baseUrl: custom ? String(custom).replace(/\/+$/, '') : `https://${host}`,
    init
  }
}

const request = (apiKey, countryCode, path, params, options) => {
  const { baseUrl, init } = resolveCountry(apiKey, countryCode, options)
  // URL() needs an absolute base; relative proxy paths ("/api/ap") resolve against the page.
  const origin = typeof window !== 'undefined' ? window.location.href : 'http://localhost'
  const url = new URL(`${baseUrl}${path}`, origin)
  for (const [key, value] of Object.entries(params)) {
    if (value) url.searchParams.set(key, value)
  }
  return fetch(url.toString(), init)
}

/**
 * Full-text address autocomplete. Resolves to an array of AddressResponse objects.
 *
 * @param {string} apiKey       - RapidAPI key (may be empty when a proxy adds it)
 * @param {string} countryCode  - ISO 3166-1 alpha-2 (e.g. "DE")
 * @param {string} query        - Free-text query (min 2 chars, shorter returns 422)
 * @param {RequestOptions} [options]
 * @returns {Promise<Response>}
 */
export const fetchAutocomplete = (apiKey, countryCode, query, options) =>
  request(apiKey, countryCode, '/autocomplete', { query }, options)

/**
 * ZIP codes matching a prefix, optionally filtered by city.
 *
 * @param {string} apiKey
 * @param {string} countryCode
 * @param {string} zip         - ZIP prefix (min 2 chars when no city, any length with city)
 * @param {string} [city]      - Optional full city name
 * @param {RequestOptions} [options]
 * @returns {Promise<Response>}
 */
export const fetchZipList = (apiKey, countryCode, zip, city, options) =>
  request(apiKey, countryCode, '/getziplist', { zip, city }, options)

/**
 * City names matching a prefix, optionally filtered by ZIP.
 *
 * @param {string} apiKey
 * @param {string} countryCode
 * @param {string} city        - City prefix (min 2 chars when no ZIP)
 * @param {string} [zip]       - Optional complete ZIP code
 * @param {RequestOptions} [options]
 * @returns {Promise<Response>}
 */
export const fetchCityList = (apiKey, countryCode, city, zip, options) =>
  request(apiKey, countryCode, '/getcitylist', { city, zip }, options)

/**
 * Street names matching a prefix, optionally filtered by ZIP / city.
 *
 * @param {string} apiKey
 * @param {string} countryCode
 * @param {string} street      - Street prefix (min 2 chars)
 * @param {string} [zip]
 * @param {string} [city]
 * @param {RequestOptions} [options]
 * @returns {Promise<Response>}
 */
export const fetchStreetList = (apiKey, countryCode, street, zip, city, options) =>
  request(apiKey, countryCode, '/getstreetlist', { street, zip, city }, options)

/**
 * Validates and corrects a full address. Resolves to an AddressResponse with
 * Flag (0 not found, 1 identical, 2 corrected, 3 street not found), HnrValid
 * and Rating* fields.
 *
 * @param {string} apiKey
 * @param {string} countryCode
 * @param {{ street?: string, hnr?: string, zip?: string, city?: string }} address
 * @param {RequestOptions} [options]
 * @returns {Promise<Response>}
 */
export const fetchValidateAddress = (apiKey, countryCode, address, options) =>
  request(
    apiKey,
    countryCode,
    '/validateaddress',
    { street: address.street, hnr: address.hnr, zip: address.zip, city: address.city },
    options
  )

/**
 * Extracts a human-readable message from an API error body.
 * Handles `{detail: "..."}`, `{detail: [{msg}]}` (422), `{code, message, description}` (503)
 * and `{message}` (RapidAPI gateway).
 * @param {any} body
 * @returns {string|null}
 */
export const errorMessageFromBody = (body) => {
  if (!body || typeof body !== 'object') return null
  const { detail } = body
  if (typeof detail === 'string' && detail) return detail
  if (Array.isArray(detail)) {
    const msgs = detail.map((d) => (typeof d === 'string' ? d : d?.msg)).filter(Boolean)
    if (msgs.length) return msgs.join('; ')
  }
  const parts = [body.message, body.description].filter((p) => typeof p === 'string' && p)
  return parts.length ? parts.join(': ') : null
}

/**
 * Parses a fetch response as JSON and rejects on HTTP or API errors.
 * Error objects carry `status` (HTTP status) and `body` (parsed JSON or null).
 * @param {Promise<Response>} responsePromise
 * @returns {Promise<any>}
 */
export const resolveJson = async (responsePromise) => {
  const res = await responsePromise
  let body = null
  let parsed = false
  try {
    body = await res.json()
    parsed = true
  } catch {
    // Non-JSON body (gateway HTML, plain-text 429, empty response)
  }

  if (!res.ok) {
    const fallback = `HTTP ${res.status}${res.statusText ? ` ${res.statusText}` : ''}`
    const err = new Error(errorMessageFromBody(body) || fallback)
    err.status = res.status
    err.body = body
    if (!errorMessageFromBody(body)) {
      err.code = 'http_error'
      err.statusText = res.statusText || ''
    }
    throw err
  }
  if (!parsed) {
    const err = new Error(`${LIB} Expected a JSON response (HTTP ${res.status})`)
    err.status = res.status
    err.code = 'invalid_json'
    throw err
  }
  return body
}
