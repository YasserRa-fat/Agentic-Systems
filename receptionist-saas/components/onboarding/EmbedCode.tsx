'use client'

import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface EmbedCodeProps {
  slug: string
}

export function EmbedCode({ slug }: EmbedCodeProps) {
  const [copied, setCopied] = useState(false)
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://your-domain.com'

  const iframeCode = `<iframe
  src="${appUrl}/chat/${slug}"
  width="400"
  height="600"
  frameborder="0"
  style="border-radius:12px;box-shadow:0 4px 24px rgba(0,0,0,0.15);"
  allow="clipboard-write"
></iframe>`

  const handleCopy = () => {
    navigator.clipboard.writeText(iframeCode).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className="space-y-3">
      <div className="relative rounded-[var(--radius-sm)] border border-[var(--card-border)] bg-[var(--muted-bg)] overflow-hidden">
        <pre className="text-xs text-[var(--fg)] p-4 overflow-x-auto font-mono leading-relaxed">
          {iframeCode}
        </pre>
        <button
          onClick={handleCopy}
          aria-label="Copy embed code"
          className={cn(
            'absolute top-2 right-2 p-1.5 rounded-[var(--radius-sm)] transition-colors',
            copied
              ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600'
              : 'bg-[var(--card-bg)] text-[var(--muted)] hover:text-[var(--fg)]'
          )}
        >
          {copied ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
      <p className="text-xs text-[var(--muted)]">
        Paste this anywhere on your website — a contact page, landing page, or pop-up.
        Your bot works on any device.
      </p>
    </div>
  )
}
