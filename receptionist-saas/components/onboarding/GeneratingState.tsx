'use client'

import { motion } from 'framer-motion'
import type { OnboardProgressEvent } from '@/types/ai'

const STEP_MESSAGES: Record<string, string> = {
  scraping: 'Reading your website...',
  generating: 'Crafting your AI assistant...',
  knowledge: 'Building your knowledge base...',
  faqs: 'Generating your FAQs...',
  persona: 'Defining your bot\'s personality...',
  complete: 'Your AI is ready!',
  error: 'Something went sideways...',
}

interface GeneratingStateProps {
  progress: number
  currentEvent: OnboardProgressEvent | null
  onRetry?: () => void
}

export function GeneratingState({
  progress,
  currentEvent,
  onRetry,
}: GeneratingStateProps) {
  const isError = currentEvent?.step === 'error'
  const isComplete = currentEvent?.step === 'complete'

  const message =
    currentEvent?.message ??
    STEP_MESSAGES[currentEvent?.step ?? 'generating'] ??
    'Working on it...'

  // SVG waveform bars — 8 bars with staggered animation
  const bars = Array.from({ length: 8 }, (_, i) => i)

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-8 text-center px-4">
      {/* Waveform animation */}
      {!isError && !isComplete && (
        <div className="flex items-center gap-1.5 h-16">
          {bars.map((i) => (
            <motion.div
              key={i}
              className="w-1.5 rounded-full bg-[var(--accent)]"
              animate={{
                scaleY: [0.3, 1, 0.3],
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                delay: i * 0.12,
                ease: 'easeInOut',
              }}
              style={{ height: 48 }}
            />
          ))}
        </div>
      )}

      {isComplete && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-2xl"
        >
          ✓
        </motion.div>
      )}

      {isError && (
        <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-2xl">
          ↻
        </div>
      )}

      <div className="space-y-2">
        <h2 className="text-xl font-bold text-[var(--fg)]">
          {isComplete
            ? 'Your AI receptionist is live!'
            : isError
              ? 'Something went wrong'
              : 'Building your AI receptionist'}
        </h2>
        <p className="text-sm text-[var(--muted)] max-w-xs">{message}</p>
      </div>

      {/* Progress bar */}
      {!isError && (
        <div className="w-full max-w-xs">
          <div className="h-1.5 bg-[var(--muted-bg)] rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-[var(--accent)] rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
          <p className="text-xs text-[var(--muted)] text-right mt-1">{progress}%</p>
        </div>
      )}

      {isError && onRetry && (
        <button
          onClick={onRetry}
          className="px-6 py-2.5 rounded-[var(--radius-sm)] bg-[var(--accent)] text-white text-sm font-medium hover:bg-[var(--accent-hover)] transition-colors"
        >
          Try again
        </button>
      )}
    </div>
  )
}
