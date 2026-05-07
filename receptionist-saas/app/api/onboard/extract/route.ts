import { NextRequest } from 'next/server'
import { z } from 'zod'
import { extractFromUrl } from '@/lib/ai/extractors'
import { hashIP } from '@/lib/utils'

const ExtractSchema = z.object({
  url: z.string().url({ message: 'Please enter a valid URL' }),
})

// In-memory rate limit for the extract endpoint (10 requests per IP per hour).
// Serverless-safe: each instance has its own counter, which is acceptable for
// a low-traffic onboarding endpoint. Upgrade path: Upstash Redis.
const extractRateMap = new Map<string, { count: number; windowStart: number }>()
const EXTRACT_RATE_LIMIT = 10
const EXTRACT_WINDOW_MS = 60 * 60 * 1000 // 1 hour

function checkExtractRateLimit(ipHash: string): { allowed: boolean; remaining: number } {
  const now = Date.now()
  const entry = extractRateMap.get(ipHash)

  if (!entry || now - entry.windowStart > EXTRACT_WINDOW_MS) {
    extractRateMap.set(ipHash, { count: 1, windowStart: now })
    return { allowed: true, remaining: EXTRACT_RATE_LIMIT - 1 }
  }

  if (entry.count >= EXTRACT_RATE_LIMIT) {
    return { allowed: false, remaining: 0 }
  }

  entry.count++
  return { allowed: true, remaining: EXTRACT_RATE_LIMIT - entry.count }
}

export async function POST(request: NextRequest) {
  // Rate limit by IP
  const forwarded = request.headers.get('x-forwarded-for')
  const ip = forwarded?.split(',')[0]?.trim() ?? request.headers.get('x-real-ip') ?? 'unknown'
  const ipHash = hashIP(ip)
  const rateLimit = checkExtractRateLimit(ipHash)

  if (!rateLimit.allowed) {
    return Response.json(
      { error: 'Too many extraction requests. Please try again later.' },
      {
        status: 429,
        headers: { 'Retry-After': '3600' },
      }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = ExtractSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.errors[0]?.message ?? 'Invalid URL' },
      { status: 422 }
    )
  }

  // extractFromUrl never throws — errors surface in profile.errors[]
  const result = await extractFromUrl(parsed.data.url)

  return Response.json(result)
}
