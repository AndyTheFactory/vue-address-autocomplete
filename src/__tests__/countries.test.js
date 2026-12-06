import { describe, expect, it } from 'vitest'
import {
    COUNTRY_API_HOSTS,
    COUNTRY_NAMES,
    getApiHost,
    getSupportedCountries
} from '../countries'

describe('COUNTRY_API_HOSTS', () => {
  it('contains all eight expected country codes', () => {
    const codes = Object.keys(COUNTRY_API_HOSTS)
    expect(codes).toContain('DE')
    expect(codes).toContain('AT')
    expect(codes).toContain('CH')
    expect(codes).toContain('BE')
    expect(codes).toContain('NL')
    expect(codes).toContain('FR')
    expect(codes).toContain('CZ')
    expect(codes).toContain('SK')
    expect(codes).toHaveLength(8)
  })

  it('maps each code to a valid RapidAPI hostname', () => {
    Object.values(COUNTRY_API_HOSTS).forEach((host) => {
      expect(host).toMatch(/^addressperfect-.+\.p\.rapidapi\.com$/)
    })
  })
})

describe('COUNTRY_NAMES', () => {
  it('has a name for every host entry', () => {
    Object.keys(COUNTRY_API_HOSTS).forEach((code) => {
      expect(COUNTRY_NAMES[code]).toBeTruthy()
    })
  })
})

describe('getSupportedCountries', () => {
  it('returns an array of { code, name } objects', () => {
    const countries = getSupportedCountries()
    expect(Array.isArray(countries)).toBe(true)
    expect(countries.length).toBe(Object.keys(COUNTRY_API_HOSTS).length)
    countries.forEach((c) => {
      expect(c).toHaveProperty('code')
      expect(c).toHaveProperty('name')
      expect(typeof c.code).toBe('string')
      expect(typeof c.name).toBe('string')
    })
  })

  it('includes Germany', () => {
    const countries = getSupportedCountries()
    expect(countries.find((c) => c.code === 'DE')).toBeDefined()
  })
})

describe('getApiHost', () => {
  it('returns the correct host for a known country code', () => {
    expect(getApiHost('DE')).toBe(
      'addressperfect-german-streets.p.rapidapi.com'
    )
    expect(getApiHost('AT')).toBe(
      'addressperfect-austrian-streets.p.rapidapi.com'
    )
  })

  it('is case-insensitive', () => {
    expect(getApiHost('de')).toBe(getApiHost('DE'))
    expect(getApiHost('at')).toBe(getApiHost('AT'))
  })

  it('returns null for an unsupported country code', () => {
    expect(getApiHost('US')).toBeNull()
    expect(getApiHost('XX')).toBeNull()
    expect(getApiHost('')).toBeNull()
    expect(getApiHost(null)).toBeNull()
  })
})
