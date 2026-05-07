// Google Maps / Places extractor.
//
// Strategy A (high confidence): If GOOGLE_PLACES_API_KEY is set, call the
//   Places API (New) for structured data. ~$0.017/call (Place Details Pro SKU).
//   Key is read INSIDE the function so vi.stubEnv() works in tests.
//
// Strategy B (medium confidence): Fetch the Google Maps HTML page and parse
//   JSON-LD + og: tags. Works without an API key.
//
// The SSRF guard runs in index.ts before this is called.

import type { ExtractionResult, ExtractedBusinessProfile } from './types'

const FETCH_TIMEOUT_MS = 10_000

// Maps Google place type strings to our niche vocabulary
const TYPE_TO_NICHE: Record<string, string> = {
  dentist: 'dental',
  dental_clinic: 'dental',
  dental_laboratory: 'dental',
  beauty_salon: 'medspa',
  spa: 'medspa',
  medical_spa: 'medspa',
  skin_care_clinic: 'medspa',
  lawyer: 'legal',
  law_firm: 'legal',
  legal_services: 'legal',
  attorney_at_law: 'legal',
  gym: 'fitness',
  fitness_center: 'fitness',
  yoga_studio: 'fitness',
  pilates_studio: 'fitness',
  chiropractor: 'chiropractic',
  chiropractic: 'chiropractic',
  veterinary_care: 'veterinary',
  veterinarian: 'veterinary',
  real_estate_agency: 'real_estate',
  real_estate: 'real_estate',
  plumber: 'home_services',
  electrician: 'home_services',
  general_contractor: 'home_services',
  roofing_contractor: 'home_services',
  hvac_contractor: 'home_services',
  house_cleaning_service: 'home_services',
}

function mapTypesToNiche(types: string[]): string | undefined {
  for (const t of types) {
    const niche = TYPE_TO_NICHE[t.toLowerCase()]
    if (niche) return niche
  }
  return undefined
}

// Extract a Place ID from various Google Maps URL formats:
//   https://maps.google.com/maps/place/Name/@lat,lng,zoom/data=...!1s<PLACE_ID>
//   https://www.google.com/maps/place/Name/...
//   After redirect resolution for maps.app.goo.gl short URLs
function extractPlaceId(url: string): string | null {
  // !1s followed by the place ID (ChI...)
  const placeIdMatch = /!1s(ChI[A-Za-z0-9_-]+)/.exec(url)
  if (placeIdMatch) return placeIdMatch[1]

  // /place/<name>/<place_id> form (sometimes appears in URL)
  const placePathMatch = /\/place\/[^/]+\/(ChI[A-Za-z0-9_-]+)/.exec(url)
  if (placePathMatch) return placePathMatch[1]

  return null
}

interface PlacesApiResponse {
  displayName?: { text?: string }
  formattedAddress?: string
  nationalPhoneNumber?: string
  websiteUri?: string
  types?: string[]
  currentOpeningHours?: {
    weekdayDescriptions?: string[]
  }
  regularOpeningHours?: {
    weekdayDescriptions?: string[]
  }
}

