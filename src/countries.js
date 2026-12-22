import { MESSAGES, getCountryName } from './i18n'

/**
 * Map of supported country codes to their AddressPerfect RapidAPI host names.
 * Add new countries here to extend support.
 */
export const COUNTRY_API_HOSTS = {
  DE: 'addressperfect-german-streets.p.rapidapi.com',
  SK: 'addressperfect-slovak-streets.p.rapidapi.com',
  NL: 'addressperfect-dutch-streets.p.rapidapi.com',
  FR: 'addressperfect-france-streets.p.rapidapi.com',
  CZ: 'addressperfect-czech-streets.p.rapidapi.com',
  CH: 'addressperfect-swiss-streets.p.rapidapi.com',
  BE: 'addressperfect-belgium-streets.p.rapidapi.com',
  AT: 'addressperfect-austrian-streets.p.rapidapi.com'
}

/**
 * Human-readable country names for each supported country code.
 */
export const COUNTRY_NAMES = MESSAGES.en.countries

/**
 * Returns a list of all supported countries as { code, name } objects,
 * suitable for use in a <select> element. Names are translated for `locale`
 * (language subtag match, default English).
 * @param {string} [locale]
 */
export const getSupportedCountries = (locale) =>
  Object.keys(COUNTRY_API_HOSTS).map((code) => ({
    code,
    name: getCountryName(code, locale)
  }))

/**
 * Returns the RapidAPI host for the given country code, or null if unsupported.
 * @param {string} countryCode - ISO 3166-1 alpha-2 country code (e.g. "DE")
 * @returns {string|null}
 */
export const getApiHost = (countryCode) =>
  COUNTRY_API_HOSTS[countryCode?.toUpperCase()] || null
