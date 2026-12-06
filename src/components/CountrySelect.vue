<template>
  <div class="ap-country-select">
    <label v-if="label" class="ap-country-select__label" :for="inputId">
      {{ label }}
    </label>
    <select
      :id="inputId"
      class="ap-country-select__select"
      :value="modelValue"
      :disabled="disabled"
      @change="onChange"
    >
      <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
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
    label: {
      type: String,
      default: 'Country'
    },
    placeholder: {
      type: String,
      default: 'Select a country'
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

  setup(_, { emit }) {
    const countries = computed(() => getSupportedCountries())

    const onChange = (event) => {
      emit('update:modelValue', event.target.value)
    }

    return { countries, onChange }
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
