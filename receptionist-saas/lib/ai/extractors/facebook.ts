// Facebook page extractor.
// Parses public Facebook pages via og: meta tags and JSON-LD LocalBusiness schema.
// No auth required for public pages, though Facebook frequently blocks bots.
// Graceful degradation: returns partial profile on any fetch failure.
//
// The SSRF guard runs in index.ts before this is called.

import type { ExtractionResult } from './types'

const FETCH_TIMEOUT_MS = 10_000

// Maps Facebook page category / JSON-LD @type values to our niche vocabulary
const CATEGORY_TO_NICHE: Record<string, string> = {
  dentist: 'dental',
  'dental office': 'dental',
  'medical spa': 'medspa',
  'day spa': 'medspa',
  spa: 'medspa',
  salon: 'medspa',
  'beauty salon': 'medspa',
  'beauty, cosmetic & personal care': 'medspa',
  lawyer: 'legal',
  'law firm': 'legal',
  attorney: 'legal',
  'legal services': 'legal',
  gym: 'fitness',
  'gym/physical fitness center': 'fitness',
  'yoga studio': 'fitness',
  'personal trainer': 'fitness',
  'health/fitness/gym': 'fitness',
  chiropractor: 'chiropractic',
  'chiropractic office': 'chiropractic',
  veterinarian: 'veterinary',
  'veterinary care': 'veterinary',
  'real estate': 'real_estate',
  'real estate agent': 'real_estate',
  plumber: 'home_services',
  electrician: 'home_services',
  'home improvement': 'home_services',
  contractor: 'home_services',
  'cleaning service': 'home_services',
}

function inferNiche(category: string | undefined, type: string | string[] | undefined): string | undefined {
  const candidates = [
    category?.toLowerCase(),
    ...(Array.isArray(type) ? type.map((t) => t.toLowerCase()) : [typeof type === 'string' ? type.toLowerCase() : '']),
  ].filter(Boolean) as string[]

  for (const c of candidates) {
    for (const [key, niche] of Object.entries(CATEGORY_TO_NICHE)) {
      if (c.includes(key)) return niche
    }
  }
  return undefined
}

function extractMeta(html: string, property: string): string | undefined {
  // Facebook uses property= for og: and name= for others
  const re = new RegExp(
    `<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']+)["']`,
    'i'
  )
  const alt = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${property}["']`,
    'i'
  )
  return (re.exec(html) ?? alt.exec(html))?.[1]?.trim()
}

export async function extractFromFacebook(url: string): Promise<ExtractionResult> {
  const errors: string[] = []

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

  let html = ''
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        // Use a realistic browser UA — Facebook blocks many bot UAs
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    })

    if (!res.ok) {
      errors.push(`HTTP ${res.status} — Facebook may be blocking the request`)
    } else {
      html = await res.text()
    }
  } catch (err) {
    errors.push(
      err instanceof Error
        ? err.message
        : 'Could not reach the Facebook page'
    )
  } finally {
    clearTimeout(timeout)
  }

  if (!html) {
    return {
      profile: {
        errors,
        confidence: 'low',
        source_platform: 'facebook',
      },
    }
  }

  // og:title — format is usually "Business Name | Facebook" or just "Business Name"
  const rawTitle = extractMeta(html, 'og:title')
  const name = rawTitle?.replace(/\s*\|\s*Facebook\s*$/i, '').trim()

  const description = extractMeta(html, 'og:description')

  // Try JSON-LD LocalBusiness schema first
  let phone: string | undefined
  let address: string | undefined
  let niche: string | undefined

  const ldRe = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  let m
  while ((m = ldRe.exec(html)) !== null) {
    try {
      const data = JSON.parse(m[1])
      const type = data?.['@type']
      if (!type) continue

      phone = phone ?? (typeof data['telephone'] === 'string' ? data['telephone'] : undefined)

      const addr = data['address']
      if (addr && typeof addr === 'object') {
        const parts = [
          addr['streetAddress'],
          addr['addressLocality'],
          addr['addressRegion'],
          addr['postalCode'],
        ]
          .filter(Boolean)
          .join(', ')
        address = address ?? (parts || undefined)
      }

      niche = niche ?? inferNiche(undefined, type)
    } catch {
      // skip malformed JSON-LD
    }
  }

  // Fallback: look for phone number in raw HTML
  if (!phone) {
    const phoneMatch = /\b(\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/.exec(html)
    phone = phoneMatch?.[0]
  }

  // Infer niche from og:type or page category in meta
  const ogType = extractMeta(html, 'og:type')
  const pageCategory = extractMeta(html, 'business:contact_data:website')
  if (!niche) {
    niche = inferNiche(ogType, pageCategory)
  }

  const raw_text = [name, description, address].filter(Boolean).join(' | ')
  const filledFields = [name, description, phone, address].filter(Boolean).length
  const confidence = filledFields >= 3 ? 'medium' : 'low'

  return {
    profile: {
      name,
      description,
      phone,
      address,
      niche,
      errors,
      confidence: confidence as 'medium' | 'low',
      source_platform: 'facebook',
    },
    raw_text: raw_text || undefined,
  }
}
