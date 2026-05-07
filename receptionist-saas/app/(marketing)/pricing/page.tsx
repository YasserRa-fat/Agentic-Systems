import type { Metadata } from 'next'
import Link from 'next/link'
import { Check, X, ArrowRight } from 'lucide-react'
import { Navigation } from '@/components/shared/Navigation'
import { Footer } from '@/components/shared/Footer'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'Transparent, flat-rate pricing. One setup fee, then a fixed monthly — no per-seat fees, no usage surprises.',
}

const TIERS = [
  {
    name: 'Starter',
    setupFee: '$399',
    monthly: '$149',
    description: 'Perfect for a single-location business just getting started.',
    ctaLabel: 'Start with Starter',
    ctaHref: '/onboard',
    popular: false,
  },
  {
    name: 'Growth',
    setupFee: '$599',
    monthly: '$249',
    description: 'For businesses ready to turn their AI into a growth engine.',
    ctaLabel: 'Start with Growth',
    ctaHref: '/onboard',
    popular: true,
  },
  {
    name: 'Agency',
    setupFee: '$799',
    monthly: '$299',
    description: 'Manage multiple clients from a single white-labeled dashboard.',
    ctaLabel: 'Talk to us',
    ctaHref: '/onboard',
    popular: false,
  },
]

const FEATURES: Array<{
  label: string
  starter: string | boolean
  growth: string | boolean
  agency: string | boolean
}> = [
  {
    label: 'AI receptionists',
    starter: '1',
    growth: '3',
    agency: 'Unlimited',
  },
  {
    label: 'Conversations per month',
    starter: 'Unlimited',
    growth: 'Unlimited',
    agency: 'Unlimited',
  },
  {
    label: 'Lead capture + email alerts',
    starter: true,
    growth: true,
    agency: true,
  },
  {
    label: 'Calendly booking integration',
    starter: true,
    growth: true,
    agency: true,
  },
  {
    label: 'Basic analytics dashboard',
    starter: true,
    growth: true,
    agency: true,
  },
  {
    label: 'Advanced analytics',
    starter: false,
    growth: true,
    agency: true,
  },
  {
    label: 'Full lead pipeline CRM',
    starter: false,
    growth: true,
    agency: true,
  },
  {
    label: 'Custom bot personality',
    starter: false,
    growth: true,
    agency: true,
  },
  {
    label: 'Priority model routing',
    starter: false,
    growth: true,
    agency: true,
  },
  {
    label: 'Monthly knowledge refresh',
    starter: false,
    growth: true,
    agency: true,
  },
  {
    label: 'White-label dashboard',
    starter: false,
    growth: false,
    agency: true,
  },
  {
    label: 'Client management portal',
    starter: false,
    growth: false,
    agency: true,
  },
  {
    label: 'API access',
    starter: false,
    growth: false,
    agency: true,
  },
  {
    label: 'Custom integrations',
    starter: false,
    growth: false,
    agency: true,
  },
  {
    label: 'SLA guarantee',
    starter: false,
    growth: false,
    agency: true,
  },
  {
    label: 'Support',
    starter: 'Email',
    growth: 'Priority',
    agency: 'Dedicated line',
  },
]

function FeatureValue({ value }: { value: string | boolean }) {
  if (typeof value === 'boolean') {
    return value ? (
      <Check className="h-4 w-4 text-[var(--accent)] mx-auto" />
    ) : (
      <X className="h-4 w-4 text-[var(--muted)] mx-auto opacity-40" />
    )
  }
  return <span className="text-sm text-[var(--fg)]">{value}</span>
}

