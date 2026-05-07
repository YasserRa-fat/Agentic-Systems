'use client'

import { useState } from 'react'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LEAD_STATUS } from '@/lib/constants'
import type { Lead } from '@/types/database'

const STATUS_LABELS: Record<string, string> = {
  new: 'New',
  contacted: 'Contacted',
  booked: 'Booked',
  closed: 'Closed',
}

const STATUS_STYLES: Record<string, string> = {
  new: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  contacted: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
  booked: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  closed: 'bg-[var(--muted-bg)] text-[var(--muted)]',
}

interface LeadsTableProps {
  leads: Lead[]
  total: number
  businessId?: string
  onStatusChange?: (leadId: string, status: string) => Promise<void>
}

export function LeadsTable({ leads, total, businessId, onStatusChange }: LeadsTableProps) {
  const [filter, setFilter] = useState<string>('all')
  const [isExporting, setIsExporting] = useState(false)

  const filtered = filter === 'all' ? leads : leads.filter((l) => l.status === filter)

  const handleExport = async () => {
    setIsExporting(true)
    try {
      const url = businessId
        ? `/api/admin/export?business_id=${businessId}`
        : '/api/admin/export'
      const res = await fetch(url)
      if (!res.ok) throw new Error('Export failed')
      const blob = await res.blob()
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `leads-export-${new Date().toISOString().slice(0, 10)}.zip`
      a.click()
    } catch {
      // silent fail — the button returns to normal state
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
              filter === 'all'
                ? 'bg-[var(--accent)] text-white'
                : 'bg-[var(--muted-bg)] text-[var(--muted)] hover:text-[var(--fg)]'
            }`}
          >
            All ({total})
          </button>
          {Object.values(LEAD_STATUS).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
                filter === status
                  ? 'bg-[var(--accent)] text-white'
                  : 'bg-[var(--muted-bg)] text-[var(--muted)] hover:text-[var(--fg)]'
              }`}
            >
              {STATUS_LABELS[status]}
            </button>
          ))}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          disabled={isExporting}
        >
          <Download className="h-3.5 w-3.5 mr-1.5" />
          {isExporting ? 'Exporting...' : 'Export CSV'}
        </Button>
      </div>

      {/* Table */}
      <div className="rounded-[var(--radius)] border border-[var(--card-border)] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-[var(--muted)] text-sm">No leads yet.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--card-border)] bg-[var(--card-bg)]">
                <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">
                  Contact
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider hidden sm:table-cell">
                  Notes
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">
                  Status
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--muted)] uppercase tracking-wider hidden md:table-cell">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--card-border)]">
              {filtered.map((lead) => (
                <tr key={lead.id} className="hover:bg-[var(--muted-bg)]/40 transition-colors">
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-[var(--fg)]">{lead.name ?? '—'}</p>
                    <p className="text-xs text-[var(--muted)] mt-0.5">
                      {lead.email ?? ''} {lead.phone ? `· ${lead.phone}` : ''}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 hidden sm:table-cell">
                    <p className="text-xs text-[var(--muted)] max-w-xs truncate">
                      {lead.message ?? '—'}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    {onStatusChange ? (
                      <select
                        value={lead.status}
                        onChange={(e) => onStatusChange(lead.id, e.target.value)}
                        className={`text-xs rounded-full px-2 py-0.5 font-medium border-0 cursor-pointer ${
                          STATUS_STYLES[lead.status] ?? STATUS_STYLES.closed
                        }`}
                      >
                        {Object.values(LEAD_STATUS).map((s) => (
                          <option key={s} value={s}>
                            {STATUS_LABELS[s]}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span
                        className={`inline-flex text-xs rounded-full px-2 py-0.5 font-medium ${
                          STATUS_STYLES[lead.status] ?? STATUS_STYLES.closed
                        }`}
                      >
                        {STATUS_LABELS[lead.status] ?? lead.status}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 hidden md:table-cell">
                    <p className="text-xs text-[var(--muted)]">
                      {new Date(lead.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
