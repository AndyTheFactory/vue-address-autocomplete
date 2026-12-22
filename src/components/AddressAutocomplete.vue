<template>
  <div class="ap-autocomplete" ref="containerRef">
    <input
      v-bind="$attrs"
      :id="inputId"
      class="ap-autocomplete__input"
      type="text"
      role="combobox"
      :aria-expanded="showList ? 'true' : 'false'"
      :aria-controls="listboxId"
      aria-autocomplete="list"
      aria-haspopup="listbox"
      :aria-activedescendant="activeDescendant"
      autocomplete="off"
      :value="inputValue"
      :placeholder="placeholderText"
      :disabled="disabled"
      @input="onInput"
      @keydown="onKeydown"
      @focus="onFocus"
      @blur="onBlur"
    />

    <ul
      v-if="showList"
      :id="listboxId"
      class="ap-autocomplete__dropdown"
      role="listbox"
      :aria-label="t('autocomplete.listLabel')"
    >
      <li
        v-for="(suggestion, index) in suggestions"
        :key="index"
        :id="optionId(index)"
        class="ap-autocomplete__option"
        :class="{ 'ap-autocomplete__option--active': index === activeIndex }"
        role="option"
        :aria-selected="index === activeIndex ? 'true' : undefined"
        @mousedown.prevent="selectSuggestion(suggestion)"
        @mouseover="activeIndex = index"
      >
        <slot name="suggestion" :suggestion="suggestion" :query="inputValue">
          <span class="ap-autocomplete__option-primary">
            <template v-for="(part, i) in highlightParts(primaryText(suggestion), inputValue)" :key="i">
              <strong v-if="part.match">{{ part.text }}</strong>
              <template v-else>{{ part.text }}</template>
            </template>
          </span>
          <span v-if="suggestion.Zipcode || suggestion.City" class="ap-autocomplete__option-secondary">
            {{ [suggestion.Zipcode, suggestion.City].filter(Boolean).join(' ') }}
          </span>
        </slot>
      </li>
    </ul>

    <div class="ap-autocomplete__sr-only" role="status" aria-live="polite">{{ statusMessage }}</div>

    <p v-if="error" class="ap-autocomplete__error" role="alert">{{ error }}</p>
  </div>
</template>

<script>
import { defineComponent, ref, computed, watch, onBeforeUnmount } from 'vue'
import { fetchAutocomplete, resolveJson } from '../api'
import { useAddressPerfectConfig } from '../config'
import { highlightParts } from '../highlight'
import { errorText, useLocale } from '../i18n'

