import Link from 'next/link'
import { CostBadge } from './CostBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { NICHE_COLORS, NICHE_DISPLAY } from '@/lib/constants'
import type { BusinessSummary } from '@/types/database'

interface BusinessCardProps {
  business: BusinessSummary
}

const statusBadge: Record<string, { label: string; variant: 'success' | 'warning' | 'destructive' | 'secondary' }> = {
  active: { label: 'Active', variant: 'success' },
  generating: { label: 'Setting up...', variant: 'warning' },
  pending: { label: 'Pending', variant: 'secondary' },
  failed: { label: 'Setup failed', variant: 'destructive' },
  paused: { label: 'Paused', variant: 'secondary' },
}

export function BusinessCard({ business }: BusinessCardProps) {
  const status = statusBadge[business.onboarding_status] ?? statusBadge.pending
  const nicheColor = NICHE_COLORS[business.niche] ?? NICHE_COLORS.other

  return (
    <div className="rounded-[var(--radius)] border border-[var(--card-border)] bg-[var(--card-bg)] p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: nicheColor }}
            />
            <span className="text-xs text-[var(--muted)]">
              {NICHE_DISPLAY[business.niche] ?? business.niche}
            </span>
          </div>
          <h3 className="font-semibold text-[var(--fg)] truncate">{business.name}</h3>
          <p className="text-xs text-[var(--muted)] truncate">{business.owner_email}</p>
        </div>
        <Badge variant={status.variant} className="flex-shrink-0">
          {status.label}
        </Badge>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 text-center">
        <div className="rounded-[var(--radius-sm)] bg-[var(--muted-bg)] py-2">
          <p className="text-lg font-bold text-[var(--fg)] tabular-nums">
            {business.lead_count ?? 0}
          </p>
          <p className="text-xs text-[var(--muted)]">leads</p>
        </div>
        <div className="rounded-[var(--radius-sm)] bg-[var(--muted-bg)] py-2">
          <p className="text-lg font-bold text-[var(--fg)] tabular-nums">
            {business.conversation_count ?? 0}
          </p>
          <p className="text-xs text-[var(--muted)]">chats</p>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <CostBadge
          usedCents={business.monthly_cost_cents ?? 0}
          limitCents={business.monthly_cost_limit_cents}
        />
        <Button asChild variant="ghost" size="sm">
          <Link href={`/admin/business/${business.id}`}>View</Link>
        </Button>
      </div>
    </div>
  )
}
