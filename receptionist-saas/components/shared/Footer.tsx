import Link from 'next/link'

export function Footer() {
  return (
    <footer className="border-t border-[var(--card-border)] py-8 mt-auto">
      <div className="mx-auto max-w-6xl px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-[var(--muted)]">
        <p>
          &copy; {new Date().getFullYear()} ReceptionistAI. All rights reserved.
        </p>
        <div className="flex items-center gap-6">
          <Link href="/pricing" className="hover:text-[var(--fg)] transition-colors">
            Pricing
          </Link>
          <Link href="/demo" className="hover:text-[var(--fg)] transition-colors">
            Demo
          </Link>
          <Link href="/onboard" className="hover:text-[var(--fg)] transition-colors">
            Get started
          </Link>
        </div>
      </div>
    </footer>
  )
}
