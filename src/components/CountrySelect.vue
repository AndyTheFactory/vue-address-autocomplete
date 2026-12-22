<template>
  <div class="ap-country-select">
    <label v-if="labelText" class="ap-country-select__label" :for="inputId">
      {{ labelText }}
    </label>
    <select
      :id="inputId"
      class="ap-country-select__select"
      :value="modelValue"
      :disabled="disabled"
      @change="onChange"
    >
      <option v-if="placeholderText" value="" disabled>{{ placeholderText }}</option>
      <option
        v-for="country in countries"
        :key="country.code"
        :value="country.code"
      >
        {{ country.name }} ({{ country.code }})
      </option>
    </select>
  </div>
</template>

<script>
import { defineComponent, computed } from 'vue'
import { getSupportedCountries } from '../countries'
import { useLocale } from '../i18n'

/**
 * CountrySelect — a <select> element restricted to the countries supported by
 * the AddressPerfect APIs.
 *
 * Emits:
 *   - update:modelValue (string) — ISO 3166-1 alpha-2 country code
 */
export default defineComponent({
  name: 'CountrySelect',

  props: {
    /** v-model — currently selected country code */
    modelValue: {
      type: String,
      default: ''
    },
    /** Overrides the translated label ('' hides it) */
    label: {
      type: String,
      default: undefined
    },
    /** Overrides the translated placeholder ('' hides it) */
    placeholder: {
      type: String,
      default: undefined
    },
    /** UI language (en, de, fr, it, nl, cs, sk). Falls back to the plugin option, then 'en'. */
    locale: {
      type: String,
      default: undefined
    },
    disabled: {
      type: Boolean,
      default: false
    },
    /** HTML id forwarded to the <select> element */
    inputId: {
      type: String,
      default: 'ap_country'
    }
  },

  emits: ['update:modelValue'],

  setup(props, { emit }) {
    const { locale, t } = useLocale(props)
    const countries = computed(() => getSupportedCountries(locale.value))
    const labelText = computed(() => props.label ?? t('country.label'))
    const placeholderText = computed(() => props.placeholder ?? t('country.placeholder'))

    const onChange = (event) => {
      emit('update:modelValue', event.target.value)
    }

    return { countries, labelText, placeholderText, onChange }
  }
})
</script>

<style>
.ap-country-select {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
}

.ap-country-select__label {
  font-size: 13px;
  font-weight: 600;
  color: #333;
}

.ap-country-select__select {
  width: 100%;
  box-sizing: border-box;
  padding: 8px 12px;
  font-size: 14px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background: #fff;
  outline: none;
  cursor: pointer;
  transition: border-color 0.2s;
}

.ap-country-select__select:focus {
  border-color: #0699d6;
}

.ap-country-select__select:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
