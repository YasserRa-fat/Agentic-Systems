import { cn } from '@/lib/utils'
import { NICHE_COLORS, NICHE_DISPLAY } from '@/lib/constants'

interface NicheTagProps {
  niche: string
  className?: string
}

export function NicheTag({ niche, className }: NicheTagProps) {
  const color = NICHE_COLORS[niche] ?? NICHE_COLORS.other
  const label = NICHE_DISPLAY[niche] ?? niche

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium',
        className
      )}
      style={{
        backgroundColor: `${color}20`,
        color,
        border: `1px solid ${color}40`,
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: color }}
      />
      {label}
    </span>
  )
}
