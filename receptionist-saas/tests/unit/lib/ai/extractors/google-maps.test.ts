import { describe, it, expect, vi, beforeEach } from 'vitest'

// fetch is global in jsdom — we spy on it per test
const fetchSpy = vi.spyOn(globalThis, 'fetch')

beforeEach(() => {
  vi.clearAllMocks()
  // Reset env
  vi.unstubAllEnvs()
})

import { extractFromGoogleMaps } from '@/lib/ai/extractors/google-maps'

function makeResponse(body: string | Record<string, unknown>, ok = true, status = 200): Response {
  const bodyStr = typeof body === 'string' ? body : JSON.stringify(body)
  return {
    ok,
    status,
    url: 'https://maps.google.com/maps/place/Test',
    json: () => Promise.resolve(JSON.parse(bodyStr)),
    text: () => Promise.resolve(bodyStr),
    headers: { get: () => 'text/html' },
  } as unknown as Response
}

const PLACES_API_RESPONSE = {
  displayName: { text: 'Bright Smile Dental' },
  formattedAddress: '123 Main St, Springfield, IL 62701',
  nationalPhoneNumber: '(555) 123-4567',
  websiteUri: 'https://brightsmile.com',
  types: ['dentist', 'health', 'point_of_interest'],
  currentOpeningHours: {
    weekdayDescriptions: [
      'Monday: 9:00 AM – 5:00 PM',
      'Tuesday: 9:00 AM – 5:00 PM',
      'Wednesday: Closed',
    ],
  },
}

describe('extractFromGoogleMaps — Places API path', () => {
  it('calls the Places API when GOOGLE_PLACES_API_KEY is set', async () => {
    vi.stubEnv('GOOGLE_PLACES_API_KEY', 'test-api-key')

    // First call: no redirect needed (not a short URL)
    fetchSpy.mockResolvedValueOnce(makeResponse(PLACES_API_RESPONSE))

    const result = await extractFromGoogleMaps(
      'https://maps.google.com/maps/place/Bright+Smile/@1,2,3z/data=!1sChItest1234'
    )

    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('places.googleapis.com'),
      expect.objectContaining({
        headers: expect.objectContaining({ 'X-Goog-Api-Key': 'test-api-key' }),
      })
    )

    expect(result.profile.name).toBe('Bright Smile Dental')
    expect(result.profile.phone).toBe('(555) 123-4567')
    expect(result.profile.address).toBe('123 Main St, Springfield, IL 62701')
    expect(result.profile.niche).toBe('dental')
    expect(result.profile.confidence).toBe('high')
    expect(result.profile.source_platform).toBe('google_maps')
    expect(result.profile.hours).toBeDefined()
  })

  it('falls back to HTML parsing when Places API fails', async () => {
    vi.stubEnv('GOOGLE_PLACES_API_KEY', 'test-api-key')

    const html = `
      <html><head>
        <meta property="og:title" content="Bright Smile Dental" />
        <meta property="og:description" content="Best dental clinic in town" />
        <script type="application/ld+json">{"@type":"Dentist","name":"Bright Smile Dental","telephone":"555-1234"}</script>
      </head><body></body></html>
    `

    // Places API call fails
    fetchSpy.mockResolvedValueOnce(makeResponse({}, false, 403))
    // HTML fallback succeeds
    fetchSpy.mockResolvedValueOnce(makeResponse(html))

    const result = await extractFromGoogleMaps(
      'https://maps.google.com/maps/place/Test/@1,2,3z/data=!1sChItest1234'
    )

    expect(result.profile.name).toBe('Bright Smile Dental')
    expect(result.profile.confidence).toBe('medium')
    expect(result.profile.errors.length).toBeGreaterThan(0) // error from API failure
  })
})

describe('extractFromGoogleMaps — HTML fallback (no API key)', () => {
  it('parses og:title and JSON-LD when no API key set', async () => {
    // No API key set
    const html = `
      <html><head>
        <meta property="og:title" content="Bright Smile Dental" />
        <meta property="og:description" content="Your dental home" />
        <script type="application/ld+json">
          {"@type":"Dentist","name":"Bright Smile Dental","telephone":"(555) 999-0000"}
        </script>
      </head></html>
    `

    fetchSpy.mockResolvedValueOnce(makeResponse(html))

    const result = await extractFromGoogleMaps(
      'https://maps.google.com/maps/place/Test/@1,2,3z'
    )

    expect(result.profile.name).toBe('Bright Smile Dental')
    expect(result.profile.phone).toBe('(555) 999-0000')
    expect(result.profile.niche).toBe('dental')
    expect(result.profile.confidence).toBe('medium')
    expect(result.profile.errors).toHaveLength(0)
  })

  it('returns empty profile with error when fetch fails', async () => {
    fetchSpy.mockRejectedValueOnce(new Error('Network error'))

    const result = await extractFromGoogleMaps('https://maps.google.com/maps/place/Test')

    expect(result.profile.name).toBeUndefined()
    expect(result.profile.confidence).toBe('low')
    expect(result.profile.errors.length).toBeGreaterThan(0)
  })

  it('resolves short goo.gl URLs via redirect before extraction', async () => {
    vi.stubEnv('GOOGLE_PLACES_API_KEY', undefined as unknown as string)

    // HEAD redirect response
    const headResponse = {
      url: 'https://maps.google.com/maps/place/Real+Place/@1,2,3z/data=!1sChIresolved',
    } as unknown as Response
    fetchSpy.mockResolvedValueOnce(headResponse)

    // HTML fetch
    const html = '<html><head><meta property="og:title" content="Real Place" /></head></html>'
    fetchSpy.mockResolvedValueOnce(makeResponse(html))

    const result = await extractFromGoogleMaps('https://maps.app.goo.gl/abc123')
    // Should attempt to resolve the short URL first
    expect(fetchSpy).toHaveBeenCalledWith(
      'https://maps.app.goo.gl/abc123',
      expect.objectContaining({ method: 'HEAD' })
    )
    expect(result.profile.source_platform).toBe('google_maps')
  })
})

describe('niche mapping', () => {
  it.each([
    ['dentist', 'dental'],
    ['gym', 'fitness'],
    ['lawyer', 'legal'],
    ['chiropractor', 'chiropractic'],
    ['spa', 'medspa'],
    ['plumber', 'home_services'],
    ['real_estate_agency', 'real_estate'],
    ['veterinarian', 'veterinary'],
  ])('maps Google type "%s" to niche "%s"', async (googleType, expectedNiche) => {
    vi.stubEnv('GOOGLE_PLACES_API_KEY', 'test-key')
    fetchSpy.mockResolvedValueOnce(
      makeResponse({ ...PLACES_API_RESPONSE, types: [googleType] })
    )

    const result = await extractFromGoogleMaps(
      'https://maps.google.com/maps/place/Test/@1,2,3z/data=!1sChItest'
    )
    expect(result.profile.niche).toBe(expectedNiche)
  })
})
