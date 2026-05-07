import Link from 'next/link'
import { Button } from '@/components/ui/button'

// Server component — reads auth state and renders appropriate nav
export function Navigation() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-[var(--card-border)] bg-[var(--bg)]/80 backdrop-blur-md">
      <nav
        className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between"
        aria-label="Main navigation"
      >
        <Link
          href="/"
          className="font-bold text-lg tracking-tight text-[var(--fg)] hover:text-[var(--accent)] transition-colors"
        >
          Receptionist<span className="text-[var(--accent)]">AI</span>
        </Link>

        <div className="hidden md:flex items-center gap-6 text-sm text-[var(--muted)]">
          <Link href="/demo" className="hover:text-[var(--fg)] transition-colors">
            See a demo
          </Link>
          <Link href="/pricing" className="hover:text-[var(--fg)] transition-colors">
            Pricing
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/admin" className="hidden md:block text-sm text-[var(--muted)] hover:text-[var(--fg)] transition-colors">
            Sign in
          </Link>
          <Button asChild size="sm">
            <Link href="/onboard">Get started</Link>
          </Button>
        </div>
      </nav>
    </header>
  )
}
