import { describe, it, expect, vi, beforeEach } from 'vitest'

const fetchSpy = vi.spyOn(globalThis, 'fetch')

beforeEach(() => {
  vi.clearAllMocks()
})

import { extractFromFacebook } from '@/lib/ai/extractors/facebook'

function htmlResponse(html: string, ok = true, status = 200): Response {
  return {
    ok,
    status,
    text: () => Promise.resolve(html),
    headers: { get: () => 'text/html' },
  } as unknown as Response
}

const FULL_HTML = `
<html>
<head>
  <meta property="og:title" content="Bright Smile Dental | Facebook" />
  <meta property="og:description" content="Your neighborhood dental home. We offer cleanings, fillings, and cosmetic dentistry." />
  <script type="application/ld+json">
    {
      "@type": "Dentist",
      "name": "Bright Smile Dental",
      "telephone": "+1 (555) 123-4567",
      "address": {
        "streetAddress": "123 Main St",
        "addressLocality": "Springfield",
        "addressRegion": "IL",
        "postalCode": "62701"
      }
    }
  </script>
</head>
<body></body>
</html>
`

describe('extractFromFacebook — successful extraction', () => {
  it('extracts name from og:title, stripping "| Facebook" suffix', async () => {
    fetchSpy.mockResolvedValueOnce(htmlResponse(FULL_HTML))
    const result = await extractFromFacebook('https://www.facebook.com/brightsmile')
    expect(result.profile.name).toBe('Bright Smile Dental')
  })

  it('extracts description from og:description', async () => {
    fetchSpy.mockResolvedValueOnce(htmlResponse(FULL_HTML))
    const result = await extractFromFacebook('https://www.facebook.com/brightsmile')
    expect(result.profile.description).toContain('dental home')
  })

  it('extracts phone from JSON-LD telephone field', async () => {
    fetchSpy.mockResolvedValueOnce(htmlResponse(FULL_HTML))
    const result = await extractFromFacebook('https://www.facebook.com/brightsmile')
    expect(result.profile.phone).toBe('+1 (555) 123-4567')
  })

  it('extracts address from JSON-LD PostalAddress', async () => {
    fetchSpy.mockResolvedValueOnce(htmlResponse(FULL_HTML))
    const result = await extractFromFacebook('https://www.facebook.com/brightsmile')
    expect(result.profile.address).toContain('123 Main St')
    expect(result.profile.address).toContain('Springfield')
  })

  it('infers niche from JSON-LD @type Dentist', async () => {
    fetchSpy.mockResolvedValueOnce(htmlResponse(FULL_HTML))
    const result = await extractFromFacebook('https://www.facebook.com/brightsmile')
    expect(result.profile.niche).toBe('dental')
  })

  it('assigns medium confidence when ≥3 fields filled', async () => {
    fetchSpy.mockResolvedValueOnce(htmlResponse(FULL_HTML))
    const result = await extractFromFacebook('https://www.facebook.com/brightsmile')
    expect(result.profile.confidence).toBe('medium')
  })

  it('returns source_platform as facebook', async () => {
    fetchSpy.mockResolvedValueOnce(htmlResponse(FULL_HTML))
    const result = await extractFromFacebook('https://www.facebook.com/brightsmile')
    expect(result.profile.source_platform).toBe('facebook')
  })
})

describe('extractFromFacebook — blocked / failed page', () => {
  it('returns low confidence with error on HTTP 403', async () => {
    fetchSpy.mockResolvedValueOnce(htmlResponse('', false, 403))
    const result = await extractFromFacebook('https://www.facebook.com/somepage')
    expect(result.profile.confidence).toBe('low')
    expect(result.profile.errors.length).toBeGreaterThan(0)
    expect(result.profile.errors[0]).toContain('403')
  })

  it('returns low confidence with error on network failure', async () => {
    fetchSpy.mockRejectedValueOnce(new Error('fetch failed'))
    const result = await extractFromFacebook('https://www.facebook.com/somepage')
    expect(result.profile.confidence).toBe('low')
    expect(result.profile.name).toBeUndefined()
    expect(result.profile.errors.length).toBeGreaterThan(0)
  })
})

describe('extractFromFacebook — partial data', () => {
  it('extracts name even when JSON-LD is absent', async () => {
    const minimal = `
      <html><head>
        <meta property="og:title" content="Test Gym" />
      </head></html>
    `
    fetchSpy.mockResolvedValueOnce(htmlResponse(minimal))
    const result = await extractFromFacebook('https://www.facebook.com/testgym')
    expect(result.profile.name).toBe('Test Gym')
    expect(result.profile.phone).toBeUndefined()
    expect(result.profile.confidence).toBe('low') // only 1 field
  })

  it('falls back to regex phone when JSON-LD is absent', async () => {
    const html = `
      <html><head>
        <meta property="og:title" content="Joe's Plumbing" />
        <meta property="og:description" content="Call us at 555-867-5309 anytime" />
      </head><body>Call 555-867-5309</body></html>
    `
    fetchSpy.mockResolvedValueOnce(htmlResponse(html))
    const result = await extractFromFacebook('https://www.facebook.com/joesplumbing')
    expect(result.profile.phone).toContain('555-867-5309')
  })
})