let instanceCounter = 0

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
    /**
     * Send requests here instead of the RapidAPI host (e.g. your own proxy).
     * Overrides the plugin-level `baseUrl` option.
     */
    baseUrl: {
      type: [String, Function],
      default: undefined
    },
    /** v-model binding — the raw text input value */
    modelValue: {
      type: String,
      default: ''
    },
    /** Overrides the translated placeholder */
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
    /** Milliseconds to wait after the last keystroke before calling the API. */
    debounceMs: {
      type: Number,
      default: 300
    },
    /**
     * Minimum number of characters before autocomplete is triggered.
     * The API rejects /autocomplete queries shorter than 2 characters.
     */
    minChars: {
      type: Number,
      default: 2
    }
  },

  emits: ['update:modelValue', 'select', 'error'],

  setup(props, { emit, attrs }) {
    const config = useAddressPerfectConfig()
    const { locale, t } = useLocale(props)
    const placeholderText = computed(() => props.placeholder ?? t('autocomplete.placeholder'))
    const uid = `ap-autocomplete-${++instanceCounter}`
    const inputId = computed(() => attrs.id || uid)
    const listboxId = `${uid}-listbox`
    const optionId = (index) => `${uid}-option-${index}`

    const inputValue = ref(props.modelValue)
    const suggestions = ref([])
    const activeIndex = ref(-1)
    const isOpen = ref(false)
    const error = ref(null)
    const statusMessage = ref('')
    const containerRef = ref(null)

    let debounceTimer = null
    let blurTimer = null
    let requestSeq = 0
    let controller = null

    const showList = computed(() => isOpen.value && suggestions.value.length > 0)
    const activeDescendant = computed(() =>
      showList.value && activeIndex.value >= 0 ? optionId(activeIndex.value) : undefined
    )

    watch(
      () => props.modelValue,
      (val) => {
        inputValue.value = val
      }
    )

    /** Drops any scheduled or in-flight request so its response is ignored. */
    const cancelPending = () => {
      clearTimeout(debounceTimer)
      debounceTimer = null
      requestSeq++
      if (controller) controller.abort()
      controller = null
    }

    const fetchSuggestions = async (query) => {
      cancelPending()
      const id = requestSeq
      controller = typeof AbortController !== 'undefined' ? new AbortController() : null
      error.value = null
      try {
        const data = await resolveJson(
          fetchAutocomplete(props.apiKey, props.countryCode, query, {
            baseUrl: props.baseUrl ?? config.baseUrl,
            signal: controller?.signal
          })
        )
        if (id !== requestSeq) return
        controller = null
        suggestions.value = Array.isArray(data) ? data : []
        isOpen.value = suggestions.value.length > 0
        activeIndex.value = -1
        const n = suggestions.value.length
        statusMessage.value = n
          ? t('autocomplete.suggestions', { n })
          : t('autocomplete.noResults')
      } catch (err) {
        if (id !== requestSeq || err?.name === 'AbortError') return
        controller = null
        error.value = errorText(locale.value, err)
        suggestions.value = []
        isOpen.value = false
        statusMessage.value = ''
        emit('error', err)
      }
    }

    const closeSuggestions = () => {
      cancelPending()
      isOpen.value = false
      suggestions.value = []
      activeIndex.value = -1
      statusMessage.value = ''
    }

    const onInput = (event) => {
      const val = event.target.value
      inputValue.value = val
      emit('update:modelValue', val)

      if (val.trim().length < props.minChars) {
        closeSuggestions()
        error.value = null
        return
      }

      clearTimeout(debounceTimer)
      debounceTimer = setTimeout(() => fetchSuggestions(val), props.debounceMs)
    }

    const primaryText = (suggestion) =>
      [suggestion.Street_Long || suggestion.Street, suggestion.Hnr].filter(Boolean).join(' ')

    const selectSuggestion = (suggestion) => {
      const parts = [
        suggestion.Street_Long || suggestion.Street,
        suggestion.Hnr,
        suggestion.Zipcode,
        suggestion.City
      ].filter(Boolean)
      const display = parts.join(' ')

      closeSuggestions()
      inputValue.value = display
      emit('update:modelValue', display)
      emit('select', suggestion)
    }

    const onKeydown = (event) => {
      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault()
          if (!showList.value) {
            if (suggestions.value.length) {
              isOpen.value = true
            } else if (inputValue.value.trim().length >= props.minChars) {
              fetchSuggestions(inputValue.value)
            }
            return
          }
          activeIndex.value = Math.min(activeIndex.value + 1, suggestions.value.length - 1)
          break
        case 'ArrowUp':
          if (!showList.value) return
          event.preventDefault()
          activeIndex.value = Math.max(activeIndex.value - 1, 0)
          break
        case 'Enter':
          if (showList.value && activeIndex.value >= 0) {
            event.preventDefault()
            selectSuggestion(suggestions.value[activeIndex.value])
          }
          break
        case 'Escape':
          if (showList.value || debounceTimer || controller) {
            event.preventDefault()
            closeSuggestions()
          }
          break
      }
    }

    const onFocus = () => {
      clearTimeout(blurTimer)
      blurTimer = null
      if (suggestions.value.length) {
        isOpen.value = true
      }
    }

    const onBlur = () => {
      // Delay so mousedown on an option fires first
      clearTimeout(blurTimer)
      blurTimer = setTimeout(() => {
        blurTimer = null
        closeSuggestions()
      }, 150)
    }

    onBeforeUnmount(() => {
      clearTimeout(blurTimer)
      blurTimer = null
      cancelPending()
    })

    return {
      t,
      placeholderText,
      containerRef,
      inputId,
      listboxId,
      optionId,
      inputValue,
      suggestions,
      activeIndex,
      showList,
      error,
      statusMessage,
      activeDescendant,
      onInput,
      onKeydown,
      onFocus,
      onBlur,
      selectSuggestion,
      primaryText,
      highlightParts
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

.ap-autocomplete__sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.ap-autocomplete__error {
  color: #c0392b;
  font-size: 12px;
  margin: 4px 0 0;
}
</style>
