# @addressperfect/vue-address-autocomplete

[![npm](https://img.shields.io/npm/v/@addressperfect/vue-address-autocomplete.svg)](https://www.npmjs.com/package/@addressperfect/vue-address-autocomplete)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

A Vue 3 component package for address autocomplete and validation powered by the
[AddressPerfect APIs on RapidAPI](https://rapidapi.com/search/Commerce?term=addressperfect&sortBy=ByRelevance).

## Before you start: subscribe for free to an AddressPerfect API

To use this package you need a subscription to at least one of the
[AddressPerfect APIs on RapidAPI](https://rapidapi.com/search/Commerce?term=addressperfect&sortBy=ByRelevance).
Each country is a separate API with its own host; subscribe to every country you want to support. One RapidAPI key
works for all of your subscriptions.

| Country | `country-code` | RapidAPI API | Host |
|---|---|---|---|
| Austria | `AT` | [AddressPerfect Austrian Streets](https://rapidapi.com/AndyTheFactory/api/addressperfect-austrian-streets) | `addressperfect-austrian-streets.p.rapidapi.com` |
| Belgium | `BE` | [AddressPerfect Belgium Streets](https://rapidapi.com/AndyTheFactory/api/addressperfect-belgium-streets) | `addressperfect-belgium-streets.p.rapidapi.com` |
| Switzerland | `CH` | [AddressPerfect Swiss Streets](https://rapidapi.com/AndyTheFactory/api/addressperfect-swiss-streets) | `addressperfect-swiss-streets.p.rapidapi.com` |
| Czech Republic | `CZ` | [AddressPerfect Czech Streets](https://rapidapi.com/AndyTheFactory/api/addressperfect-czech-streets) | `addressperfect-czech-streets.p.rapidapi.com` |
| Germany | `DE` | [AddressPerfect German Streets](https://rapidapi.com/AndyTheFactory/api/addressperfect-german-streets) | `addressperfect-german-streets.p.rapidapi.com` |
| France | `FR` | [AddressPerfect France Streets](https://rapidapi.com/AndyTheFactory/api/addressperfect-france-streets) | `addressperfect-france-streets.p.rapidapi.com` |
| Netherlands | `NL` | [AddressPerfect Dutch Streets](https://rapidapi.com/AndyTheFactory/api/addressperfect-dutch-streets) | `addressperfect-dutch-streets.p.rapidapi.com` |
| Slovakia | `SK` | [AddressPerfect Slovak Streets](https://rapidapi.com/AndyTheFactory/api/addressperfect-slovak-streets) | `addressperfect-slovak-streets.p.rapidapi.com` |

Each of them offers city, zip code and street autocomplete and the validation and correction of existing addresses.
A ninth listing, [AddressPerfect International Zipcodes](https://rapidapi.com/AndyTheFactory/api/addressperfect-international-zipcodes),
covers postal codes and cities (no streets) for all countries; it has different endpoints and is not used by this
package.

### How to subscribe

1. Create a free account, or log in, at [rapidapi.com](https://rapidapi.com).
2. Open the API of your country (links above) and go to its **Pricing** tab.
3. Pick a plan (there is a free one) and click **Subscribe**. Every AddressPerfect API has a free plan, enough for testing and development;
   you can upgrade later.
4. Copy your key: it is the `X-RapidAPI-Key` value in the code snippets on the API's **Playground** page (also under
   **Apps → your app → Authorization** in the RapidAPI dashboard).
5. Repeat steps 2–3 for any other country you need; the key stays the same.

## Try it

The fastest way to see the components working is the [Docker quickstart](quickstart/README.md): it runs the example
app behind an nginx proxy that keeps your key on the server
(`cd quickstart && cp .env.example .env && docker compose up -d --build`).

The example app is meant as a starting point: you can use it directly as it is, or copy the parts you need into your
app and change them.

## Installation

```bash
npm install @addressperfect/vue-address-autocomplete
```

> **Peer dependency:** Vue 3 (`^3.0.0`) must be installed in your project.

## Security

**A key passed to these components is public.** Anything shipped to the browser can be read from the page source or
the network tab, and anyone holding your key can spend your RapidAPI quota. Use a client-side key only for local
development and demos.

In production, run a small proxy on your own server that holds the key, and point the components at it with
`baseUrl`. Requests then go to `<baseUrl>/autocomplete`, `<baseUrl>/validateaddress`, etc., with the same query
parameters and an `x-rapidapi-host` header naming the country API (e.g.
`addressperfect-german-streets.p.rapidapi.com`). No `x-rapidapi-key` header is sent when `apiKey` is empty. The proxy
should:

1. accept only the five paths (`/autocomplete`, `/validateaddress`, `/getcitylist`, `/getziplist`, `/getstreetlist`)
   and only the `x-rapidapi-host` values listed in `COUNTRY_API_HOSTS`;
2. forward the request to `https://<x-rapidapi-host><path>?<query>` adding `x-rapidapi-key` from server-side config;
3. apply your own rate limiting.

Alternatively pass `baseUrl` as a function `(countryCode) => string` to use one proxy route per country.

## Quick Start

### Register globally (plugin)

```js
import { createApp } from 'vue'
import App from './App.vue'
import AddressPerfect from '@addressperfect/vue-address-autocomplete'

createApp(App).use(AddressPerfect).mount('#app')

// or, with a default baseUrl for every component (see Security):
createApp(App).use(AddressPerfect, { baseUrl: '/api/addressperfect' }).mount('#app')
```

Plugin options:

| Option    | Type                                 | Description                                                 |
|-----------|--------------------------------------|-------------------------------------------------------------|
| `baseUrl` | `String \| (countryCode) => String`  | Default request base URL. A component's `baseUrl` prop wins. |
| `locale`  | `String`                             | Default UI language (see [Languages](#languages)). A component's `locale` prop wins. Default `'en'`. |

### Import individually

```js
import {
  AddressAutocomplete,
  AddressForm,
  CountrySelect
} from '@addressperfect/vue-address-autocomplete'
```

### Styles

When consuming the built package, import the default styles once:

```js
import '@addressperfect/vue-address-autocomplete/style.css'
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
| `apiKey`      | `String` | `''`                      | Your RapidAPI key. Leave empty when `baseUrl` points at a proxy that adds it |
| `countryCode` | `String` | **required**              | ISO 3166-1 alpha-2 country code (e.g. `"DE"`)        |
| `baseUrl`     | `String \| Function` | plugin option, else `https://<rapidapi-host>` | Request base URL (see Security) |
| `modelValue`  | `String` | `''`                      | Bound via `v-model`                                  |
| `placeholder` | `String` | translated (`'Start typing an address…'`) | Input placeholder (overrides the translation) |
| `locale`      | `String` | plugin option, else `'en'` | UI language (see [Languages](#languages))         |
| `disabled`    | `Boolean`| `false`                   |                                                      |
| `debounceMs`  | `Number` | `300`                     | Delay (ms) between last keystroke and API call       |
| `minChars`    | `Number` | `2`                       | Minimum characters before autocomplete triggers (the API rejects shorter queries) |

Other attributes (`id`, `name`, `aria-label`, …) are forwarded to the `<input>`.

#### Keyboard and accessibility

The input is an ARIA 1.2 combobox with a unique, per-instance listbox id. `ArrowDown` opens the list (fetching if
needed) and moves through options, `ArrowUp` moves back, `Enter` selects the highlighted option (and only then
prevents form submission), `Escape` closes the list. The number of results is announced through a polite live region.

#### Events

| Event                | Payload              | Description                          |
|----------------------|----------------------|--------------------------------------|
| `update:modelValue`  | `string`             | Current raw input value              |
| `select`             | `AddressResponse`    | User selected a suggestion           |
| `error`              | `Error`              | API or network error                 |

#### Slots

| Slot         | Scope                          | Description                     |
|--------------|--------------------------------|---------------------------------|
| `suggestion` | `{ suggestion, query }`        | Override how each option renders. The default bolds every case-insensitive match of a query word |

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
| `apiKey`            | `String`  | `''`                      | Your RapidAPI key (empty when using a proxy)   |
| `countryCode`       | `String`  | **required**              | ISO 3166-1 alpha-2 country code                |
| `baseUrl`           | `String \| Function` | plugin option | Request base URL (see Security)           |
| `hideSubmitButton`  | `Boolean` | `false`                   | Hide the submit button                         |
| `submitButtonLabel` | `String`  | translated (`'Validate & Submit'`) | Label for the submit button (overrides the translation) |
| `locale`            | `String`  | plugin option, else `'en'` | UI language (see [Languages](#languages)) |
| `skipValidation`    | `Boolean` | `false`                   | Emit raw form on submit without calling the API|
| `disabled`          | `Boolean` | `false`                   |                                                |
| `debounceMs`        | `Number`  | `300`                     | Forwarded to `AddressAutocomplete`             |
| `minChars`          | `Number`  | `2`                       | Forwarded to `AddressAutocomplete`             |
| `labels`            | `Object`  | translated (en: `{ street: 'Street', hnr: 'House Number', zip: 'ZIP / Postal Code', city: 'City' }`) | Partial object merged over the translated labels |
| `placeholders`      | `Object`  | translated (en: `{ street: 'Street name', hnr: '', zip: '', city: '' }`) | Partial object merged over the translated placeholders |

#### Events

| Event          | Payload                           | Description                            |
|----------------|-----------------------------------|----------------------------------------|
| `field-change` | `{ field, value, form }`          | Any field was changed by the user      |
| `select`       | `AddressResponse`                 | Autocomplete suggestion was picked     |
| `submit`       | `AddressResponse \| formObject`   | Validation result, or the raw `{ street, hnr, zip, city }` form when `skipValidation` is set or the API returns nothing |
| `error`        | `Error`                           |                                        |

#### Slots

| Slot      | Description                                             |
|-----------|---------------------------------------------------------|
| `default` | Rendered between the city field and the submit button   |

After validation the form shows the API's `FlagText` and `RatingOverall`, and copies corrected values back into the
fields. `Flag`: `0` not found, `1` found unchanged, `2` found with corrections, `3` street not found (ZIP and city
valid).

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
| `label`      | `String`  | translated (`'Country'`) | Label text (`''` hides it)   |
| `placeholder`| `String`  | translated (`'Select a country'`) | Disabled placeholder option (`''` hides it) |
| `locale`     | `String`  | plugin option, else `'en'` | UI language; also translates the country names |
| `disabled`   | `Boolean` | `false`              |                                  |
| `inputId`    | `String`  | `'ap_country'`       | HTML id on the `<select>`        |

#### Events

| Event               | Payload  | Description              |
|---------------------|----------|--------------------------|
| `update:modelValue` | `string` | New country code         |

---

## Languages

All text the components render (labels, placeholders, button, validation results, screen-reader
announcements, error fallbacks, country names) is available in English (`en`, default and fallback),
German (`de`), French (`fr`), Italian (`it`), Dutch (`nl`), Czech (`cs`) and Slovak (`sk`), covering the
official languages of all supported countries.

The UI language follows the **user's locale, not the address country**. Set it per component or once
for the whole app:

```vue
<AddressForm country-code="CH" locale="fr-CH" api-key="..." />
```

```js
app.use(AddressPerfect, { locale: navigator.language })
```

Resolution order: component `locale` prop, plugin `locale` option, `'en'`. Tags are matched on the language
subtag (`de-CH` -> `de`, `fr-BE` -> `fr`); unknown locales use English. Explicit props (`labels`,
`placeholders`, `submitButtonLabel`, `placeholder`, `label`) override the translations; `labels` and
`placeholders` may be partial.

Validation results: in English the API's own `FlagText` is shown; in other languages the text is chosen
from the result's `Flag` (0-3). Error messages sent by the API are shown as received; only the library's own
fallbacks (HTTP status, unexpected response, network, unsupported country) are translated.

Exports: `SUPPORTED_LOCALES`, `MESSAGES` (the dictionaries), `resolveLocale(tag)`, `translate(locale, key, params)`
and `getCountryName(code, locale)`; `getSupportedCountries(locale)` returns translated names.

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

Signatures: `fetchAutocomplete(apiKey, countryCode, query, options?)`,
`fetchZipList(apiKey, countryCode, zip, city?, options?)`, `fetchCityList(apiKey, countryCode, city, zip?, options?)`,
`fetchStreetList(apiKey, countryCode, street, zip?, city?, options?)`,
`fetchValidateAddress(apiKey, countryCode, { street, hnr, zip, city }, options?)`. `options` is
`{ baseUrl?, signal? }`.

Each function returns a native `Promise<Response>`. Wrap with the included `resolveJson` helper to parse the JSON and
reject on errors:

```js
import { fetchAutocomplete, resolveJson } from '@addressperfect/vue-address-autocomplete'

const results = await resolveJson(fetchAutocomplete(apiKey, 'DE', 'Elisab'))
```

`resolveJson` rejects with an `Error` carrying `status` and the parsed `body`. Its message comes from
`{"detail": "..."}`, the `msg` fields of a 422 `{"detail": [...]}`, `{code, message, description}` (503) or a gateway
`{message}`, and falls back to `HTTP <status>` for non-JSON bodies such as a plain-text 429.

---

## Adding a New Country

1. Obtain the RapidAPI host for the new country's AddressPerfect API.
2. Add an entry to `COUNTRY_API_HOSTS` in `src/countries.js`, and the country name under `countries` for every language in `src/i18n.js` (`COUNTRY_NAMES` is derived from the English entries).

That's it — all components automatically pick up the new country.

---

## Running the Example App

Fastest route: the [Docker quickstart](quickstart/README.md) runs the example behind an nginx proxy that keeps
your RapidAPI key on the server (`cd quickstart && cp .env.example .env && docker compose up -d --build`).

Without Docker:

The example imports the library straight from `../src` (a Vite alias), so no build is needed:

```bash
cd example
npm install
npm run dev
```

Open http://localhost:5173, paste your RapidAPI key, and start typing. To try the proxy setup instead, start it with
`VITE_AP_BASE_URL=http://localhost:8787 npm run dev` and leave the key empty.

## Development

```bash
npm install
npm test        # vitest
npm run lint    # eslint
npm run build   # dist/index.es.js, dist/index.cjs.js, dist/style.css
```

### Releasing

The package is published under the [`addressperfect`](https://www.npmjs.com/org/addressperfect) npm org.

1. Bump `version` in `package.json` (`npm version patch|minor|major` also tags the commit).
2. `npm test && npm run build`
3. `npm publish --otp=<6-digit code>`: publishing needs a code from an authenticator app registered
   as a two-factor method on the npm account (a passkey alone is not accepted by the CLI).
4. `git push --follow-tags`

---

## License

MIT, see [LICENSE](LICENSE).
