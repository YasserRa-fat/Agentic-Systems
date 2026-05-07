import Link from 'next/link'
import { Navigation } from '@/components/shared/Navigation'
import { Footer } from '@/components/shared/Footer'
import { PricingCard } from '@/components/marketing/PricingCard'
import { NicheTag } from '@/components/marketing/NicheTag'
import { Button } from '@/components/ui/button'
import { ArrowRight, Zap, Clock, Brain, BarChart3 } from 'lucide-react'

export default function LandingPage() {
  return (
    <>
      <Navigation />
      <main className="flex-1 pt-16">
        {/* ── Hero ── */}
        <section className="relative px-4 pt-24 pb-20 md:pt-32 md:pb-28 text-center overflow-hidden">
          <div
            className="absolute inset-0 -z-10 opacity-20 dark:opacity-10"
            style={{
              background: 'radial-gradient(ellipse 80% 50% at 50% -20%, var(--accent), transparent)',
            }}
          />

          <div className="mx-auto max-w-4xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--card-border)] bg-[var(--muted-bg)] px-4 py-1.5 text-sm text-[var(--muted)] mb-8">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Used by 150+ service businesses
            </div>

            <h1 className="text-4xl md:text-6xl font-bold text-[var(--fg)] leading-tight tracking-tight mb-6">
              Every missed call is{' '}
              <span className="text-[var(--accent)]">a missed client</span>
            </h1>

            <p className="text-lg md:text-xl text-[var(--muted)] max-w-2xl mx-auto leading-relaxed mb-10">
              Give your business a 24/7 AI receptionist that captures leads, answers questions, and books appointments.
              Set up in 10 minutes. Unique to your business — not a generic chatbot.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button asChild size="lg">
                <Link href="/onboard">
                  Get your AI receptionist
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/demo">See it live first</Link>
              </Button>
            </div>

            <p className="text-xs text-[var(--muted)] mt-4">
              No credit card required to start. Setup takes ~10 minutes.
            </p>
          </div>
        </section>

        {/* ── Niche bar ── */}
        <section className="border-y border-[var(--card-border)] py-6 px-4">
          <div className="mx-auto max-w-4xl">
            <p className="text-center text-xs text-[var(--muted)] uppercase tracking-widest mb-4">
              Works for any service business
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {['dental', 'medspa', 'legal', 'home_services', 'fitness', 'chiropractic', 'veterinary', 'real_estate'].map(
                (niche) => <NicheTag key={niche} niche={niche} />
              )}
            </div>
          </div>
        </section>

        {/* ── Features ── */}
        <section className="px-4 py-20">
          <div className="mx-auto max-w-5xl">
            <div className="text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-bold text-[var(--fg)] mb-4">
                Not a chatbot. A receptionist.
              </h2>
              <p className="text-[var(--muted)] max-w-xl mx-auto">
                Your AI actually knows your business — services, hours, pricing, FAQs — because we built it from your real information.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {[
                {
                  icon: <Clock className="h-5 w-5" />,
                  title: '24/7, no days off',
                  body: 'Captures leads at 2am on a Sunday. Responds in under a second. Never puts a client on hold or sends them to voicemail.',
                },
                {
                  icon: <Brain className="h-5 w-5" />,
                  title: 'Knows your actual business',
                  body: 'We scrape your website and use AI to build a knowledge base unique to you. Every answer reflects your real services and tone.',
                },
                {
                  icon: <Zap className="h-5 w-5" />,
                  title: 'Live in 10 minutes',
                  body: 'Fill out a short form. Our AI builds your receptionist. You get an embed code. Paste it on your site and you\'re live.',
                },
                {
                  icon: <BarChart3 className="h-5 w-5" />,
                  title: 'Real leads, not just chat logs',
                  body: 'Every conversation that shows intent gets captured as a lead. Name, email, phone — routed to your inbox.',
                },
              ].map((f) => (
                <div
                  key={f.title}
                  className="rounded-[var(--radius)] border border-[var(--card-border)] bg-[var(--card-bg)] p-6"
                >
                  <div className="w-10 h-10 rounded-[var(--radius-sm)] bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center mb-4">
                    {f.icon}
                  </div>
                  <h3 className="font-semibold text-[var(--fg)] mb-2">{f.title}</h3>
                  <p className="text-sm text-[var(--muted)] leading-relaxed">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Demo CTA ── */}
        <section className="px-4 py-20 bg-[var(--muted-bg)]">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-4">
              See it in action
            </h2>
            <p className="text-[var(--muted)] mb-8 max-w-lg mx-auto">
              Try the live demo — pick a business type and chat with a real AI receptionist running on our platform.
            </p>
            <Button asChild size="lg">
              <Link href="/demo">
                Try the live demo
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>

        {/* ── Pricing teaser ── */}
        <section className="px-4 py-20">
          <div className="mx-auto max-w-5xl">
            <div className="text-center mb-14">
              <h2 className="text-3xl font-bold text-[var(--fg)] mb-4">
                Transparent pricing
              </h2>
              <p className="text-[var(--muted)]">One-time setup, then a flat monthly. No per-seat, no usage surprises.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <PricingCard
                name="Starter"
                setupFee="$399"
                monthlyPrice="$149"
                description="Perfect for a single-location business just getting started."
                features={[
                  '1 AI receptionist',
                  'Unlimited conversations',
                  'Lead capture + email alerts',
                  'Calendly booking integration',
                  'Basic analytics dashboard',
                  'Email support',
                ]}
                ctaLabel="Start for $149/mo"
              />
              <PricingCard
                name="Growth"
                setupFee="$599"
                monthlyPrice="$249"
                description="For businesses ready to turn their AI into a growth engine."
                features={[
                  '3 AI receptionists',
                  'Priority model routing',
                  'Full lead pipeline CRM',
                  'Custom bot personality',
                  'Advanced analytics',
                  'Monthly knowledge refresh',
                  'Priority support',
                ]}
                isPopular
                ctaLabel="Start for $249/mo"
              />
              <PricingCard
                name="Agency"
                setupFee="$799"
                monthlyPrice="$299"
                description="Manage multiple clients from a single white-labeled dashboard."
                features={[
                  'Unlimited AI receptionists',
                  'White-label dashboard',
                  'Client management portal',
                  'API access',
                  'Custom integrations',
                  'Dedicated support line',
                  'SLA guarantee',
                ]}
                ctaLabel="Talk to us"
                ctaHref="/onboard"
              />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
