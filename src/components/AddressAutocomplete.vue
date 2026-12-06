<template>
  <div class="ap-autocomplete" ref="containerRef">
    <input
      v-bind="$attrs"
      class="ap-autocomplete__input"
      type="text"
      role="combobox"
      :aria-expanded="isOpen"
      aria-autocomplete="list"
      aria-haspopup="listbox"
      :aria-activedescendant="activeDescendant"
      autocomplete="off"
      :value="inputValue"
      :placeholder="placeholder"
      :disabled="disabled"
      @input="onInput"
      @keydown="onKeydown"
      @focus="onFocus"
      @blur="onBlur"
    />

    <ul
      v-if="isOpen && suggestions.length"
      class="ap-autocomplete__dropdown"
      role="listbox"
    >
      <li
        v-for="(suggestion, index) in suggestions"
        :key="index"
        :id="`ap-option-${index}`"
        class="ap-autocomplete__option"
        :class="{ 'ap-autocomplete__option--active': index === activeIndex }"
        role="option"
        :aria-selected="index === activeIndex"
        @mousedown.prevent="selectSuggestion(suggestion)"
        @mouseover="activeIndex = index"
      >
        <slot name="suggestion" :suggestion="suggestion" :query="inputValue">
          <span class="ap-autocomplete__option-primary">
            <strong>{{ getMatchedPart(suggestion, inputValue) }}</strong>{{ getRemainingPart(suggestion, inputValue) }}
          </span>
          <span v-if="suggestion.Zipcode || suggestion.City" class="ap-autocomplete__option-secondary">
            {{ [suggestion.Zipcode, suggestion.City].filter(Boolean).join(' ') }}
          </span>
        </slot>
      </li>
    </ul>

    <p v-if="error" class="ap-autocomplete__error" role="alert">{{ error }}</p>
  </div>
</template>

<script>
import { defineComponent, ref, computed, watch } from 'vue'
import { fetchAutocomplete, resolveJson } from '../api'

/**
 * AddressAutocomplete — free-text address autocomplete backed by the AddressPerfect API.
 *
 * Emits:
 *   - update:modelValue  (string) — current raw input value
 *   - select             (AddressResponse) — user selected a suggestion
 *   - error              (Error)
 */
