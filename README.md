# @addressperfect/vue-address-autocomplete

A Vue 3 component package for address autocomplete and validation powered by the [AddressPerfect RapidAPI suite](https://rapidapi.com/addressperfect).

## Supported Countries

| Country        | Code |
|----------------|------|
| Germany        | `DE` |
| Austria        | `AT` |
| Switzerland    | `CH` |
| Belgium        | `BE` |
| Netherlands    | `NL` |
| France         | `FR` |
| Czech Republic | `CZ` |
| Slovakia       | `SK` |

## Installation

```bash
npm install @addressperfect/vue-address-autocomplete
```

> **Peer dependency:** Vue 3 (`^3.0.0`) must be installed in your project.

## Quick Start

### Register globally (plugin)

```js
import { createApp } from 'vue'
import App from './App.vue'
import AddressPerfect from '@addressperfect/vue-address-autocomplete'

createApp(App).use(AddressPerfect).mount('#app')
```

### Import individually

```js
import {
  AddressAutocomplete,
  AddressForm,
  CountrySelect
} from '@addressperfect/vue-address-autocomplete'
```

---

## Components

### `<AddressAutocomplete>`

Free-text address autocomplete backed by the `/autocomplete` endpoint.

```vue
<AddressAutocomplete
  api-key="YOUR_RAPIDAPI_KEY"
  country-code="DE"
  v-model="addressText"
  placeholder="Start typing an address…"
  @select="onSelect"
  @error="onError"
/>
```

#### Props

| Prop          | Type     | Default                   | Description                                          |
|---------------|----------|---------------------------|------------------------------------------------------|
| `apiKey`      | `String` | **required**              | Your RapidAPI key                                    |
| `countryCode` | `String` | **required**              | ISO 3166-1 alpha-2 country code (e.g. `"DE"`)        |
| `modelValue`  | `String` | `''`                      | Bound via `v-model`                                  |
| `placeholder` | `String` | `'Start typing…'`         | Input placeholder                                    |
| `disabled`    | `Boolean`| `false`                   |                                                      |
| `debounceMs`  | `Number` | `300`                     | Delay (ms) between last keystroke and API call       |
| `minChars`    | `Number` | `4`                       | Minimum characters before autocomplete triggers      |

#### Events

| Event                | Payload              | Description                          |
|----------------------|----------------------|--------------------------------------|
| `update:modelValue`  | `string`             | Current raw input value              |
| `select`             | `AddressResponse`    | User selected a suggestion           |
| `error`              | `Error`              | API or network error                 |

#### Slots

| Slot         | Scope                          | Description                     |
|--------------|--------------------------------|---------------------------------|
| `suggestion` | `{ suggestion, query }`        | Override how each option renders|

---

### `<AddressForm>`

Structured address form (street, house number, ZIP, city) with inline autocomplete on the street field and optional server-side validation via `/validateaddress`.

```vue
<AddressForm
  api-key="YOUR_RAPIDAPI_KEY"
  country-code="DE"
  submit-button-label="Validate & Submit"
  @submit="onSubmit"
  @error="onError"
/>
```

#### Props

| Prop                | Type      | Default                   | Description                                    |
|---------------------|-----------|---------------------------|------------------------------------------------|
| `apiKey`            | `String`  | **required**              | Your RapidAPI key                              |
| `countryCode`       | `String`  | **required**              | ISO 3166-1 alpha-2 country code                |
| `hideSubmitButton`  | `Boolean` | `false`                   | Hide the submit button                         |
| `submitButtonLabel` | `String`  | `'Validate & Submit'`     | Label for the submit button                    |
| `skipValidation`    | `Boolean` | `false`                   | Emit raw form on submit without calling the API|
| `disabled`          | `Boolean` | `false`                   |                                                |
| `debounceMs`        | `Number`  | `300`                     | Forwarded to `AddressAutocomplete`             |
| `minChars`          | `Number`  | `4`                       | Forwarded to `AddressAutocomplete`             |
| `labels`            | `Object`  | `{ street, hnr, zip, city }` | Override field labels                     |
| `placeholders`      | `Object`  | `{ street, hnr, zip, city }` | Override field placeholders               |

#### Events

| Event          | Payload                           | Description                            |
|----------------|-----------------------------------|----------------------------------------|
| `field-change` | `{ field, value, form }`          | Any field was changed by the user      |
| `select`       | `AddressResponse`                 | Autocomplete suggestion was picked     |
| `submit`       | `AddressResponse \| formObject`   | Validation result or raw form          |
| `error`        | `Error`                           |                                        |

#### Slots

| Slot      | Description                                             |
|-----------|---------------------------------------------------------|
| `default` | Rendered between the city field and the submit button   |

---

### `<CountrySelect>`

A `<select>` element restricted to the countries supported by the AddressPerfect APIs.

```vue
<CountrySelect v-model="countryCode" label="Country" />
```

#### Props

| Prop         | Type      | Default              | Description                      |
|--------------|-----------|----------------------|----------------------------------|
| `modelValue` | `String`  | `''`                 | Currently selected country code  |
| `label`      | `String`  | `'Country'`          | Label text                       |
| `placeholder`| `String`  | `'Select a country'` | Disabled placeholder option      |
| `disabled`   | `Boolean` | `false`              |                                  |
| `inputId`    | `String`  | `'ap_country'`       | HTML id on the `<select>`        |

#### Events

| Event               | Payload  | Description              |
|---------------------|----------|--------------------------|
| `update:modelValue` | `string` | New country code         |

---

## API Utilities

All raw API functions are exported for advanced usage:

```js
import {
  fetchAutocomplete,   // GET /autocomplete
  fetchZipList,        // GET /getziplist
  fetchCityList,       // GET /getcitylist
  fetchStreetList,     // GET /getstreetlist
  fetchValidateAddress // GET /validateaddress
} from '@addressperfect/vue-address-autocomplete'
```

Each function returns a native `Promise<Response>`. Wrap with the included `resolveJson` helper to parse and handle API-level errors:

```js
import { fetchAutocomplete, resolveJson } from '@addressperfect/vue-address-autocomplete'

const results = await resolveJson(fetchAutocomplete(apiKey, 'DE', 'Elisab'))
```

---

## Adding a New Country

1. Obtain the RapidAPI host for the new country's AddressPerfect API.
2. Add an entry to `COUNTRY_API_HOSTS` and `COUNTRY_NAMES` in `src/countries.js`.

That's it — all components automatically pick up the new country.

---

## Running the Example App

```bash
cd example
npm install
npm run dev
```

Open http://localhost:5173, enter your RapidAPI key, and start typing.

---

## License

MIT