export default function PricingPage() {
  return (
    <>
      <Navigation />
      <main className="flex-1 pt-16">
        {/* Hero */}
        <section className="px-4 pt-20 pb-12 text-center">
          <div className="mx-auto max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold text-[var(--fg)] mb-4">
              Simple, transparent pricing
            </h1>
            <p className="text-lg text-[var(--muted)] max-w-xl mx-auto">
              One setup fee to build your AI receptionist. Then a flat monthly — no per-seat charges,
              no usage limits, no surprises on your invoice.
            </p>
          </div>
        </section>

        {/* Tier cards */}
        <section className="px-4 pb-16">
          <div className="mx-auto max-w-5xl">
            <div className="grid md:grid-cols-3 gap-6">
              {TIERS.map((tier) => (
                <div
                  key={tier.name}
                  className={`relative rounded-[var(--radius-lg)] border p-8 flex flex-col ${
                    tier.popular
                      ? 'border-[var(--accent)] bg-gradient-to-b from-[var(--accent)]/5 to-transparent shadow-lg shadow-[var(--accent)]/10'
                      : 'border-[var(--card-border)] bg-[var(--card-bg)]'
                  }`}
                >
                  {tier.popular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                      <span className="bg-[var(--accent)] text-white text-xs font-semibold px-3 py-1 rounded-full">
                        Most popular
                      </span>
                    </div>
                  )}

                  <div className="mb-6">
                    <h2 className="text-lg font-bold text-[var(--fg)] mb-1">{tier.name}</h2>
                    <p className="text-sm text-[var(--muted)]">{tier.description}</p>
                  </div>

                  <div className="mb-8">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold text-[var(--fg)]">{tier.monthly}</span>
                      <span className="text-sm text-[var(--muted)]">/month</span>
                    </div>
                    <p className="text-xs text-[var(--muted)] mt-1">{tier.setupFee} one-time setup</p>
                  </div>

                  <Button
                    asChild
                    variant={tier.popular ? 'default' : 'outline'}
                    className="w-full mt-auto"
                  >
                    <Link href={tier.ctaHref}>
                      {tier.ctaLabel}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Comparison table */}
        <section className="px-4 pb-20">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-2xl font-bold text-[var(--fg)] mb-8 text-center">
              Full feature comparison
            </h2>

            <div className="rounded-[var(--radius-lg)] border border-[var(--card-border)] overflow-hidden">
              {/* Table header */}
              <div className="grid grid-cols-4 bg-[var(--card-bg)] border-b border-[var(--card-border)]">
                <div className="p-4" />
                {TIERS.map((tier) => (
                  <div key={tier.name} className="p-4 text-center">
                    <p className="font-semibold text-[var(--fg)] text-sm">{tier.name}</p>
                    <p className="text-xs text-[var(--muted)]">{tier.monthly}/mo</p>
                  </div>
                ))}
              </div>

              {/* Feature rows */}
              {FEATURES.map((feature, i) => (
                <div
                  key={feature.label}
                  className={`grid grid-cols-4 border-b border-[var(--card-border)] last:border-0 ${
                    i % 2 === 0 ? 'bg-transparent' : 'bg-[var(--muted-bg)]/30'
                  }`}
                >
                  <div className="p-4 text-sm text-[var(--fg)] flex items-center">
                    {feature.label}
                  </div>
                  <div className="p-4 flex items-center justify-center">
                    <FeatureValue value={feature.starter} />
                  </div>
                  <div className="p-4 flex items-center justify-center">
                    <FeatureValue value={feature.growth} />
                  </div>
                  <div className="p-4 flex items-center justify-center">
                    <FeatureValue value={feature.agency} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="px-4 pb-20 bg-[var(--muted-bg)]">
          <div className="mx-auto max-w-3xl py-16">
            <h2 className="text-2xl font-bold text-[var(--fg)] mb-10 text-center">
              Common questions
            </h2>
            <div className="space-y-8">
              {[
                {
                  q: 'What exactly is the setup fee for?',
                  a: "The setup fee covers everything that makes your bot yours: we scrape your website, feed it through AI to extract your actual services, hours, and tone, generate 20+ custom FAQs, and build a unique bot personality. There's no template — it's all bespoke. This would cost far more if done manually.",
                },
                {
                  q: 'Can I change plans later?',
                  a: 'Yes. Upgrades take effect immediately. Downgrades apply at your next billing date. If you outgrow a plan, just let us know and we will sort it.',
                },
                {
                  q: 'What happens if I hit the monthly limit?',
                  a: 'There is no hard cutoff. When you approach your plan limit we notify you. Your bot keeps working — we just route it to a slightly lower-cost model until your cycle resets.',
                },
                {
                  q: 'Do I need a developer to install it?',
                  a: "No. You get a single line of code — an iframe snippet — to paste onto your website. Anyone who can edit a web page can do it. If your site is on WordPress, Squarespace, Wix, or Webflow, we have a one-paragraph guide for each.",
                },
                {
                  q: 'Is there a free trial?',
                  a: 'We do not offer a trial — but you can try the live demo at /demo before committing to anything. It runs real AI on our platform. If it does not impress you, we do not deserve your money.',
                },
              ].map(({ q, a }) => (
                <div key={q}>
                  <h3 className="font-semibold text-[var(--fg)] mb-2">{q}</h3>
                  <p className="text-sm text-[var(--muted)] leading-relaxed">{a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="px-4 py-20 text-center">
          <div className="mx-auto max-w-2xl">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-4">
              Ready to stop missing leads?
            </h2>
            <p className="text-[var(--muted)] mb-8 max-w-lg mx-auto">
              Setup takes ten minutes. Your bot goes live the same day.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg">
                <Link href="/onboard">
                  Get started
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/demo">See the demo first</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