export default defineComponent({
  name: 'AddressAutocomplete',

  inheritAttrs: false,

  props: {
    /** RapidAPI key */
    apiKey: {
      type: String,
      required: true
    },
    /** ISO 3166-1 alpha-2 country code (e.g. "DE") */
    countryCode: {
      type: String,
      required: true
    },
    /** v-model binding — the raw text input value */
    modelValue: {
      type: String,
      default: ''
    },
    placeholder: {
      type: String,
      default: 'Start typing an address…'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    /**
     * Milliseconds to wait after the last keystroke before triggering the API call.
     * Defaults to 300 ms.
     */
    debounceMs: {
      type: Number,
      default: 300
    },
    /**
     * Minimum number of characters before the autocomplete is triggered.
     * The API requires at least 4 characters for /autocomplete.
     */
    minChars: {
      type: Number,
      default: 4
    }
  },

  emits: ['update:modelValue', 'select', 'error'],

  setup(props, { emit }) {
    const inputValue = ref(props.modelValue)
    const suggestions = ref([])
    const activeIndex = ref(-1)
    const isOpen = ref(false)
    const error = ref(null)
    const containerRef = ref(null)

    let debounceTimer = null

    const activeDescendant = computed(() =>
      activeIndex.value >= 0 ? `ap-option-${activeIndex.value}` : undefined
    )

    watch(
      () => props.modelValue,
      (val) => {
        inputValue.value = val
      }
    )

    const fetchSuggestions = async (query) => {
      error.value = null
      try {
        const data = await resolveJson(
          fetchAutocomplete(props.apiKey, props.countryCode, query)
        )
        // The API can return an error object instead of an array on bad input
        suggestions.value = Array.isArray(data) ? data : []
        isOpen.value = suggestions.value.length > 0
        activeIndex.value = -1
      } catch (err) {
        error.value = err.message
        suggestions.value = []
        isOpen.value = false
        emit('error', err)
      }
    }

    const onInput = (event) => {
      const val = event.target.value
      inputValue.value = val
      emit('update:modelValue', val)

      clearTimeout(debounceTimer)

      if (val.length < props.minChars) {
        suggestions.value = []
        isOpen.value = false
        return
      }

      debounceTimer = setTimeout(() => fetchSuggestions(val), props.debounceMs)
    }

    const selectSuggestion = (suggestion) => {
      // Format a display string from the selected suggestion
      const parts = [
        suggestion.Street_Long || suggestion.Street,
        suggestion.Hnr,
        suggestion.Zipcode,
        suggestion.City
      ].filter(Boolean)
      const display = parts.join(' ')

      inputValue.value = display
      emit('update:modelValue', display)
      emit('select', suggestion)
      closeSuggestions()
    }

    const closeSuggestions = () => {
      isOpen.value = false
      suggestions.value = []
      activeIndex.value = -1
    }

    const onKeydown = (event) => {
      if (!isOpen.value) return

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault()
          activeIndex.value = Math.min(
            activeIndex.value + 1,
            suggestions.value.length - 1
          )
          break
        case 'ArrowUp':
          event.preventDefault()
          activeIndex.value = Math.max(activeIndex.value - 1, 0)
          break
        case 'Enter':
          event.preventDefault()
          if (activeIndex.value >= 0) {
            selectSuggestion(suggestions.value[activeIndex.value])
          }
          break
        case 'Escape':
          closeSuggestions()
          break
      }
    }

    const onFocus = () => {
      if (suggestions.value.length) {
        isOpen.value = true
      }
    }

    const onBlur = () => {
      // Delay so mousedown on an option fires first
      setTimeout(closeSuggestions, 150)
    }

    /**
     * Returns the portion of the primary display string that matches the query
     * (used to bold the matched prefix).
     */
    const getMatchedPart = (suggestion, query) => {
      const primary = suggestion.Street_Long || suggestion.Street || ''
      const lower = primary.toLowerCase()
      const queryLower = query.toLowerCase()
      const matchLen = [...queryLower].reduce((len, char) => {
        if (len < primary.length && char === lower[len]) return len + 1
        return len
      }, 0)
      return primary.substring(0, matchLen)
    }

    const getRemainingPart = (suggestion, query) => {
      const primary = suggestion.Street_Long || suggestion.Street || ''
      const lower = primary.toLowerCase()
      const queryLower = query.toLowerCase()
      const matchLen = [...queryLower].reduce((len, char) => {
        if (len < primary.length && char === lower[len]) return len + 1
        return len
      }, 0)
      return primary.substring(matchLen)
    }

    return {
      containerRef,
      inputValue,
      suggestions,
      activeIndex,
      isOpen,
      error,
      activeDescendant,
      onInput,
      onKeydown,
      onFocus,
      onBlur,
      selectSuggestion,
      getMatchedPart,
      getRemainingPart
    }
  }
})
</script>

<style>
.ap-autocomplete {
  position: relative;
  width: 100%;
}

.ap-autocomplete__input {
  width: 100%;
  box-sizing: border-box;
  padding: 8px 12px;
  font-size: 14px;
  border: 1px solid #ccc;
  border-radius: 4px;
  outline: none;
  transition: border-color 0.2s;
}

.ap-autocomplete__input:focus {
  border-color: #0699d6;
}

.ap-autocomplete__dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  z-index: 1000;
  margin: 2px 0 0;
  padding: 0;
  list-style: none;
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  max-height: 260px;
  overflow-y: auto;
}

.ap-autocomplete__option {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding: 10px 14px;
  cursor: pointer;
  font-size: 14px;
  gap: 8px;
}

.ap-autocomplete__option--active,
.ap-autocomplete__option:hover {
  background: #f0f8ff;
}

.ap-autocomplete__option-primary {
  flex: 1;
}

.ap-autocomplete__option-secondary {
  color: #888;
  font-size: 12px;
  white-space: nowrap;
}

.ap-autocomplete__error {
  color: #c0392b;
  font-size: 12px;
  margin: 4px 0 0;
}
</style>
