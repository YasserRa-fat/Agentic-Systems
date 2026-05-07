export interface ExtractedBusinessProfile {
  name?: string
  niche?: string
  description?: string
  phone?: string
  address?: string
  website_url?: string
  services?: string[]
  hours?: Record<string, string>
  errors: string[]
  confidence: 'high' | 'medium' | 'low'
  source_platform: 'google_maps' | 'facebook' | 'instagram' | 'website'
}

export interface ExtractionResult {
  profile: ExtractedBusinessProfile
  raw_text?: string
}
