import { describe, it, expect } from 'vitest'
import { BusinessBasicsSchema, BusinessServicesSchema, BusinessToneSchema } from '@/lib/validations/business'

describe('BusinessBasicsSchema', () => {
  const valid = {
    name: 'Bright Smile Dental',
    niche: 'dental',
    owner_name: 'Dr. Jane Smith',
    owner_email: 'jane@brightsmile.com',
    website_url: 'https://brightsmile.com',
  }

  it('accepts valid input', () => {
    const result = BusinessBasicsSchema.safeParse(valid)
    expect(result.success).toBe(true)
  })

  it('rejects missing name', () => {
    const result = BusinessBasicsSchema.safeParse({ ...valid, name: '' })
    expect(result.success).toBe(false)
  })

  it('rejects short name', () => {
    const result = BusinessBasicsSchema.safeParse({ ...valid, name: 'A' })
    expect(result.success).toBe(false)
  })

  it('rejects invalid email', () => {
    const result = BusinessBasicsSchema.safeParse({ ...valid, owner_email: 'not-an-email' })
    expect(result.success).toBe(false)
  })

  it('accepts empty website_url (optional)', () => {
    const { website_url: _, ...withoutUrl } = valid
    const result = BusinessBasicsSchema.safeParse(withoutUrl)
    expect(result.success).toBe(true)
  })

  it('rejects private IP in website_url (SSRF prevention)', () => {
    const localUrls = [
      'http://localhost',
      'http://127.0.0.1',
      'http://192.168.1.1',
      'http://10.0.0.1',
      'http://172.16.0.1',
      'http://169.254.169.254',
    ]
    for (const url of localUrls) {
      const result = BusinessBasicsSchema.safeParse({ ...valid, website_url: url })
      expect(result.success, `Expected ${url} to be rejected`).toBe(false)
    }
  })

  it('accepts a public URL', () => {
    const result = BusinessBasicsSchema.safeParse({
      ...valid,
      website_url: 'https://example.com/about',
    })
    expect(result.success).toBe(true)
  })
})

describe('BusinessServicesSchema', () => {
  const valid = {
    services: 'Dental cleanings, whitening, veneers, emergency care',
    hours: 'Mon-Fri 9am-6pm',
    booking_url: 'https://calendly.com/brightsmile',
  }

  it('accepts valid input', () => {
    expect(BusinessServicesSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects services under 10 characters', () => {
    const result = BusinessServicesSchema.safeParse({ ...valid, services: 'Short' })
    expect(result.success).toBe(false)
  })

  it('accepts without hours and booking_url', () => {
    const result = BusinessServicesSchema.safeParse({ services: valid.services })
    expect(result.success).toBe(true)
  })

  it('rejects booking_url with private IP', () => {
    const result = BusinessServicesSchema.safeParse({
      ...valid,
      booking_url: 'http://192.168.0.1/book',
    })
    expect(result.success).toBe(false)
  })
})

describe('BusinessToneSchema', () => {
  it('accepts all valid tones', () => {
    for (const tone of ['professional', 'friendly', 'warm']) {
      expect(BusinessToneSchema.safeParse({ tone }).success).toBe(true)
    }
  })

  it('rejects unknown tone', () => {
    expect(BusinessToneSchema.safeParse({ tone: 'casual' }).success).toBe(false)
  })
})