async function fetchFromPlacesApi(placeId: string, apiKey: string): Promise<Partial<ExtractedBusinessProfile> & { raw_text?: string }> {
  const fieldMask = [
    'displayName',
    'formattedAddress',
    'nationalPhoneNumber',
    'websiteUri',
    'types',
    'currentOpeningHours',
    'regularOpeningHours',
  ].join(',')

  const res = await fetch(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`,
    {
      headers: {
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': fieldMask,
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    }
  )

  if (!res.ok) {
    throw new Error(`Places API error: HTTP ${res.status}`)
  }

  const data: PlacesApiResponse = await res.json()

  const hoursDescriptions =
    data.currentOpeningHours?.weekdayDescriptions ??
    data.regularOpeningHours?.weekdayDescriptions ??
    []

  const hours: Record<string, string> = {}
  for (const line of hoursDescriptions) {
    const colonIdx = line.indexOf(':')
    if (colonIdx > 0) {
      hours[line.slice(0, colonIdx).trim()] = line.slice(colonIdx + 1).trim()
    }
  }

  return {
    name: data.displayName?.text,
    address: data.formattedAddress,
    phone: data.nationalPhoneNumber,
    website_url: data.websiteUri,
    niche: mapTypesToNiche(data.types ?? []),
    hours: Object.keys(hours).length > 0 ? hours : undefined,
    raw_text: [data.displayName?.text, data.formattedAddress, hoursDescriptions.join(' ')].filter(Boolean).join(' | '),
  }
}

async function fetchFromHtmlFallback(url: string): Promise<Partial<ExtractedBusinessProfile> & { raw_text?: string }> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AI-Receptionist-Bot/1.0)',
        Accept: 'text/html',
      },
    })

    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const html = await res.text()

    // og:title
    const ogTitle = /og:title.*?content=["']([^"']+)["']/i.exec(html)?.[1] ??
      /content=["']([^"']+)["'].*?og:title/i.exec(html)?.[1]

    // og:description
    const ogDesc = /og:description.*?content=["']([^"']+)["']/i.exec(html)?.[1] ??
      /content=["']([^"']+)["'].*?og:description/i.exec(html)?.[1]

    // JSON-LD
    let jsonLd: Record<string, unknown> | null = null
    const ldRe = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
    let m
    while ((m = ldRe.exec(html)) !== null) {
      try {
        const d = JSON.parse(m[1])
        if (d?.['@type']) { jsonLd = d; break }
      } catch { /* skip */ }
    }

    const name = ogTitle ?? (typeof jsonLd?.['name'] === 'string' ? jsonLd['name'] : undefined)
    const description = ogDesc ?? (typeof jsonLd?.['description'] === 'string' ? jsonLd['description'] : undefined)
    const phone = typeof jsonLd?.['telephone'] === 'string' ? jsonLd['telephone'] : undefined
    const types = Array.isArray(jsonLd?.['@type']) ? jsonLd['@type'] : (typeof jsonLd?.['@type'] === 'string' ? [jsonLd['@type']] : [])
    const niche = mapTypesToNiche(types as string[])

    return {
      name,
      description,
      phone,
      niche,
      raw_text: [name, description].filter(Boolean).join(' | '),
    }
  } finally {
    clearTimeout(timeout)
  }
}

export async function extractFromGoogleMaps(url: string): Promise<ExtractionResult> {
  const errors: string[] = []

  // Resolve short URLs (maps.app.goo.gl) to get the actual URL with Place ID
  let resolvedUrl = url
  if (url.includes('maps.app.goo.gl') || url.includes('goo.gl')) {
    try {
      const res = await fetch(url, {
        method: 'HEAD',
        redirect: 'follow',
        signal: AbortSignal.timeout(5_000),
      })
      resolvedUrl = res.url
    } catch {
      // Ignore redirect failures — try extraction anyway
    }
  }

  const placeId = extractPlaceId(resolvedUrl)
  const apiKey = process.env.GOOGLE_PLACES_API_KEY // Read inside function for vi.stubEnv()

  let extracted: Partial<ExtractedBusinessProfile> & { raw_text?: string } = {}
  let confidence: 'high' | 'medium' | 'low' = 'medium'

  if (placeId && apiKey) {
    try {
      extracted = await fetchFromPlacesApi(placeId, apiKey)
      confidence = 'high'
    } catch (err) {
      errors.push(`Places API failed: ${err instanceof Error ? err.message : 'unknown'}`)
      // Fall through to HTML fallback
    }
  }

  if (!extracted.name) {
    try {
      const html = await fetchFromHtmlFallback(resolvedUrl)
      extracted = { ...html, ...extracted } // API data takes precedence
      confidence = extracted.name ? 'medium' : 'low'
    } catch (err) {
      errors.push(`HTML fallback failed: ${err instanceof Error ? err.message : 'unknown'}`)
    }
  }

  const { raw_text, ...profile } = extracted

  return {
    profile: {
      ...profile,
      errors,
      confidence,
      source_platform: 'google_maps',
    },
    raw_text,
  }
}
