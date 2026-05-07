import { cn, formatCurrency } from '@/lib/utils'

interface Metric {
  label: string
  value: string | number
  subtext?: string
  trend?: 'up' | 'down' | 'neutral'
}

interface MetricsPanelProps {
  metrics: Metric[]
  className?: string
}

export function MetricsPanel({ metrics, className }: MetricsPanelProps) {
  return (
    <div className={cn('grid grid-cols-2 lg:grid-cols-4 gap-4', className)}>
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="rounded-[var(--radius)] border border-[var(--card-border)] bg-[var(--card-bg)] p-5"
        >
          <p className="text-xs text-[var(--muted)] font-medium uppercase tracking-wider mb-1">
            {metric.label}
          </p>
          <p className="text-2xl font-bold text-[var(--fg)] tabular-nums">
            {metric.value}
          </p>
          {metric.subtext && (
            <p className="text-xs text-[var(--muted)] mt-1">{metric.subtext}</p>
          )}
        </div>
      ))}
    </div>
  )
}
