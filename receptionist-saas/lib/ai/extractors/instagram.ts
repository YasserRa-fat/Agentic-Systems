// Instagram profile extractor.
// Instagram is the least structured source: no address, no phone, no hours.
// We extract the business name from og:title and bio from og:description.
// Niche is inferred from bio keywords.
//
// The SSRF guard runs in index.ts before this is called.

import type { ExtractionResult } from './types'

const FETCH_TIMEOUT_MS = 10_000

// Keywords that suggest a niche when found in an Instagram bio
const NICHE_KEYWORDS: Array<{ keywords: string[]; niche: string }> = [
  { keywords: ['dental', 'dentist', 'orthodont', 'teeth whitening', 'smile'], niche: 'dental' },
  { keywords: ['med spa', 'medspa', 'botox', 'filler', 'laser', 'aesthetics', 'skin care', 'skincare', 'beauty'], niche: 'medspa' },
  { keywords: ['attorney', 'lawyer', 'law firm', 'legal', 'litigation', 'esquire'], niche: 'legal' },
  { keywords: ['gym', 'fitness', 'yoga', 'pilates', 'personal trainer', 'crossfit', 'workout'], niche: 'fitness' },
  { keywords: ['chiropractic', 'chiropractor', 'spine', 'adjustment'], niche: 'chiropractic' },
  { keywords: ['veterinar', 'animal clinic', 'animal hospital', 'vet ', 'pet care'], niche: 'veterinary' },
  { keywords: ['real estate', 'realtor', 'homes for sale', 'property'], niche: 'real_estate' },
  { keywords: ['plumbing', 'electrician', 'hvac', 'roofing', 'contractor', 'cleaning service', 'home repair'], niche: 'home_services' },
]

function inferNicheFromBio(bio: string): string | undefined {
  const lower = bio.toLowerCase()
  for (const { keywords, niche } of NICHE_KEYWORDS) {
    if (keywords.some((kw) => lower.includes(kw))) return niche
  }
  return undefined
}

function extractMeta(html: string, property: string): string | undefined {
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

// Instagram og:title format: "Name (@handle) • Instagram photos and videos"
// or "Name • Instagram"
function parseInstagramTitle(raw: string | undefined): string | undefined {
  if (!raw) return undefined
  // Remove "• Instagram..." suffix
  const withoutSuffix = raw.replace(/\s*[•·]\s*Instagram.*/i, '').trim()
  // Remove "(@handle)" if present
  return withoutSuffix.replace(/\s*\(@[^)]+\)\s*$/, '').trim() || undefined
}

// Try to extract phone number from Instagram bio text
const PHONE_RE = /\b(\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/

export async function extractFromInstagram(url: string): Promise<ExtractionResult> {
  const errors: string[] = []

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

  let html = ''
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    })

    if (!res.ok) {
      errors.push(`HTTP ${res.status} — Instagram may be blocking the request`)
    } else {
      html = await res.text()
    }
  } catch (err) {
    errors.push(
      err instanceof Error ? err.message : 'Could not reach the Instagram profile'
    )
  } finally {
    clearTimeout(timeout)
  }

  if (!html) {
    return {
      profile: {
        errors,
        confidence: 'low',
        source_platform: 'instagram',
      },
    }
  }

  const rawTitle = extractMeta(html, 'og:title')
  const name = parseInstagramTitle(rawTitle)

  // Bio is in og:description
  const bio = extractMeta(html, 'og:description')

  // Try to extract phone from bio
  const phone = bio ? PHONE_RE.exec(bio)?.[0] : undefined

  // Infer niche from bio text
  const niche = bio ? inferNicheFromBio(bio) : undefined

  // Instagram doesn't expose website URL in og tags, but the link in bio
  // might appear as a link tag
  const websiteMatch = /<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i.exec(html)
  const website_url = websiteMatch ? undefined : undefined // canonical is the Instagram URL itself

  const raw_text = [name, bio].filter(Boolean).join(' | ')

  return {
    profile: {
      name,
      description: bio,
      phone,
      niche,
      website_url,
      errors,
      confidence: 'low',
      source_platform: 'instagram',
    },
    raw_text: raw_text || undefined,
  }
}
