<template>
  <div class="ap-address-form" data-testid="ap_address_form">
    <!-- Street with autocomplete -->
    <div class="ap-address-form__row">
      <label class="ap-address-form__label" :for="ids.street">
        {{ labelText.street }}
      </label>
      <div class="ap-address-form__autocomplete-wrapper">
        <AddressAutocomplete
          :id="ids.street"
          :api-key="apiKey"
          :country-code="countryCode"
          :base-url="baseUrl"
          :debounce-ms="debounceMs"
          :min-chars="minChars"
          :placeholder="placeholderText.street"
          :locale="activeLocale"
          :disabled="disabled"
          v-model="form.street"
          @select="onAutocompleteSelect"
          @error="onApiError"
        />
      </div>
    </div>

    <!-- House number -->
    <div class="ap-address-form__row">
      <label class="ap-address-form__label" :for="ids.hnr">
        {{ labelText.hnr }}
      </label>
      <input
        :id="ids.hnr"
        class="ap-address-form__input"
        type="text"
        :placeholder="placeholderText.hnr"
        :disabled="disabled"
        v-model="form.hnr"
        @input="onFieldInput('hnr', $event)"
      />
    </div>

    <!-- ZIP code -->
    <div class="ap-address-form__row">
      <label class="ap-address-form__label" :for="ids.zip">
        {{ labelText.zip }}
      </label>
      <input
        :id="ids.zip"
        class="ap-address-form__input"
        type="text"
        :placeholder="placeholderText.zip"
        :disabled="disabled"
        v-model="form.zip"
        @input="onFieldInput('zip', $event)"
      />
    </div>

    <!-- City -->
    <div class="ap-address-form__row">
      <label class="ap-address-form__label" :for="ids.city">
        {{ labelText.city }}
      </label>
      <input
        :id="ids.city"
        class="ap-address-form__input"
        type="text"
        :placeholder="placeholderText.city"
        :disabled="disabled"
        v-model="form.city"
        @input="onFieldInput('city', $event)"
      />
    </div>

    <!-- Optional slot for extra fields (e.g. country select) -->
    <slot />

    <!-- Validation result banner -->
    <div
      v-if="validationResult"
      class="ap-address-form__validation"
      :class="`ap-address-form__validation--flag-${validationResult.Flag}`"
      role="status"
    >
      <span class="ap-address-form__validation-text">
        {{ flagText }}
      </span>
      <span
        v-if="validationResult.RatingOverall !== undefined"
        class="ap-address-form__validation-rating"
        :title="t('form.ratingLabel')"
        :aria-label="`${t('form.ratingLabel')}: ${validationResult.RatingOverall}%`"
      >
        {{ validationResult.RatingOverall }}%
      </span>
    </div>

    <p v-if="apiError" class="ap-address-form__error" role="alert">
      {{ apiError }}
    </p>

    <button
      v-if="!hideSubmitButton"
      class="ap-address-form__submit"
      type="button"
      :disabled="disabled || isValidating"
      @click="onSubmit"
    >
      <span v-if="isValidating">{{ t('form.validating') }}</span>
      <span v-else>{{ submitLabel }}</span>
    </button>
  </div>
</template>

<script>
import { computed, defineComponent, reactive, ref } from 'vue'
import AddressAutocomplete from './AddressAutocomplete.vue'
import { fetchValidateAddress, resolveJson } from '../api'
import { useAddressPerfectConfig } from '../config'
import { MESSAGES, errorText, mergeOver, useLocale } from '../i18n'

let instanceCounter = 0

/**
 * AddressForm — structured address form with street autocomplete and optional
 * server-side address validation via the AddressPerfect /validateaddress endpoint.
 *
 * Emits:
 *   - field-change  ({ field: string, value: string, form: object })
 *   - select        (AddressResponse) — autocomplete suggestion was picked
 *   - submit        (AddressResponse | object) — validation result, or the raw form when
 *                   validation is skipped or returns nothing
 *   - error         (Error)
 */
