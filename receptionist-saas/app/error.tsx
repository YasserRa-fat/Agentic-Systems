'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log to error monitoring in production
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center bg-[var(--bg)]">
      <div className="max-w-md">
        <p className="text-5xl mb-6">⚠️</p>
        <h1 className="text-2xl font-bold text-[var(--fg)] mb-3">
          Something went wrong
        </h1>
        <p className="text-[var(--muted)] mb-8 leading-relaxed">
          We hit an unexpected error on our end. Your conversation and leads are safe.
          If this keeps happening, let us know.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={reset}>Try again</Button>
          <Button asChild variant="outline">
            <Link href="/">Go home</Link>
          </Button>
        </div>
        {error.digest && (
          <p className="text-xs text-[var(--muted)] mt-6 font-mono">
            Error ID: {error.digest}
          </p>
        )}
      </div>
    </div>
  )
}
