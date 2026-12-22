import { inject } from 'vue'

/** Injection key for options passed to `app.use(AddressPerfect, options)`. */
export const AP_CONFIG_KEY = Symbol('addressperfect-config')

/**
 * Returns plugin-level options, or an empty object when the plugin is not installed.
 * @returns {{ baseUrl?: string | ((countryCode: string) => string), locale?: string }}
 */
export const useAddressPerfectConfig = () => inject(AP_CONFIG_KEY, {})
