import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, MessageSquare, Code, Mail } from 'lucide-react'
import { Navigation } from '@/components/shared/Navigation'
import { Footer } from '@/components/shared/Footer'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'You\'re all set',
  description: 'Your AI receptionist is live. Here\'s how to embed it on your website.',
}

export default function ThankYouPage() {
  return (
    <>
      <Navigation />
      <main className="flex-1 pt-16">
        <div className="mx-auto max-w-2xl px-4 py-20">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-3xl mb-6">
              ✓
            </div>
            <h1 className="text-3xl font-bold text-[var(--fg)] mb-3">
              Your AI receptionist is live
            </h1>
            <p className="text-[var(--muted)] max-w-md mx-auto">
              Check your inbox for a welcome email with your embed code.
              You can also grab it directly below.
            </p>
          </div>

          {/* Next steps */}
          <div className="space-y-4 mb-12">
            <h2 className="text-sm font-semibold text-[var(--muted)] uppercase tracking-wider">
              What to do next
            </h2>

            <div className="rounded-[var(--radius)] border border-[var(--card-border)] bg-[var(--card-bg)] divide-y divide-[var(--card-border)]">
              <div className="flex gap-4 p-5">
                <div className="w-9 h-9 rounded-[var(--radius-sm)] bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center flex-shrink-0">
                  <Code className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-medium text-[var(--fg)] text-sm">Embed on your website</p>
                  <p className="text-xs text-[var(--muted)] mt-1 leading-relaxed">
                    Copy the iframe snippet from your onboarding confirmation email and paste it anywhere on your site — a contact page, homepage, or a pop-up widget.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 p-5">
                <div className="w-9 h-9 rounded-[var(--radius-sm)] bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center flex-shrink-0">
                  <MessageSquare className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-medium text-[var(--fg)] text-sm">Test it yourself</p>
                  <p className="text-xs text-[var(--muted)] mt-1 leading-relaxed">
                    Ask your bot about your services, hours, and pricing. If something is off, you can update your knowledge base from the dashboard any time.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 p-5">
                <div className="w-9 h-9 rounded-[var(--radius-sm)] bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center flex-shrink-0">
                  <Mail className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-medium text-[var(--fg)] text-sm">Watch for lead alerts</p>
                  <p className="text-xs text-[var(--muted)] mt-1 leading-relaxed">
                    Every time a visitor shares their contact info, you get an email within seconds — name, email, phone, and a summary of what they were asking about.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick embed tip */}
          <div className="rounded-[var(--radius)] border border-[var(--card-border)] bg-[var(--muted-bg)] p-5 mb-12">
            <p className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mb-2">
              Quick embed for any website
            </p>
            <pre className="text-xs text-[var(--fg)] font-mono leading-relaxed overflow-x-auto">
              {`<iframe
  src="https://your-domain.com/chat/YOUR-SLUG"
  width="400" height="600"
  frameborder="0"
  style="border-radius:12px;box-shadow:0 4px 24px rgba(0,0,0,0.15);"
></iframe>`}
            </pre>
            <p className="text-xs text-[var(--muted)] mt-3">
              Replace <code className="font-mono text-[var(--accent)]">YOUR-SLUG</code> with the slug from your welcome email.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild size="lg">
              <Link href="/admin">
                Go to dashboard
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/demo">See live demo</Link>
            </Button>
          </div>

          <p className="text-xs text-center text-[var(--muted)] mt-8">
            Questions?{' '}
            <a href="mailto:support@receptionistai.com" className="text-[var(--accent)] hover:underline">
              Email us
            </a>{' '}
            and we will reply within a few hours.
          </p>
        </div>
      </main>
      <Footer />
    </>
  )
}
