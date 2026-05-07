import type { Metadata } from 'next'
import Link from 'next/link'
import { listBusinessesWithStats } from '@/lib/db/queries/businesses'
import { getGlobalCostSummary } from '@/lib/db/queries/cost'
import { listLeads } from '@/lib/db/queries/leads'
import { MetricsPanel } from '@/components/admin/MetricsPanel'
import { BusinessCard } from '@/components/admin/BusinessCard'
import { Button } from '@/components/ui/button'
import { formatCurrency } from '@/lib/utils'
import { Plus } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Dashboard',
}

export default async function AdminDashboardPage() {
  const [{ businesses, total }, costs, { leads }] = await Promise.all([
    listBusinessesWithStats({ limit: 50 }),
    getGlobalCostSummary(),
    listLeads({ limit: 5 }),
  ])

  const currentMonth = new Date().toISOString().slice(0, 7)
  const thisMonthCosts = costs.filter((c) => c.month === currentMonth)
  const totalCostCents = thisMonthCosts.reduce((sum, c) => sum + Number(c.total_cost_cents), 0)

  const activeCount = businesses.filter((b) => b.onboarding_status === 'active').length
  const totalLeadCount = businesses.reduce((sum, b) => sum + (b.lead_count ?? 0), 0)

  const metrics = [
    {
      label: 'Total clients',
      value: total,
      subtext: `${activeCount} active`,
    },
    {
      label: 'Leads captured',
      value: totalLeadCount,
      subtext: 'all time',
    },
    {
      label: 'Cost this month',
      value: formatCurrency(totalCostCents),
      subtext: 'across all clients',
    },
    {
      label: 'Active bots',
      value: activeCount,
      subtext: `${total - activeCount} pending setup`,
    },
  ]

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--fg)]">Dashboard</h1>
          <p className="text-sm text-[var(--muted)] mt-1">
            {total} client{total !== 1 ? 's' : ''} total
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/onboard">
            <Plus className="h-4 w-4 mr-1.5" />
            Add client
          </Link>
        </Button>
      </div>

      {/* KPI metrics */}
      <MetricsPanel metrics={metrics} />

      {/* Recent leads */}
      {leads.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-[var(--fg)]">Recent leads</h2>
            <Link
              href="/admin?tab=leads"
              className="text-xs text-[var(--accent)] hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="rounded-[var(--radius)] border border-[var(--card-border)] bg-[var(--card-bg)] divide-y divide-[var(--card-border)]">
            {leads.map((lead) => (
              <div key={lead.id} className="flex items-center gap-4 px-5 py-3.5">
                <div className="w-8 h-8 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {(lead.name ?? lead.email ?? 'L').charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[var(--fg)] truncate">
                    {lead.name ?? 'Unknown'}
                  </p>
                  <p className="text-xs text-[var(--muted)] truncate">
                    {lead.email ?? lead.phone ?? 'No contact info'}
                  </p>
                </div>
                <div className="flex-shrink-0">
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      lead.status === 'new'
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                        : lead.status === 'booked'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                          : 'bg-[var(--muted-bg)] text-[var(--muted)]'
                    }`}
                  >
                    {lead.status}
                  </span>
                </div>
              </div>

            ))}
          </div>
        </section>
      )}

      {/* Client grid */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-[var(--fg)]">All clients</h2>
          <p className="text-xs text-[var(--muted)]">{total} total</p>
        </div>

        {businesses.length === 0 ? (
          <div className="rounded-[var(--radius)] border border-dashed border-[var(--card-border)] p-12 text-center">
            <p className="text-[var(--muted)] mb-4">No clients yet.</p>
            <Button asChild>
              <Link href="/onboard">Set up your first client</Link>
            </Button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {businesses.map((business) => (
              <BusinessCard key={business.id} business={business} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
