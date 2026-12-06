// Components
export { default as AddressAutocomplete } from './components/AddressAutocomplete.vue'
export { default as AddressForm } from './components/AddressForm.vue'
export { default as CountrySelect } from './components/CountrySelect.vue'

// API helpers (for advanced / manual usage)
export {
    fetchAutocomplete, fetchCityList,
    fetchStreetList,
    fetchValidateAddress, fetchZipList, resolveJson
} from './api'

// Country utilities
export {
    COUNTRY_API_HOSTS,
    COUNTRY_NAMES, getApiHost, getSupportedCountries
} from './countries'

/**
 * Vue plugin — registers all components globally.
 *
 * Usage:
 *   import AddressPerfect from '@addressperfect/vue-address-autocomplete'
 *   app.use(AddressPerfect)
 */
import AddressAutocomplete from './components/AddressAutocomplete.vue'
import AddressForm from './components/AddressForm.vue'
import CountrySelect from './components/CountrySelect.vue'

export default {
  install(app) {
    app.component('AddressAutocomplete', AddressAutocomplete)
    app.component('AddressForm', AddressForm)
    app.component('CountrySelect', CountrySelect)
  }
}
