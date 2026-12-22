<template>
  <div class="demo-app">
    <h1>AddressPerfect Vue — Demo</h1>

    <!-- ── Configuration ─────────────────────────────────── -->
    <section class="demo-card">
      <h2>Configuration</h2>
      <label>
        RapidAPI Key<span v-if="usingProxy"> (not needed: proxy at <code>{{ proxyUrl }}</code>)</span>
        <input
          v-model="apiKey"
          type="password"
          placeholder="Paste your RapidAPI key here"
          class="demo-input"
        />
      </label>
      <label>
        Language
        <select v-model="locale" class="demo-input">
          <option v-for="l in locales" :key="l.code" :value="l.code">{{ l.name }}</option>
        </select>
      </label>
    </section>

    <!-- ── 1. AddressAutocomplete (standalone) ────────────── -->
    <section class="demo-card">
      <h2>1. AddressAutocomplete (standalone)</h2>
      <p class="demo-hint">
        Free-text search against the <code>/autocomplete</code> endpoint.
        Select a country, then start typing.
      </p>

      <CountrySelect v-model="autocompleteCountry" :locale="locale" />

      <AddressAutocomplete
        v-if="(apiKey || usingProxy) && autocompleteCountry"
        :api-key="apiKey"
        :country-code="autocompleteCountry"
        v-model="autocompleteValue"
        :locale="locale"
        placeholder="e.g. Elisabeth"
        style="margin-top: 12px"
        @select="onAutocompleteSelect"
        @error="onError"
      />
      <p v-else class="demo-hint demo-hint--warn">
        Enter your API key and select a country to enable autocomplete.
      </p>

      <pre v-if="autocompleteResult" class="demo-result">{{ JSON.stringify(autocompleteResult, null, 2) }}</pre>
    </section>

    <!-- ── 2. AddressForm (with validation) ───────────────── -->
    <section class="demo-card">
      <h2>2. AddressForm (with validation)</h2>
      <p class="demo-hint">
        Structured form. Autocomplete on the street field; validation via
        <code>/validateaddress</code> on submit.
      </p>

      <div class="demo-row">
        <CountrySelect v-model="formCountry" :locale="locale" />
      </div>

      <AddressForm
        v-if="(apiKey || usingProxy) && formCountry"
        :api-key="apiKey"
        :country-code="formCountry"
        :locale="locale"
        style="margin-top: 12px"
        @submit="onFormSubmit"
        @error="onError"
      />
      <p v-else class="demo-hint demo-hint--warn">
        Enter your API key and select a country to enable the form.
      </p>

      <pre v-if="formResult" class="demo-result">{{ JSON.stringify(formResult, null, 2) }}</pre>
    </section>

    <!-- ── Error banner ───────────────────────────────────── -->
    <div v-if="lastError" class="demo-error" role="alert">
      <strong>Error:</strong> {{ lastError }}
    </div>
  </div>
</template>

<script>
import { defineComponent, ref } from 'vue'
import {
  AddressAutocomplete,
  AddressForm,
  CountrySelect,
  SUPPORTED_LOCALES,
  resolveLocale
} from '@addressperfect/vue-address-autocomplete'

export default defineComponent({
  name: 'App',

  components: { AddressAutocomplete, AddressForm, CountrySelect },

  setup() {
    const apiKey = ref('')
    const locales = SUPPORTED_LOCALES.map((code) => ({
      code,
      name: new Intl.DisplayNames([code], { type: 'language' }).of(code)
    }))
    // Default to the browser language; unsupported languages fall back to English
    const locale = ref(resolveLocale(navigator.language))
    const proxyUrl = import.meta.env.VITE_AP_BASE_URL || ''
    const usingProxy = Boolean(proxyUrl)
    const autocompleteCountry = ref('DE')
    const formCountry = ref('DE')
    const autocompleteValue = ref('')
    const autocompleteResult = ref(null)
    const formResult = ref(null)
    const lastError = ref(null)

    const onAutocompleteSelect = (suggestion) => {
      autocompleteResult.value = suggestion
      lastError.value = null
    }

    const onFormSubmit = (result) => {
      formResult.value = result
      lastError.value = null
    }

    const onError = (err) => {
      lastError.value = err.message
    }

    return {
      apiKey,
      locale,
      locales,
      proxyUrl,
      usingProxy,
      autocompleteCountry,
      formCountry,
      autocompleteValue,
      autocompleteResult,
      formResult,
      lastError,
      onAutocompleteSelect,
      onFormSubmit,
      onError
    }
  }
})
</script>

<style>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #f5f7fa;
  color: #222;
  padding: 24px;
}

.demo-app {
  max-width: 640px;
  margin: 0 auto;
}

h1 {
  font-size: 24px;
  margin-bottom: 24px;
  color: #0699d6;
}

.demo-card {
  background: #fff;
  border: 1px solid #e0e4ea;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.demo-card h2 {
  font-size: 16px;
  color: #333;
}

.demo-input {
  display: block;
  width: 100%;
  padding: 8px 12px;
  font-size: 14px;
  border: 1px solid #ccc;
  border-radius: 4px;
  margin-top: 4px;
  outline: none;
}

.demo-input:focus {
  border-color: #0699d6;
}

.demo-hint {
  font-size: 13px;
  color: #666;
}

.demo-hint--warn {
  color: #d68910;
}

.demo-row {
  width: 100%;
}

.demo-result {
  background: #f8f9fb;
  border: 1px solid #e0e4ea;
  border-radius: 4px;
  padding: 12px;
  font-size: 12px;
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-all;
}

.demo-error {
  background: #fdecea;
  border: 1px solid #f5c6cb;
  border-radius: 4px;
  padding: 12px 16px;
  color: #c0392b;
  font-size: 13px;
}
</style>
