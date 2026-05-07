'use client'

import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ONBOARDING_STEPS } from '@/lib/constants'

const STEP_LABELS: Record<number, string> = {
  [ONBOARDING_STEPS.BASICS]: 'Your business',
  [ONBOARDING_STEPS.SERVICES]: 'Services',
  [ONBOARDING_STEPS.TONE]: 'Personality',
  [ONBOARDING_STEPS.GENERATING]: 'Building AI',
  [ONBOARDING_STEPS.PREVIEW]: 'Preview',
  [ONBOARDING_STEPS.COMPLETE]: 'Live',
}

interface OnboardingProgressProps {
  currentStep: number
}

export function OnboardingProgress({ currentStep }: OnboardingProgressProps) {
  const steps = Object.entries(STEP_LABELS).map(([num, label]) => ({
    num: parseInt(num, 10),
    label,
  }))

  return (
    <div className="flex items-center gap-1 overflow-x-auto pb-1">
      {steps.map(({ num, label }, index) => {
        const isComplete = currentStep > num
        const isActive = currentStep === num
        const isFirst = index === 0
        const isLast = index === steps.length - 1

        return (
          <div key={num} className="flex items-center gap-1 flex-shrink-0">
            {!isFirst && (
              <div
                className={cn(
                  'h-px w-8 transition-colors duration-300',
                  isComplete ? 'bg-[var(--accent)]' : 'bg-[var(--card-border)]'
                )}
              />
            )}
            <div className="flex flex-col items-center gap-1">
              <motion.div
                initial={false}
                animate={{
                  scale: isActive ? 1.1 : 1,
                  backgroundColor: isComplete
                    ? 'var(--accent)'
                    : isActive
                      ? 'var(--accent)'
                      : 'var(--muted-bg)',
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold',
                  isComplete || isActive ? 'text-white' : 'text-[var(--muted)]'
                )}
              >
                {isComplete ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  num
                )}
              </motion.div>
              <span
                className={cn(
                  'text-[10px] font-medium hidden sm:block',
                  isActive ? 'text-[var(--fg)]' : 'text-[var(--muted)]'
                )}
              >
                {label}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
