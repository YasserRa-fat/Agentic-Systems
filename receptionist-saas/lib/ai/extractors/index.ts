// Extraction router — the single entry point for all URL-based extraction.
//
// SSRF guard lives here and runs BEFORE any fetch is delegated to an extractor.
// Individual extractors do NOT validate URLs; they trust this module to gate access.

import { isBlockedHostname } from '@/lib/ai/scraper'
import { extractFromGoogleMaps } from './google-maps'
import { extractFromFacebook } from './facebook'
import { extractFromInstagram } from './instagram'
import { extractFromWebsite } from './website'
import type { ExtractionResult } from './types'

export type { ExtractedBusinessProfile, ExtractionResult } from './types'

// Detect which platform a URL belongs to (case-insensitive)
export type Platform = 'google_maps' | 'facebook' | 'instagram' | 'website'

export function detectPlatform(url: string): Platform {
  try {
    const { hostname, pathname } = new URL(url)
    const host = hostname.toLowerCase()

    if (
      host === 'maps.google.com' ||
      host === 'www.maps.google.com' ||
      (host.includes('google.com') && pathname.startsWith('/maps')) ||
      host === 'maps.app.goo.gl' ||
      host === 'goo.gl'
    ) {
      return 'google_maps'
    }

    if (host === 'facebook.com' || host === 'www.facebook.com' || host === 'fb.com' || host === 'www.fb.com') {
      return 'facebook'
    }

    if (host === 'instagram.com' || host === 'www.instagram.com') {
      return 'instagram'
    }

    return 'website'
  } catch {
    return 'website'
  }
}

export async function extractFromUrl(url: string): Promise<ExtractionResult> {
  // 1. Parse and validate URL
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return {
      profile: {
        errors: [`Invalid URL: ${url}`],
        confidence: 'low',
        source_platform: 'website',
      },
    }
  }

  // 2. Protocol guard
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return {
      profile: {
        errors: [`Unsupported protocol: ${parsed.protocol}`],
        confidence: 'low',
        source_platform: 'website',
      },
    }
  }

  // 3. SSRF guard — blocks private IPs, localhost, link-local, etc.
  if (isBlockedHostname(parsed.hostname)) {
    return {
      profile: {
        errors: [`Blocked hostname: ${parsed.hostname}`],
        confidence: 'low',
        source_platform: 'website',
      },
    }
  }

  // 4. Route to appropriate extractor
  const platform = detectPlatform(url)

  switch (platform) {
    case 'google_maps':
      return extractFromGoogleMaps(url)
    case 'facebook':
      return extractFromFacebook(url)
    case 'instagram':
      return extractFromInstagram(url)
    default:
      return extractFromWebsite(url)
  }
}
