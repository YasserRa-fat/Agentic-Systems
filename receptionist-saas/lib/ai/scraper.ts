// Server-side website content extractor.
// Security-first: blocks SSRF attempts by rejecting private/reserved IPs.
// No external dependencies — plain fetch + regex. Fast, lightweight, portable.

import type { ScrapedContent } from '@/types/ai'

// Private and reserved IP ranges that must never be fetched
const BLOCKED_IP_PATTERNS = [
  /^127\./,           // loopback
  /^10\./,            // Class A private
  /^172\.(1[6-9]|2\d|3[01])\./,  // Class B private
  /^192\.168\./,      // Class C private
  /^169\.254\./,      // link-local (AWS metadata endpoint!)
  /^::1$/,            // IPv6 loopback
  /^fc00:/i,          // IPv6 private
  /^fe80:/i,          // IPv6 link-local
  /^0\./,             // This network
  /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./,  // CGNAT
]

export function isBlockedHostname(hostname: string): boolean {
  // Block raw IP addresses that are in private ranges
  for (const pattern of BLOCKED_IP_PATTERNS) {
    if (pattern.test(hostname)) return true
  }

  // Block localhost variations
  if (hostname === 'localhost' || hostname.endsWith('.local')) return true

  return false
}

// Extract meaningful text from raw HTML using regex.
// Deliberately avoids heavy deps (jsdom, cheerio) for a leaner bundle.
function extractTextFromHtml(html: string): ScrapedContent {
  // Strip scripts, styles, and nav/footer noise first
  const cleaned = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<nav\b[^<]*(?:(?!<\/nav>)<[^<]*)*<\/nav>/gi, '')
    .replace(/<footer\b[^<]*(?:(?!<\/footer>)<[^<]*)*<\/footer>/gi, '')
    .replace(/<header\b[^<]*(?:(?!<\/header>)<[^<]*)*<\/header>/gi, '')

  // Extract headings as potential taglines/service names
  const headings: string[] = []
  const headingRegex = /<h[1-3][^>]*>([^<]+)<\/h[1-3]>/gi
  let match
  while ((match = headingRegex.exec(cleaned)) !== null) {
    const text = match[1].trim()
    if (text.length > 3 && text.length < 200) headings.push(text)
  }

  // Extract paragraph text
  const paragraphs: string[] = []
  const paraRegex = /<p[^>]*>([^<]{20,})<\/p>/gi
  while ((match = paraRegex.exec(cleaned)) !== null) {
    const text = decodeHtmlEntities(match[1].trim())
    if (text.length > 20) paragraphs.push(text)
  }

  // Extract list items (often services, features)
  const listItems: string[] = []
  const liRegex = /<li[^>]*>([^<]{10,})<\/li>/gi
  while ((match = liRegex.exec(cleaned)) !== null) {
    const text = decodeHtmlEntities(match[1].trim())
    if (text.length > 10 && text.length < 300) listItems.push(text)
  }

  // Extract phone numbers for contact info
  const phoneMatch = html.match(/\b(\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/)
  const phone = phoneMatch ? phoneMatch[0] : ''

  // Extract email addresses
  const emailMatch = html.match(/\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}\b/)
  const email = emailMatch ? emailMatch[0] : ''

  // Build about text from first 3-4 paragraphs
  const about_text = paragraphs
    .filter((p) => p.length > 50)
    .slice(0, 4)
    .join(' ')
    .slice(0, 1500)

  // Services = list items that look like service descriptions
  const services = listItems
    .filter((item) => item.length < 150)
    .slice(0, 15)

  // Raw text = everything for AI to work with
  const allText = [headings.join(' '), about_text, listItems.join(' ')]
    .join('\n')
    .replace(/\s+/g, ' ')
    .trim()

  return {
    services,
    taglines: headings.slice(0, 5),
    about_text,
    contact_info: [phone, email].filter(Boolean).join(' | '),
    raw_text: allText.slice(0, 5000), // cap to avoid blowing the prompt
  }
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export async function scrapeWebsite(url: string): Promise<ScrapedContent> {
  // Parse and validate the URL before making any network request
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    throw new Error(`Invalid URL: ${url}`)
  }

  // Only allow HTTP/HTTPS — block file://, data://, javascript://, etc.
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error(`Unsupported protocol: ${parsed.protocol}`)
  }

  // SSRF guard: reject private/reserved hostnames
  if (isBlockedHostname(parsed.hostname)) {
    throw new Error(`Blocked hostname: ${parsed.hostname}`)
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 10_000) // 10s timeout

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AI-Receptionist-Bot/1.0)',
        Accept: 'text/html',
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} from ${url}`)
    }

    const contentType = response.headers.get('content-type') ?? ''
    if (!contentType.includes('text/html')) {
      throw new Error(`Non-HTML content type: ${contentType}`)
    }

    const html = await response.text()
    return extractTextFromHtml(html)
  } finally {
    clearTimeout(timeout)
  }
}

// Returns an empty ScrapedContent so callers don't need to handle null
export function emptyScrapedContent(): ScrapedContent {
  return {
    services: [],
    taglines: [],
    about_text: '',
    contact_info: '',
    raw_text: '',
  }
}
