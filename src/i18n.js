import { computed } from 'vue'
import { useAddressPerfectConfig } from './config'

/** Locales the UI strings are available in. `en` is the default and the fallback. */
export const SUPPORTED_LOCALES = ['en', 'de', 'fr', 'it', 'nl', 'cs', 'sk']
export const DEFAULT_LOCALE = 'en'

/*
 * One dictionary per language. Plural forms (`one` / `few` / `other`) are picked with
 * Intl.PluralRules; `{name}` placeholders are interpolated by `translate`.
 * Keys:
 *   autocomplete.*  AddressAutocomplete
 *   form.*          AddressForm (labels / placeholders / buttons / validation flags)
 *   country.*       CountrySelect
 *   countries.*     country names by ISO code
 *   errors.*        client-side error fallbacks (used when the API supplied no message)
 */
export const MESSAGES = {
  en: {
    autocomplete: {
      placeholder: 'Start typing an address…',
      noResults: 'No results',
      suggestions: { one: '{n} suggestion available', other: '{n} suggestions available' },
      listLabel: 'Address suggestions'
    },
    form: {
      labels: { street: 'Street', hnr: 'House Number', zip: 'ZIP / Postal Code', city: 'City' },
      placeholders: { street: 'Street name', hnr: '', zip: '', city: '' },
      submit: 'Validate & Submit',
      validating: 'Validating…',
      ratingLabel: 'Match rating',
      flags: {
        0: 'Nothing Found',
        1: 'Address Found',
        2: 'Address Found with corrections',
        3: 'ZIP and city are valid, street not confirmed'
      }
    },
    country: { label: 'Country', placeholder: 'Select a country' },
    countries: {
      DE: 'Germany', SK: 'Slovakia', NL: 'Netherlands', FR: 'France',
      CZ: 'Czech Republic', CH: 'Switzerland', BE: 'Belgium', AT: 'Austria'
    },
    errors: {
      http: 'HTTP error {status}{statusText}',
      invalidJson: 'Unexpected response from the server (HTTP {status})',
      unsupportedCountry: 'Unsupported country code: "{country}"',
      network: 'Network error. Please check your connection.'
    }
  },

  de: {
    autocomplete: {
      placeholder: 'Adresse eingeben…',
      noResults: 'Keine Ergebnisse',
      suggestions: { one: '{n} Vorschlag verfügbar', other: '{n} Vorschläge verfügbar' },
      listLabel: 'Adressvorschläge'
    },
    form: {
      labels: { street: 'Straße', hnr: 'Hausnummer', zip: 'PLZ', city: 'Ort' },
      placeholders: { street: 'Straßenname', hnr: '', zip: '', city: '' },
      submit: 'Prüfen & absenden',
      validating: 'Wird geprüft…',
      ratingLabel: 'Übereinstimmung',
      flags: {
        0: 'Adresse nicht gefunden',
        1: 'Adresse gefunden',
        2: 'Adresse gefunden (mit Korrekturen)',
        3: 'PLZ und Ort sind gültig, Straße nicht bestätigt'
      }
    },
    country: { label: 'Land', placeholder: 'Land auswählen' },
    countries: {
      DE: 'Deutschland', SK: 'Slowakei', NL: 'Niederlande', FR: 'Frankreich',
      CZ: 'Tschechien', CH: 'Schweiz', BE: 'Belgien', AT: 'Österreich'
    },
    errors: {
      http: 'HTTP-Fehler {status}{statusText}',
      invalidJson: 'Unerwartete Antwort des Servers (HTTP {status})',
      unsupportedCountry: 'Nicht unterstützter Ländercode: „{country}“',
      network: 'Netzwerkfehler. Bitte Verbindung prüfen.'
    }
  },

  fr: {
    autocomplete: {
      placeholder: 'Commencez à saisir une adresse…',
      noResults: 'Aucun résultat',
      suggestions: { one: '{n} suggestion disponible', other: '{n} suggestions disponibles' },
      listLabel: 'Suggestions d’adresses'
    },
    form: {
      labels: { street: 'Rue', hnr: 'Numéro', zip: 'Code postal', city: 'Ville' },
      placeholders: { street: 'Nom de la rue', hnr: '', zip: '', city: '' },
      submit: 'Valider et envoyer',
      validating: 'Validation en cours…',
      ratingLabel: 'Taux de correspondance',
      flags: {
        0: 'Adresse introuvable',
        1: 'Adresse trouvée',
        2: 'Adresse trouvée avec corrections',
        3: 'Code postal et ville valides, rue non confirmée'
      }
    },
    country: { label: 'Pays', placeholder: 'Sélectionner un pays' },
    countries: {
      DE: 'Allemagne', SK: 'Slovaquie', NL: 'Pays-Bas', FR: 'France',
      CZ: 'Tchéquie', CH: 'Suisse', BE: 'Belgique', AT: 'Autriche'
    },
    errors: {
      http: 'Erreur HTTP {status}{statusText}',
      invalidJson: 'Réponse inattendue du serveur (HTTP {status})',
      unsupportedCountry: 'Code pays non pris en charge : « {country} »',
      network: 'Erreur réseau. Veuillez vérifier votre connexion.'
    }
  },

  it: {
    autocomplete: {
      placeholder: 'Inizia a digitare un indirizzo…',
      noResults: 'Nessun risultato',
      suggestions: { one: '{n} suggerimento disponibile', other: '{n} suggerimenti disponibili' },
      listLabel: 'Suggerimenti di indirizzo'
    },
    form: {
      labels: { street: 'Via', hnr: 'Numero civico', zip: 'CAP', city: 'Località' },
      placeholders: { street: 'Nome della via', hnr: '', zip: '', city: '' },
      submit: 'Verifica e invia',
      validating: 'Verifica in corso…',
      ratingLabel: 'Grado di corrispondenza',
      flags: {
        0: 'Indirizzo non trovato',
        1: 'Indirizzo trovato',
        2: 'Indirizzo trovato con correzioni',
        3: 'CAP e località validi, via non confermata'
      }
    },
    country: { label: 'Paese', placeholder: 'Seleziona un paese' },
    countries: {
      DE: 'Germania', SK: 'Slovacchia', NL: 'Paesi Bassi', FR: 'Francia',
      CZ: 'Cechia', CH: 'Svizzera', BE: 'Belgio', AT: 'Austria'
    },
    errors: {
      http: 'Errore HTTP {status}{statusText}',
      invalidJson: 'Risposta inattesa dal server (HTTP {status})',
      unsupportedCountry: 'Codice paese non supportato: "{country}"',
      network: 'Errore di rete. Controlla la connessione.'
    }
  },

  nl: {
    autocomplete: {
      placeholder: 'Begin met het typen van een adres…',
      noResults: 'Geen resultaten',
      suggestions: { one: '{n} suggestie beschikbaar', other: '{n} suggesties beschikbaar' },
      listLabel: 'Adressuggesties'
    },
    form: {
      labels: { street: 'Straat', hnr: 'Huisnummer', zip: 'Postcode', city: 'Plaats' },
      placeholders: { street: 'Straatnaam', hnr: '', zip: '', city: '' },
      submit: 'Controleren en verzenden',
      validating: 'Bezig met controleren…',
      ratingLabel: 'Mate van overeenkomst',
      flags: {
        0: 'Adres niet gevonden',
        1: 'Adres gevonden',
        2: 'Adres gevonden met correcties',
        3: 'Postcode en plaats zijn geldig, straat niet bevestigd'
      }
    },
    country: { label: 'Land', placeholder: 'Kies een land' },
    countries: {
      DE: 'Duitsland', SK: 'Slowakije', NL: 'Nederland', FR: 'Frankrijk',
      CZ: 'Tsjechië', CH: 'Zwitserland', BE: 'België', AT: 'Oostenrijk'
    },
    errors: {
      http: 'HTTP-fout {status}{statusText}',
      invalidJson: 'Onverwacht antwoord van de server (HTTP {status})',
      unsupportedCountry: 'Niet-ondersteunde landcode: "{country}"',
      network: 'Netwerkfout. Controleer uw verbinding.'
    }
  },

  cs: {
    autocomplete: {
      placeholder: 'Začněte psát adresu…',
      noResults: 'Žádné výsledky',
      suggestions: {
        one: '{n} návrh k dispozici',
        few: '{n} návrhy k dispozici',
        other: '{n} návrhů k dispozici'
      },
      listLabel: 'Návrhy adres'
    },
    form: {
      labels: { street: 'Ulice', hnr: 'Číslo popisné', zip: 'PSČ', city: 'Obec' },
      placeholders: { street: 'Název ulice', hnr: '', zip: '', city: '' },
      submit: 'Ověřit a odeslat',
      validating: 'Ověřování…',
      ratingLabel: 'Míra shody',
      flags: {
        0: 'Adresa nenalezena',
        1: 'Adresa nalezena',
        2: 'Adresa nalezena s opravami',
        3: 'PSČ a obec jsou platné, ulice nebyla potvrzena'
      }
    },
    country: { label: 'Země', placeholder: 'Vyberte zemi' },
    countries: {
      DE: 'Německo', SK: 'Slovensko', NL: 'Nizozemsko', FR: 'Francie',
      CZ: 'Česko', CH: 'Švýcarsko', BE: 'Belgie', AT: 'Rakousko'
    },
    errors: {
      http: 'Chyba HTTP {status}{statusText}',
      invalidJson: 'Neočekávaná odpověď serveru (HTTP {status})',
      unsupportedCountry: 'Nepodporovaný kód země: „{country}“',
      network: 'Chyba sítě. Zkontrolujte připojení.'
    }
  },

  sk: {
    autocomplete: {
      placeholder: 'Začnite písať adresu…',
      noResults: 'Žiadne výsledky',
      suggestions: {
        one: '{n} návrh k dispozícii',
        few: '{n} návrhy k dispozícii',
        other: '{n} návrhov k dispozícii'
      },
      listLabel: 'Návrhy adries'
    },
    form: {
      labels: { street: 'Ulica', hnr: 'Súpisné číslo', zip: 'PSČ', city: 'Obec' },
      placeholders: { street: 'Názov ulice', hnr: '', zip: '', city: '' },
      submit: 'Overiť a odoslať',
      validating: 'Overovanie…',
      ratingLabel: 'Miera zhody',
      flags: {
        0: 'Adresa sa nenašla',
        1: 'Adresa nájdená',
        2: 'Adresa nájdená s opravami',
        3: 'PSČ a obec sú platné, ulica nebola potvrdená'
      }
    },
    country: { label: 'Krajina', placeholder: 'Vyberte krajinu' },
    countries: {
      DE: 'Nemecko', SK: 'Slovensko', NL: 'Holandsko', FR: 'Francúzsko',
      CZ: 'Česko', CH: 'Švajčiarsko', BE: 'Belgicko', AT: 'Rakúsko'
    },
    errors: {
      http: 'Chyba HTTP {status}{statusText}',
      invalidJson: 'Neočakávaná odpoveď servera (HTTP {status})',
      unsupportedCountry: 'Nepodporovaný kód krajiny: „{country}“',
      network: 'Chyba siete. Skontrolujte pripojenie.'
    }
  }
}

