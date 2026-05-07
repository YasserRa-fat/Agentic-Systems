import Link from 'next/link'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface PricingCardProps {
  name: string
  setupFee: string
  monthlyPrice: string
  description: string
  features: string[]
  isPopular?: boolean
  ctaLabel?: string
  ctaHref?: string
}

export function PricingCard({
  name,
  setupFee,
  monthlyPrice,
  description,
  features,
  isPopular = false,
  ctaLabel = 'Get started',
  ctaHref = '/onboard',
}: PricingCardProps) {
  return (
    <div
      className={cn(
        'relative rounded-[var(--radius-lg)] border p-8 flex flex-col',
        isPopular
          ? 'border-[var(--accent)] bg-gradient-to-b from-[var(--accent)]/5 to-transparent shadow-lg shadow-[var(--accent)]/10'
          : 'border-[var(--card-border)] bg-[var(--card-bg)]'
      )}
    >
      {isPopular && (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
          <span className="bg-[var(--accent)] text-white text-xs font-semibold px-3 py-1 rounded-full">
            Most popular
          </span>
        </div>
      )}

      <div className="mb-6">
        <h3 className="text-lg font-bold text-[var(--fg)] mb-1">{name}</h3>
        <p className="text-sm text-[var(--muted)]">{description}</p>
      </div>

      <div className="mb-6">
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold text-[var(--fg)]">{monthlyPrice}</span>
          <span className="text-sm text-[var(--muted)]">/month</span>
        </div>
        <p className="text-xs text-[var(--muted)] mt-1">{setupFee} setup fee</p>
      </div>

      <ul className="space-y-3 mb-8 flex-1">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5 text-sm text-[var(--fg)]">
            <Check className="h-4 w-4 text-[var(--accent)] flex-shrink-0 mt-0.5" />
            {feature}
          </li>
        ))}
      </ul>

      <Button
        asChild
        variant={isPopular ? 'default' : 'outline'}
        className="w-full"
      >
        <Link href={ctaHref}>{ctaLabel}</Link>
      </Button>
    </div>
  )
}
