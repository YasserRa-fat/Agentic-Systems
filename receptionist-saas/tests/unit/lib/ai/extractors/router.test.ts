import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock all individual extractors so router tests stay isolated
vi.mock('@/lib/ai/extractors/google-maps', () => ({
  extractFromGoogleMaps: vi.fn().mockResolvedValue({ profile: { source_platform: 'google_maps', confidence: 'high', errors: [] } }),
}))
vi.mock('@/lib/ai/extractors/facebook', () => ({
  extractFromFacebook: vi.fn().mockResolvedValue({ profile: { source_platform: 'facebook', confidence: 'medium', errors: [] } }),
}))
vi.mock('@/lib/ai/extractors/instagram', () => ({
  extractFromInstagram: vi.fn().mockResolvedValue({ profile: { source_platform: 'instagram', confidence: 'low', errors: [] } }),
}))
vi.mock('@/lib/ai/extractors/website', () => ({
  extractFromWebsite: vi.fn().mockResolvedValue({ profile: { source_platform: 'website', confidence: 'medium', errors: [] } }),
}))

import { extractFromUrl, detectPlatform } from '@/lib/ai/extractors'
import { extractFromGoogleMaps } from '@/lib/ai/extractors/google-maps'
import { extractFromFacebook } from '@/lib/ai/extractors/facebook'
import { extractFromInstagram } from '@/lib/ai/extractors/instagram'
import { extractFromWebsite } from '@/lib/ai/extractors/website'

beforeEach(() => {
  vi.clearAllMocks()
})

describe('detectPlatform', () => {
  it('detects Google Maps from maps.google.com', () => {
    expect(detectPlatform('https://maps.google.com/maps/place/Test/@1,2,3z')).toBe('google_maps')
  })

  it('detects Google Maps from google.com/maps path', () => {
    expect(detectPlatform('https://www.google.com/maps/place/Test/@1,2,3z')).toBe('google_maps')
  })

  it('detects Google Maps from maps.app.goo.gl short URL', () => {
    expect(detectPlatform('https://maps.app.goo.gl/abc123')).toBe('google_maps')
  })

  it('detects Facebook from facebook.com', () => {
    expect(detectPlatform('https://www.facebook.com/mybusiness')).toBe('facebook')
  })

  it('detects Facebook from fb.com', () => {
    expect(detectPlatform('https://fb.com/mybusiness')).toBe('facebook')
  })

  it('detects Instagram from instagram.com', () => {
    expect(detectPlatform('https://www.instagram.com/mybusiness/')).toBe('instagram')
  })

  it('falls back to website for generic URLs', () => {
    expect(detectPlatform('https://brightsmile dental.com')).toBe('website')
    expect(detectPlatform('https://example.com/about')).toBe('website')
  })
})

describe('extractFromUrl SSRF protection', () => {
  it('blocks private IP 192.168.x.x', async () => {
    const result = await extractFromUrl('http://192.168.1.1/page')
    expect(result.profile.errors).toContain('Blocked hostname: 192.168.1.1')
    expect(result.profile.confidence).toBe('low')
  })

  it('blocks loopback 127.0.0.1', async () => {
    const result = await extractFromUrl('http://127.0.0.1:3000/')
    expect(result.profile.errors).toContain('Blocked hostname: 127.0.0.1')
  })

  it('blocks Class A private 10.x.x.x', async () => {
    const result = await extractFromUrl('http://10.0.0.1/')
    expect(result.profile.errors).toContain('Blocked hostname: 10.0.0.1')
  })

  it('blocks link-local 169.254.x.x (AWS metadata endpoint)', async () => {
    const result = await extractFromUrl('http://169.254.169.254/latest/meta-data/')
    expect(result.profile.errors).toContain('Blocked hostname: 169.254.169.254')
  })

  it('blocks localhost', async () => {
    const result = await extractFromUrl('http://localhost/admin')
    expect(result.profile.errors).toContain('Blocked hostname: localhost')
  })

  it('returns error for invalid URL', async () => {
    const result = await extractFromUrl('not-a-url')
    expect(result.profile.errors.length).toBeGreaterThan(0)
  })

  it('blocks non-http protocols', async () => {
    const result = await extractFromUrl('file:///etc/passwd')
    expect(result.profile.errors.length).toBeGreaterThan(0)
  })
})

describe('extractFromUrl routing', () => {
  it('routes Google Maps URLs to google-maps extractor', async () => {
    await extractFromUrl('https://maps.google.com/maps/place/Test/@1,2,3z')
    expect(extractFromGoogleMaps).toHaveBeenCalledOnce()
    expect(extractFromFacebook).not.toHaveBeenCalled()
    expect(extractFromWebsite).not.toHaveBeenCalled()
  })

  it('routes Facebook URLs to facebook extractor', async () => {
    await extractFromUrl('https://www.facebook.com/mybusiness')
    expect(extractFromFacebook).toHaveBeenCalledOnce()
    expect(extractFromGoogleMaps).not.toHaveBeenCalled()
  })

  it('routes Instagram URLs to instagram extractor', async () => {
    await extractFromUrl('https://www.instagram.com/mybusiness/')
    expect(extractFromInstagram).toHaveBeenCalledOnce()
    expect(extractFromFacebook).not.toHaveBeenCalled()
  })

  it('routes generic URLs to website extractor', async () => {
    await extractFromUrl('https://example.com/')
    expect(extractFromWebsite).toHaveBeenCalledOnce()
    expect(extractFromGoogleMaps).not.toHaveBeenCalled()
  })

  it('does not call any extractor for blocked IPs', async () => {
    await extractFromUrl('http://192.168.1.1/')
    expect(extractFromGoogleMaps).not.toHaveBeenCalled()
    expect(extractFromFacebook).not.toHaveBeenCalled()
    expect(extractFromInstagram).not.toHaveBeenCalled()
    expect(extractFromWebsite).not.toHaveBeenCalled()
  })
})