/**
 * Maps any locale tag to a supported locale by its language subtag
 * ('de-CH' -> 'de', 'fr_BE' -> 'fr'). Unknown or invalid input -> 'en'.
 * @param {string} [locale]
 * @returns {string}
 */
export const resolveLocale = (locale) => {
  if (typeof locale !== 'string') return DEFAULT_LOCALE
  const lang = locale.trim().toLowerCase().split(/[-_]/)[0]
  return SUPPORTED_LOCALES.includes(lang) ? lang : DEFAULT_LOCALE
}

/** Walks a dotted path ('form.labels.zip'); undefined when missing. */
const lookup = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj)

const interpolate = (str, params) =>
  str.replace(/\{(\w+)\}/g, (m, k) => (params && params[k] != null ? String(params[k]) : m))

/**
 * Looks up a message by dotted key, falling back to English, then to the key itself.
 * Plural objects ({ one, few, other }) are resolved with `params.n`.
 * @param {string} locale  any locale tag; resolved with `resolveLocale`
 * @param {string} key     e.g. 'form.submit'
 * @param {Record<string, string|number>} [params]
 * @returns {string}
 */
export const translate = (locale, key, params) => {
  const lang = resolveLocale(locale)
  let msg = lookup(MESSAGES[lang], key)
  if (msg === undefined) msg = lookup(MESSAGES[DEFAULT_LOCALE], key)
  if (msg && typeof msg === 'object') {
    const category = new Intl.PluralRules(lang).select(Number(params?.n))
    msg = msg[category] ?? msg.other
  }
  return typeof msg === 'string' ? interpolate(msg, params) : key
}

