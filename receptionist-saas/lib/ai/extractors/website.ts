// Generic website extractor.
// Fetches the target page once and extracts structured fields
// (title, og:*, meta description, phone, services, hours) via regex.
// The SSRF guard runs in index.ts before this is called.

import type { ExtractionResult } from './types'

const FETCH_TIMEOUT_MS = 10_000

// Common phone number patterns
const PHONE_RE = /\b(\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/

// US/CA street address pattern (rough heuristic)
const ADDRESS_RE = /\d{1,5}\s[\w\s]{3,40},\s[\w\s]{2,30},\s[A-Z]{2}\s\d{5}/

// Hours pattern: "Mon - Fri: 9am - 5pm", "Monday–Friday 9:00 AM – 5:00 PM", etc.
const HOURS_DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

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

function extractTitle(html: string): string | undefined {
  return /<title[^>]*>([^<]{2,200})<\/title>/i.exec(html)?.[1]?.trim()
}

function extractJsonLd(html: string): Record<string, unknown> | null {
  const re = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  let match
  while ((match = re.exec(html)) !== null) {
    try {
      const data = JSON.parse(match[1])
      if (data['@type'] && /business|local|store|service|organization/i.test(data['@type'])) {
        return data
      }
    } catch {
      // skip malformed JSON
    }
  }
  return null
}

function extractServices(html: string): string[] {
  const cleaned = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')

  const items: string[] = []
  const liRe = /<li[^>]*>([^<]{10,150})<\/li>/gi
  let m
  while ((m = liRe.exec(cleaned)) !== null) {
    const text = m[1].replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').trim()
    if (text.length >= 10) items.push(text)
  }
  return items.slice(0, 15)
}

function extractHours(html: string, jsonLd: Record<string, unknown> | null): Record<string, string> {
  const hours: Record<string, string> = {}

  // Try JSON-LD openingHoursSpecification or openingHours first
  if (jsonLd) {
    const oh = jsonLd['openingHours']
    if (Array.isArray(oh)) {
      for (const entry of oh as string[]) {
        // Format: "Mo-Fr 09:00-17:00"
        hours[entry.slice(0, 5)] = entry.slice(6)
      }
      return hours
    }
  }

  // Fallback: scan plain text for day + time patterns
  const text = html.replace(/<[^>]+>/g, ' ')
  const lines = text.split(/[\n\r|]+/)
  for (const line of lines) {
    const lower = line.toLowerCase()
    const hasDay = HOURS_DAYS.some((d) => lower.includes(d))
    const hasTime = /\d{1,2}(?::\d{2})?\s*(?:am|pm)/i.test(line)
    if (hasDay && hasTime) {
      const clean = line.replace(/\s+/g, ' ').trim().slice(0, 80)
      if (clean.length > 5) {
        // Use the day mention as key
        const dayMatch = HOURS_DAYS.find((d) => lower.includes(d))
        if (dayMatch) hours[dayMatch] = clean
      }
    }
  }
  return hours
}

export async function extractFromWebsite(url: string): Promise<ExtractionResult> {
  const errors: string[] = []

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

  let html = ''
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AI-Receptionist-Bot/1.0)',
        Accept: 'text/html',
      },
    })
    if (!res.ok) {
      errors.push(`HTTP ${res.status} from ${url}`)
    } else {
      const ct = res.headers.get('content-type') ?? ''
      if (!ct.includes('text/html')) {
        errors.push(`Non-HTML response (${ct})`)
      } else {
        html = await res.text()
      }
    }
  } catch (err) {
    errors.push(err instanceof Error ? err.message : 'Fetch failed')
  } finally {
    clearTimeout(timeout)
  }

  if (!html) {
    return {
      profile: {
        errors,
        confidence: 'low',
        source_platform: 'website',
      },
    }
  }

  const jsonLd = extractJsonLd(html)

  // Name: og:site_name > JSON-LD name > <title> (strip " | Tagline" suffixes)
  const rawTitle = extractTitle(html)
  const cleanTitle = rawTitle?.split(/\s*[|\-–—]\s*/)[0]?.trim()
  const name =
    extractMeta(html, 'og:site_name') ??
    (typeof jsonLd?.['name'] === 'string' ? jsonLd['name'] : undefined) ??
    cleanTitle

  // Description
  const description =
    extractMeta(html, 'og:description') ??
    extractMeta(html, 'description') ??
    (typeof jsonLd?.['description'] === 'string' ? jsonLd['description'] : undefined)

  // Phone
  const jsonLdPhone = typeof jsonLd?.['telephone'] === 'string' ? jsonLd['telephone'] : undefined
  const htmlPhone = PHONE_RE.exec(html)?.[0]
  const phone = jsonLdPhone ?? htmlPhone

  // Address
  const addr = jsonLd?.['address']
  let address: string | undefined
  if (addr && typeof addr === 'object') {
    const a = addr as Record<string, unknown>
    const parts = [a['streetAddress'], a['addressLocality'], a['addressRegion'], a['postalCode']]
      .filter(Boolean)
      .join(', ')
    address = parts || undefined
  }
  address = address ?? ADDRESS_RE.exec(html)?.[0]

  // Website
  const website_url = typeof jsonLd?.['url'] === 'string' ? jsonLd['url'] : url

  // Services
  const services = extractServices(html)

  // Hours
  const hours = extractHours(html, jsonLd)

  // Raw text for AI enrichment
  const rawText = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 5000)

  const filledFields = [name, description, phone, address, services.length].filter(Boolean).length
  const confidence = filledFields >= 4 ? 'medium' : 'low'

  return {
    profile: {
      name,
      description,
      phone,
      address,
      website_url,
      services: services.length > 0 ? services : undefined,
      hours: Object.keys(hours).length > 0 ? hours : undefined,
      errors,
      confidence: confidence as 'medium' | 'low',
      source_platform: 'website',
    },
    raw_text: rawText,
  }
}
