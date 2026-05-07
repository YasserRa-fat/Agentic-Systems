'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

const TONES: Array<{
  value: 'professional' | 'friendly' | 'warm'
  label: string
  description: string
  example: string
}> = [
  {
    value: 'professional',
    label: 'Professional',
    description: 'Formal and authoritative. Good for law, finance, medical.',
    example: '"Good afternoon. I can assist you with scheduling or general inquiries."',
  },
  {
    value: 'friendly',
    label: 'Friendly',
    description: 'Approachable and upbeat. Works for most service businesses.',
    example: '"Hey there! Happy to help. What can I do for you today?"',
  },
  {
    value: 'warm',
    label: 'Warm',
    description: 'Empathetic and personal. Great for wellness, dental, family services.',
    example: '"Hi! So glad you reached out. We\'re here to help — what\'s on your mind?"',
  },
]

interface ToneSelectorProps {
  value: 'professional' | 'friendly' | 'warm' | null
  onChange: (tone: 'professional' | 'friendly' | 'warm') => void
  onBack: () => void
  onContinue: () => void
}

export function ToneSelector({ value, onChange, onBack, onContinue }: ToneSelectorProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        {TONES.map((tone) => {
          const isSelected = value === tone.value
          return (
            <motion.button
              key={tone.value}
              type="button"
              onClick={() => onChange(tone.value)}
              whileTap={{ scale: 0.99 }}
              className={cn(
                'w-full text-left p-4 rounded-[var(--radius)] border transition-all',
                isSelected
                  ? 'border-[var(--accent)] bg-[var(--accent)]/5'
                  : 'border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)]/40'
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    'w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 transition-colors',
                    isSelected
                      ? 'border-[var(--accent)] bg-[var(--accent)]'
                      : 'border-[var(--card-border)]'
                  )}
                />
                <div className="min-w-0">
                  <p className="font-medium text-[var(--fg)] text-sm">{tone.label}</p>
                  <p className="text-xs text-[var(--muted)] mt-0.5">{tone.description}</p>
                  <p className="text-xs text-[var(--muted)] mt-2 italic leading-relaxed">
                    {tone.example}
                  </p>
                </div>
              </div>
            </motion.button>
          )
        })}
      </div>

      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onBack} className="flex-1">
          ← Back
        </Button>
        <Button
          type="button"
          className="flex-1"
          disabled={!value}
          onClick={onContinue}
        >
          Build my AI receptionist →
        </Button>
      </div>
    </div>
  )
}