export default defineComponent({
  name: 'AddressForm',

  components: { AddressAutocomplete },

  props: {
    /** RapidAPI key. Leave empty when `baseUrl` points at a proxy that adds it. */
    apiKey: {
      type: String,
      default: ''
    },
    /** ISO 3166-1 alpha-2 country code (e.g. "DE") */
    countryCode: {
      type: String,
      required: true
    },
    /** Send requests here instead of the RapidAPI host (e.g. your own proxy). */
    baseUrl: {
      type: [String, Function],
      default: undefined
    },
    /** When true the submit button is not rendered */
    hideSubmitButton: {
      type: Boolean,
      default: false
    },
    /** Label for the submit button */
    submitButtonLabel: {
      type: String,
      default: undefined
    },
    /** UI language (en, de, fr, it, nl, cs, sk). Falls back to the plugin option, then 'en'. */
    locale: {
      type: String,
      default: undefined
    },
    /** Skip server-side validation on submit and emit the raw form instead */
    skipValidation: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    /** Debounce delay (ms) forwarded to AddressAutocomplete */
    debounceMs: {
      type: Number,
      default: 300
    },
    /** Min chars forwarded to AddressAutocomplete */
    minChars: {
      type: Number,
      default: 2
    },
    /** Partial override of the translated field labels (street, hnr, zip, city) */
    labels: {
      type: Object,
      default: undefined
    },
    /** Partial override of the translated field placeholders (street, hnr, zip, city) */
    placeholders: {
      type: Object,
      default: undefined
    }
  },

  emits: ['field-change', 'select', 'submit', 'error'],

  setup(props, { emit }) {
    const config = useAddressPerfectConfig()
    const { locale, t, messages } = useLocale(props)
    const labelText = computed(() => mergeOver(messages.value.form.labels, props.labels))
    const placeholderText = computed(() => mergeOver(messages.value.form.placeholders, props.placeholders))
    const submitLabel = computed(() => props.submitButtonLabel ?? t('form.submit'))
    const uid = `ap-address-form-${++instanceCounter}`
    const ids = {
      street: `${uid}-street`,
      hnr: `${uid}-hnr`,
      zip: `${uid}-zip`,
      city: `${uid}-city`
    }
    const form = reactive({
      street: '',
      hnr: '',
      zip: '',
      city: ''
    })

    const validationResult = ref(null)
    const apiError = ref(null)
    const isValidating = ref(false)

    // English shows the API's own FlagText; other languages translate by Flag.
    const flagText = computed(() => {
      const r = validationResult.value
      if (!r) return ''
      const known = Object.prototype.hasOwnProperty.call(MESSAGES.en.form.flags, r.Flag)
      if (locale.value === 'en' && r.FlagText) return r.FlagText
      return known ? t(`form.flags.${r.Flag}`) : r.FlagText || ''
    })

    const onFieldInput = (field, event) => {
      // Reset validation result when the user manually edits a field
      validationResult.value = null
      emit('field-change', { field, value: event.target.value, form: { ...form } })
    }

    const onAutocompleteSelect = (suggestion) => {
      // Populate all form fields from the selected autocomplete suggestion
      if (suggestion.Street_Long || suggestion.Street) {
        form.street = suggestion.Street_Long || suggestion.Street
      }
      if (suggestion.Hnr) form.hnr = suggestion.Hnr
      if (suggestion.Zipcode) form.zip = suggestion.Zipcode
      if (suggestion.City) form.city = suggestion.City

      validationResult.value = null
      emit('select', suggestion)
    }

    const onApiError = (err) => {
      apiError.value = errorText(locale.value, err)
      emit('error', err)
    }

    const onSubmit = async () => {
      apiError.value = null

      if (props.skipValidation) {
        emit('submit', { ...form })
        return
      }

      isValidating.value = true
      try {
        const data = await resolveJson(
          fetchValidateAddress(props.apiKey, props.countryCode, {
            street: form.street,
            hnr: form.hnr,
            zip: form.zip,
            city: form.city
          }, { baseUrl: props.baseUrl ?? config.baseUrl })
        )

        // API can return an array (multiple candidates) or a single object
        const result = Array.isArray(data) ? data[0] : data
        validationResult.value = result || null

        // Patch form with corrected values when the API found a correction (Flag 2)
        if (result) {
          if (result.Street_Long || result.Street) {
            form.street = result.Street_Long || result.Street
          }
          if (result.Hnr) form.hnr = result.Hnr
          if (result.Zipcode) form.zip = result.Zipcode
          if (result.City) form.city = result.City
        }

        emit('submit', result || { ...form })
      } catch (err) {
        apiError.value = errorText(locale.value, err)
        emit('error', err)
      } finally {
        isValidating.value = false
      }
    }

    return {
      t,
      activeLocale: locale,
      labelText,
      placeholderText,
      submitLabel,
      flagText,
      ids,
      form,
      validationResult,
      apiError,
      isValidating,
      onFieldInput,
      onAutocompleteSelect,
      onApiError,
      onSubmit
    }
  }
})
</script>

<style>
.ap-address-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  box-sizing: border-box;
}

.ap-address-form__row {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ap-address-form__label {
  font-size: 13px;
  font-weight: 600;
  color: #333;
}

.ap-address-form__input {
  width: 100%;
  box-sizing: border-box;
  padding: 8px 12px;
  font-size: 14px;
  border: 1px solid #ccc;
  border-radius: 4px;
  outline: none;
  transition: border-color 0.2s;
}

.ap-address-form__input:focus {
  border-color: #0699d6;
}

.ap-address-form__autocomplete-wrapper {
  width: 100%;
}

.ap-address-form__validation {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  border-radius: 4px;
  font-size: 13px;
}

/* Flag 0 — not found */
.ap-address-form__validation--flag-0 {
  background: #fdecea;
  border: 1px solid #f5c6cb;
  color: #c0392b;
}

/* Flag 1 — found, no correction */
.ap-address-form__validation--flag-1 {
  background: #eafaf1;
  border: 1px solid #a9dfbf;
  color: #27ae60;
}

/* Flag 2 — found with correction */
.ap-address-form__validation--flag-2 {
  background: #fef9e7;
  border: 1px solid #f9e79f;
  color: #d68910;
}

/* Flag 3 — ZIP/city valid, street unconfirmed */
.ap-address-form__validation--flag-3 {
  background: #eaf4fb;
  border: 1px solid #aed6f1;
  color: #2980b9;
}

.ap-address-form__validation-rating {
  font-weight: 700;
  margin-left: 8px;
}

.ap-address-form__error {
  color: #c0392b;
  font-size: 12px;
  margin: 0;
}

.ap-address-form__submit {
  align-self: flex-start;
  padding: 10px 20px;
  background: #0699d6;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s;
}

.ap-address-form__submit:hover:not(:disabled) {
  background: #057ab3;
}

.ap-address-form__submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
