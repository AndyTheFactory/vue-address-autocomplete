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
export const COUNTRY_NAMES = {
  DE: 'Germany',
  SK: 'Slovakia',
  NL: 'Netherlands',
  FR: 'France',
  CZ: 'Czech Republic',
  CH: 'Switzerland',
  BE: 'Belgium',
  AT: 'Austria'
}

/**
 * Returns a list of all supported countries as { code, name } objects,
 * suitable for use in a <select> element.
 */
export const getSupportedCountries = () =>
  Object.keys(COUNTRY_API_HOSTS).map((code) => ({
    code,
    name: COUNTRY_NAMES[code] || code
  }))

/**
 * Returns the RapidAPI host for the given country code, or null if unsupported.
 * @param {string} countryCode - ISO 3166-1 alpha-2 country code (e.g. "DE")
 * @returns {string|null}
 */
export const getApiHost = (countryCode) =>
  COUNTRY_API_HOSTS[countryCode?.toUpperCase()] || null
