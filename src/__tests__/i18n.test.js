import { fireEvent, render, screen } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import AddressForm from '../components/AddressForm.vue'
import CountrySelect from '../components/CountrySelect.vue'
import { getSupportedCountries } from '../countries'
import AddressPerfect from '../index'
import { MESSAGES, SUPPORTED_LOCALES, errorText, resolveLocale, translate } from '../i18n'

describe('i18n lookup', () => {
  it('matches on the language subtag and falls back to en', () => {
    expect(resolveLocale('de-CH')).toBe('de')
    expect(resolveLocale('fr_BE')).toBe('fr')
    expect(resolveLocale('CS')).toBe('cs')
    expect(resolveLocale('ja-JP')).toBe('en')
    expect(resolveLocale(undefined)).toBe('en')
  })

  it('translates, interpolates and falls back to the key', () => {
    expect(translate('de-AT', 'form.submit')).toBe('Prüfen & absenden')
    expect(translate('xx', 'form.submit')).toBe('Validate & Submit')
    expect(translate('de', 'no.such.key')).toBe('no.such.key')
  })

  it('picks plural forms per language', () => {
    expect(translate('en', 'autocomplete.suggestions', { n: 1 })).toBe('1 suggestion available')
    expect(translate('en', 'autocomplete.suggestions', { n: 3 })).toBe('3 suggestions available')
    expect(translate('cs', 'autocomplete.suggestions', { n: 3 })).toBe('3 návrhy k dispozici')
    expect(translate('cs', 'autocomplete.suggestions', { n: 7 })).toBe('7 návrhů k dispozici')
  })

  it('has every English key in every dictionary', () => {
    const keys = (o, p = '') =>
      Object.entries(o).flatMap(([k, v]) =>
        v && typeof v === 'object' && !('other' in v) ? keys(v, `${p}${k}.`) : [`${p}${k}`]
      )
    const en = keys(MESSAGES.en)
    SUPPORTED_LOCALES.forEach((l) => expect(keys(MESSAGES[l])).toEqual(en))
  })

  it('translates country names and keeps English by default', () => {
    expect(getSupportedCountries().find((c) => c.code === 'DE').name).toBe('Germany')
    expect(getSupportedCountries('de').find((c) => c.code === 'DE').name).toBe('Deutschland')
  })

  it('translates library error fallbacks only for non-English locales', () => {
    const err = Object.assign(new Error('HTTP 429 Too Many Requests'), {
      code: 'http_error', status: 429, statusText: 'Too Many Requests'
    })
    expect(errorText('en', err)).toBe('HTTP 429 Too Many Requests')
    expect(errorText('de', err)).toBe('HTTP-Fehler 429 Too Many Requests')
    expect(errorText('de', new Error('API says no'))).toBe('API says no')
  })
})

describe('localized components', () => {
  it('renders AddressForm labels, partial overrides and button in German', () => {
    render(AddressForm, {
      props: { countryCode: 'DE', locale: 'de-CH', labels: { city: 'Stadt' } }
    })
    expect(screen.getByLabelText('Straße')).toBeTruthy()
    expect(screen.getByLabelText('PLZ')).toBeTruthy()
    expect(screen.getByLabelText('Stadt')).toBeTruthy()
    expect(screen.getByLabelText('Hausnummer')).toBeTruthy()
    expect(screen.getByRole('button').textContent).toContain('Prüfen & absenden')
    expect(screen.getByPlaceholderText('Straßenname')).toBeTruthy()
  })

  it('renders CountrySelect in Czech with an explicit label override', () => {
    render(CountrySelect, { props: { locale: 'cs' } })
    expect(screen.getByLabelText('Země')).toBeTruthy()
    expect(screen.getByText('Vyberte zemi')).toBeTruthy()
    expect(screen.getByText('Německo (DE)')).toBeTruthy()
  })

  it('uses the plugin locale option and lets the prop win', () => {
    const { unmount } = render(CountrySelect, {
      global: { plugins: [[AddressPerfect, { locale: 'fr-BE' }]] }
    })
    expect(screen.getByLabelText('Pays')).toBeTruthy()
    unmount()
    render(CountrySelect, {
      props: { locale: 'it' },
      global: { plugins: [[AddressPerfect, { locale: 'fr-BE' }]] }
    })
    expect(screen.getByLabelText('Paese')).toBeTruthy()
  })

  it('shows the translated validation result after submit', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [{ Flag: 1, FlagText: 'Address Found', RatingOverall: 100 }]
    })
    render(AddressForm, { props: { countryCode: 'DE', locale: 'nl' } })
    await fireEvent.click(screen.getByRole('button'))
    expect(await screen.findByText('Adres gevonden')).toBeTruthy()
  })
})
