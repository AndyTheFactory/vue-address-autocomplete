// Components
export { default as AddressAutocomplete } from './components/AddressAutocomplete.vue'
export { default as AddressForm } from './components/AddressForm.vue'
export { default as CountrySelect } from './components/CountrySelect.vue'

// API helpers (for advanced / manual usage)
export {
    fetchAutocomplete, fetchCityList,
    fetchStreetList,
    fetchValidateAddress, fetchZipList, resolveJson, errorMessageFromBody
} from './api'

export { highlightParts } from './highlight'

// Country utilities
export {
    COUNTRY_API_HOSTS,
    COUNTRY_NAMES, getApiHost, getSupportedCountries
} from './countries'

// Localization
export {
  DEFAULT_LOCALE, MESSAGES, SUPPORTED_LOCALES, getCountryName, resolveLocale, translate
} from './i18n'

/**
 * Vue plugin — registers all components globally.
 *
 * Usage:
 *   import AddressPerfect from '@addressperfect/vue-address-autocomplete'
 *   app.use(AddressPerfect)
 *   app.use(AddressPerfect, { baseUrl: '/api/addressperfect' })
 */
import AddressAutocomplete from './components/AddressAutocomplete.vue'
import AddressForm from './components/AddressForm.vue'
import CountrySelect from './components/CountrySelect.vue'
import { AP_CONFIG_KEY } from './config'

export default {
  /**
   * @param {import('vue').App} app
   * @param {{ baseUrl?: string | ((countryCode: string) => string), locale?: string }} [options]
   *   `baseUrl` — default request base URL for all components (e.g. your proxy).
   *   `locale` — default UI language (en, de, fr, it, nl, cs, sk; BCP 47 tags such as
   *   'de-CH' match on the language subtag). A component's `locale` prop wins.
   */
  install(app, options = {}) {
    app.provide(AP_CONFIG_KEY, { ...options })
    app.component('AddressAutocomplete', AddressAutocomplete)
    app.component('AddressForm', AddressForm)
    app.component('CountrySelect', CountrySelect)
  }
}