/** Translated country name for an ISO code (falls back to English, then the code). */
export const getCountryName = (code, locale) =>
  lookup(MESSAGES[resolveLocale(locale)], `countries.${code}`) ??
  MESSAGES[DEFAULT_LOCALE].countries[code] ??
  code

/** Merges a partial override object over the translated defaults. */
export const mergeOver = (defaults, overrides) => ({ ...defaults, ...(overrides || {}) })

/**
 * Message text for an error thrown by the library's API helpers. English keeps the
 * original message; other locales get a translated fallback for the library's own
 * errors (`err.code`) and network failures. API-supplied messages are shown as is.
 */
export const errorText = (locale, err) => {
  const lang = resolveLocale(locale)
  if (lang === DEFAULT_LOCALE || !err) return err?.message
  if (err.code === 'http_error') {
    return translate(lang, 'errors.http', {
      status: err.status,
      statusText: err.statusText ? ` ${err.statusText}` : ''
    })
  }
  if (err.code === 'invalid_json') return translate(lang, 'errors.invalidJson', { status: err.status })
  if (err.code === 'unsupported_country') {
    return translate(lang, 'errors.unsupportedCountry', { country: err.country })
  }
  if (err instanceof TypeError && err.status === undefined) return translate(lang, 'errors.network')
  return err.message
}

/**
 * Composable: effective locale (prop > plugin option > 'en') plus a bound `t`.
 * @param {{ locale?: string }} props component props
 * @returns {{ locale, t, messages }} `messages` is the full dictionary of the active locale
 */
export const useLocale = (props) => {
  const config = useAddressPerfectConfig()
  const locale = computed(() => resolveLocale(props.locale || config.locale))
  const t = (key, params) => translate(locale.value, key, params)
  const messages = computed(() => MESSAGES[locale.value])
  return { locale, t, messages }
}
