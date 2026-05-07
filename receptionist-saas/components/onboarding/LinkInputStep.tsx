'use client'

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import type { OnboardingState } from '@/hooks/useOnboarding'

interface Props {
  onSubmit: (url: string) => void
  onSkip: () => void
  state: Pick<OnboardingState, 'isSubmitting' | 'error'>
}

type DetectedPlatform = 'google_maps' | 'facebook' | 'instagram' | 'website' | null

const PLATFORM_HINTS: Record<
  Exclude<DetectedPlatform, null>,
  { label: string; icon: string; color: string }
> = {
  google_maps: { label: 'Google Maps', icon: '📍', color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800' },
  facebook: { label: 'Facebook', icon: '📘', color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800' },
  instagram: { label: 'Instagram', icon: '📷', color: 'text-pink-600 dark:text-pink-400 bg-pink-50 dark:bg-pink-900/20 border-pink-200 dark:border-pink-800' },
  website: { label: 'Website', icon: '🌐', color: 'text-[var(--muted)] bg-[var(--muted-bg)] border-[var(--card-border)]' },
}

function detectPlatform(url: string): DetectedPlatform {
  if (!url || !url.startsWith('http')) return null
  try {
    const { hostname, pathname } = new URL(url)
    const host = hostname.toLowerCase()
    if (
      host === 'maps.google.com' ||
      host === 'maps.app.goo.gl' ||
      host === 'goo.gl' ||
      (host.includes('google.com') && pathname.startsWith('/maps'))
    ) return 'google_maps'
    if (host === 'facebook.com' || host === 'www.facebook.com' || host === 'fb.com') return 'facebook'
    if (host === 'instagram.com' || host === 'www.instagram.com') return 'instagram'
    return 'website'
  } catch {
    return null
  }
}

export function LinkInputStep({ onSubmit, onSkip, state }: Props) {
  const [url, setUrl] = useState('')
  const detected = detectPlatform(url)

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      const trimmed = url.trim()
      if (!trimmed || state.isSubmitting) return
      onSubmit(trimmed)
    },
    [url, state.isSubmitting, onSubmit]
  )

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Input
            type="url"
            placeholder="https://maps.google.com/... or your website URL"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={state.isSubmitting}
            className="h-12 text-base"
            autoFocus
          />

          {/* Platform detection hint */}
          {detected && (
            <div className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium', PLATFORM_HINTS[detected].color)}>
              <span>{PLATFORM_HINTS[detected].icon}</span>
              <span>{PLATFORM_HINTS[detected].label} detected</span>
            </div>
          )}
        </div>

        {/* Error */}
        {state.error && (
          <div className="rounded-[var(--radius-sm)] border border-red-200 dark:border-red-900/40 bg-red-50 dark:bg-red-900/10 px-4 py-3">
            <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
          </div>
        )}

        {/* Loading state */}
        {state.isSubmitting && (
          <div className="rounded-[var(--radius-sm)] border border-[var(--card-border)] bg-[var(--muted-bg)] px-4 py-3 flex items-center gap-3">
            <div className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-bounce"
                  style={{ animationDelay: `${i * 150}ms` }}
                />
              ))}
            </div>
            <p className="text-sm text-[var(--muted)]">Scanning your listing...</p>
          </div>
        )}

        <Button
          type="submit"
          className="w-full"
          disabled={!url.trim() || state.isSubmitting}
        >
          {state.isSubmitting ? 'Scanning...' : 'Auto-fill my info →'}
        </Button>
      </form>

      {/* Platform pills */}
      <div className="space-y-3">
        <p className="text-xs text-[var(--muted)] text-center">We can read from any of these:</p>
        <div className="flex flex-wrap justify-center gap-2">
          {Object.entries(PLATFORM_HINTS).map(([key, { label, icon, color }]) => (
            <span
              key={key}
              className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs', color)}
            >
              {icon} {label}
            </span>
          ))}
        </div>
      </div>

      <div className="text-center">
        <button
          type="button"
          onClick={onSkip}
          className="text-sm text-[var(--muted)] hover:text-[var(--fg)] underline underline-offset-4 transition-colors"
          disabled={state.isSubmitting}
        >
          Set up manually instead
        </button>
      </div>
    </div>
  )
}
