import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getBusinessById } from '@/lib/db/queries/businesses'
import { listLeads } from '@/lib/db/queries/leads'
import { getCostSummaryByBusiness } from '@/lib/db/queries/cost'
import { getConversationsByBusiness } from '@/lib/db/queries/messages'
import { getConversationHistory } from '@/lib/db/queries/messages'
import { getActivePersona } from '@/lib/db/queries/personas'
import { getFaqsByBusiness } from '@/lib/db/queries/faqs'
import { MetricsPanel } from '@/components/admin/MetricsPanel'
import { LeadsTable } from '@/components/admin/LeadsTable'
import { CostBadge } from '@/components/admin/CostBadge'
import { ConversationViewer } from '@/components/admin/ConversationViewer'
import { FAQEditor } from '@/components/onboarding/FAQEditor'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatCurrency } from '@/lib/utils'
import { ArrowLeft, ExternalLink, RefreshCw } from 'lucide-react'

interface PageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const business = await getBusinessById(id)
  return { title: business?.name ?? 'Business' }
}

const STATUS_BADGE: Record<string, { label: string; variant: 'success' | 'warning' | 'destructive' | 'secondary' }> = {
  active: { label: 'Active', variant: 'success' },
  generating: { label: 'Setting up...', variant: 'warning' },
  pending: { label: 'Pending', variant: 'secondary' },
  failed: { label: 'Setup failed', variant: 'destructive' },
  paused: { label: 'Paused', variant: 'secondary' },
}

export default async function BusinessDetailPage({ params }: PageProps) {
  const { id } = await params
  const business = await getBusinessById(id)

  if (!business) notFound()

  const [{ leads, total: leadTotal }, costs, conversations, persona, faqs] = await Promise.all([
    listLeads({ businessId: id, limit: 50 }),
    getCostSummaryByBusiness(id),
    getConversationsByBusiness(id, { limit: 20 }),
    getActivePersona(id),
    getFaqsByBusiness(id),
  ])

  // For the conversation viewer, load messages for each thread
  const threads = await Promise.all(
    conversations.slice(0, 10).map(async (conv) => {
      const messages = await getConversationHistory(conv.session_id, 40)
      return {
        session_id: conv.session_id,
        started_at: conv.started_at,
        message_count: Number(conv.message_count),
        messages,
      }
    })
  )

  const currentMonth = new Date().toISOString().slice(0, 7)
  const thisMonthCost = costs
    .filter((c) => c.month === currentMonth)
    .reduce((sum, c) => sum + Number(c.total_cost_cents), 0)

  const statusInfo = STATUS_BADGE[business.onboarding_status] ?? STATUS_BADGE.pending

  const metrics = [
    { label: 'Total leads', value: leadTotal },
    { label: 'Conversations', value: conversations.length },
    { label: 'Cost this month', value: formatCurrency(thisMonthCost) },
    { label: 'Bot version', value: persona ? `v${persona.version}` : '—' },
  ]

  return (
    <div className="space-y-8">
      {/* Back + header */}
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-[var(--fg)] mb-4 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to dashboard
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-[var(--fg)]">{business.name}</h1>
              <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
            </div>
            <p className="text-sm text-[var(--muted)]">
              {business.niche} · {business.owner_email}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {business.onboarding_status === 'active' && (
              <Button asChild variant="outline" size="sm">
                <Link href={`/chat/${business.slug}`} target="_blank">
                  <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                  View bot
                </Link>
              </Button>
            )}
            <form action={`/api/onboard/generate`} method="POST">
              <input type="hidden" name="business_id" value={business.id} />
              <input type="hidden" name="force_regenerate" value="true" />
              <Button type="submit" variant="outline" size="sm">
                <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                Regenerate KB
              </Button>
            </form>
          </div>
        </div>
      </div>

      {/* Metrics */}
      <MetricsPanel metrics={metrics} />

      {/* Cost + budget */}
      <section>
        <h2 className="font-semibold text-[var(--fg)] mb-3">Budget</h2>
        <div className="rounded-[var(--radius)] border border-[var(--card-border)] bg-[var(--card-bg)] p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-[var(--fg)] font-medium">
              {formatCurrency(thisMonthCost)} used this month
            </p>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Limit: {formatCurrency(business.monthly_cost_limit_cents)}
            </p>
          </div>
          <CostBadge
            usedCents={thisMonthCost}
            limitCents={business.monthly_cost_limit_cents}
          />
        </div>
      </section>

      {/* Bot persona */}
      {persona && (
        <section>
          <h2 className="font-semibold text-[var(--fg)] mb-3">
            Bot persona — <span className="font-normal text-[var(--muted)]">{persona.name}</span>
          </h2>
          <div className="rounded-[var(--radius)] border border-[var(--card-border)] bg-[var(--card-bg)] p-5 space-y-3">
            <div>
              <p className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mb-1">
                Welcome message
              </p>
              <p className="text-sm text-[var(--fg)] italic">
                &ldquo;{persona.welcome_message}&rdquo;
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mb-1">
                Tone
              </p>
              <p className="text-sm text-[var(--fg)] capitalize">{persona.tone}</p>
            </div>
          </div>
        </section>
      )}

      {/* FAQs */}
      {faqs.length > 0 && (
        <section>
          <h2 className="font-semibold text-[var(--fg)] mb-3">
            Knowledge base — {faqs.length} FAQ{faqs.length !== 1 ? 's' : ''}
          </h2>
          <FAQEditor
            faqs={faqs.map((f) => ({
              question: f.question,
              answer: f.answer,
              category: f.category ?? 'general',
            }))}
          />
        </section>
      )}

      {/* Leads */}
      <section>
        <h2 className="font-semibold text-[var(--fg)] mb-3">
          Leads — {leadTotal} total
        </h2>
        <LeadsTable
          leads={leads}
          total={leadTotal}
          businessId={business.id}
        />
      </section>

      {/* Conversations */}
      <section>
        <h2 className="font-semibold text-[var(--fg)] mb-3">
          Recent conversations — {conversations.length} threads
        </h2>
        <ConversationViewer threads={threads} />
      </section>
    </div>
  )
}
