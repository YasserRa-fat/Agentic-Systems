import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { createHash } from 'crypto'

// Merge Tailwind classes without conflicts
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Turn "Bright Smile Dental" → "bright-smile-dental"
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// Hash IP address with a daily rotating salt so we can rate-limit without
// storing raw IPs (privacy-preserving, not cryptographically perfect)
export function hashIP(ip: string): string {
  const date = new Date().toISOString().slice(0, 10) // YYYY-MM-DD
  return createHash('sha256').update(`${ip}:${date}`).digest('hex').slice(0, 16)
}

// Format cents to a display string: 1234 → "$12.34"
export function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(cents / 100)
}

// Format a large token count: 1234567 → "1.2M"
export function formatTokens(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`
  return count.toString()
}

// Clamp a number between min and max
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

// Extract plain text from HTML string (server-safe, no DOM)
export function stripHtml(html: string): string {
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

// Rough token estimator: 1 token ≈ 4 characters in English
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4)
}

// YYYY-MM format for cost_log partitioning
export function currentMonthKey(): string {
  return new Date().toISOString().slice(0, 7)
}

// Generate a URL-safe client-side UUID (works in both browser and Node)
export function generateId(): string {
  return crypto.randomUUID()
}
