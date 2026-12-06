/**
 * Mock responses matching the AddressPerfect API schema (postal_search.yaml).
 */

/** Array of AddressResponse objects returned by /autocomplete */
export const mockAutocompleteSuccessResponse = [
  {
    Street: 'Elisabethstr.',
    Street_Long: 'Elisabethstraße',
    Hnr: null,
    Zipcode: '80796',
    City: 'München',
    Country: 'DE',
    HnrValid: 0,
    Flag: 1,
    FlagText: 'Address Found',
    RatingOverall: 90,
    RatingStr: 100,
    RatingZIP: 90,
    RatingCity: 80
  },
  {
    Street: 'Elisabethstr.',
    Street_Long: 'Elisabethstraße',
    Hnr: null,
    Zipcode: '10117',
    City: 'Berlin',
    Country: 'DE',
    HnrValid: 0,
    Flag: 1,
    FlagText: 'Address Found',
    RatingOverall: 75,
    RatingStr: 100,
    RatingZIP: 70,
    RatingCity: 60
  }
]

/** Error body the API may return instead of an array */
export const mockAutocompleteErrorResponse = {
  detail: [
    {
      type: 'string_too_short',
      loc: ['query'],
      msg: 'String should have at least 4 characters',
      input: 'El',
      ctx: { min_length: 4 }
    }
  ]
}

/** Single AddressResponse returned by /validateaddress (Flag 1 — no correction) */
export const mockValidateSuccessResponse = {
  Street: 'Elisabethstr.',
  Street_Long: 'Elisabethstraße',
  Hnr: '52',
  Zipcode: '80797',
  City: 'München',
  Country: 'DE',
  HnrValid: 1,
  Flag: 1,
  FlagText: 'Address Found',
  RatingOverall: 95,
  RatingStr: 100,
  RatingZIP: 95,
  RatingCity: 90
}

/** Validate response with correction applied (Flag 2) */
export const mockValidateCorrectionResponse = {
  Street: 'Elisabethstr.',
  Street_Long: 'Elisabethstraße',
  Hnr: '52',
  Zipcode: '80797',
  City: 'München',
  Country: 'DE',
  HnrValid: 0,
  Flag: 2,
  FlagText: 'Address Found with corrections',
  RatingOverall: 58,
  RatingStr: 100,
  RatingZIP: 75,
  RatingCity: 0
}

/** Not found (Flag 0) */
export const mockValidateNotFoundResponse = {
  Street: null,
  Street_Long: null,
  Hnr: null,
  Zipcode: null,
  City: null,
  Country: null,
  HnrValid: 0,
  Flag: 0,
  FlagText: 'Nothing Found',
  RatingOverall: 0,
  RatingStr: 0,
  RatingZIP: 0,
  RatingCity: 0
}

/** List responses */
export const mockZipListResponse = ['80796', '80797', '80798', '80799']
export const mockCityListResponse = ['München', 'München-Schwabing']
export const mockStreetListResponse = ['Elisabethstraße', 'Elisabethgasse']

/** HTTP 422 validation error */
export const mock422Response = {
  detail: [
    {
      loc: ['query', 'zip'],
      msg: 'field required',
      type: 'value_error.missing'
    }
  ]
}

/**
 * Creates a mock fetch Response that resolves to the given JSON body.
 * @param {any} body
 * @param {number} [status=200]
 */
export const mockFetchResponse = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  statusText: status === 200 ? 'OK' : 'Error',
  json: () => Promise.resolve(body)
})
