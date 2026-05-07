import { cn, formatCurrency, clamp } from '@/lib/utils'

interface CostBadgeProps {
  usedCents: number
  limitCents: number
  className?: string
}

export function CostBadge({ usedCents, limitCents, className }: CostBadgeProps) {
  const percent = limitCents > 0 ? clamp((usedCents / limitCents) * 100, 0, 100) : 0

  const colorClass =
    percent >= 80
      ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
      : percent >= 50
        ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
        colorClass,
        className
      )}
      title={`${formatCurrency(usedCents)} of ${formatCurrency(limitCents)} limit`}
    >
      <span
        className={cn(
          'h-1.5 w-1.5 rounded-full',
          percent >= 80
            ? 'bg-red-500'
            : percent >= 50
              ? 'bg-amber-500'
              : 'bg-emerald-500'
        )}
      />
      {formatCurrency(usedCents)}/mo
    </span>
  )
}
