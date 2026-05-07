import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Set up your AI receptionist',
  description:
    'Three short steps and your AI receptionist is live. Powered by your actual business info — not a generic script.',
}

export default function OnboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Minimal header — no nav distraction */}
      <header className="border-b border-[var(--card-border)] px-4 py-4 flex items-center justify-between">
        <Link href="/" className="text-sm font-bold text-[var(--fg)]">
          ReceptionistAI
        </Link>
        <p className="text-xs text-[var(--muted)]">
          Setup takes about 10 minutes
        </p>
      </header>

      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  )
}
