'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const schema = z
  .object({
    name: z.string().min(1, 'Your name helps us personalize our response'),
    email: z.string().email('Enter a valid email').optional().or(z.literal('')),
    phone: z.string().optional(),
  })
  .refine((d) => d.email || d.phone, {
    message: 'Add at least an email or phone number',
    path: ['email'],
  })

type FormData = z.infer<typeof schema>

interface LeadCaptureCardProps {
  businessId: string
  sessionId: string
  onDismiss: () => void
  onSuccess: () => void
}

export function LeadCaptureCard({
  businessId,
  sessionId,
  onDismiss,
  onSuccess,
}: LeadCaptureCardProps) {
  const [submitted, setSubmitted] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const onSubmit = async (data: FormData) => {
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          business_id: businessId,
          name: data.name,
          email: data.email || undefined,
          phone: data.phone || undefined,
        }),
      })

      if (res.ok) {
        setSubmitted(true)
        setTimeout(onSuccess, 2000)
      }
    } catch {
      // Silent fail — don't block the chat
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="mx-3 mb-3 rounded-[var(--radius)] border border-[var(--accent)]/30 bg-[var(--card-bg)] p-4 shadow-lg"
    >
      <AnimatePresence mode="wait">
        {submitted ? (
          <motion.div
            key="success"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-3 py-2"
          >
            <CheckCircle className="h-5 w-5 text-emerald-500 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-[var(--fg)]">Got it!</p>
              <p className="text-xs text-[var(--muted)]">
                Someone from the team will be in touch soon.
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 1 }}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-sm font-semibold text-[var(--fg)]">
                  Want us to reach out?
                </p>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  Leave your details and the team will follow up.
                </p>
              </div>
              <button
                onClick={onDismiss}
                aria-label="Dismiss"
                className="text-[var(--muted)] hover:text-[var(--fg)] transition-colors p-0.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
              <div>
                <Label htmlFor="lc-name" className="sr-only">
                  Your name
                </Label>
                <Input
                  id="lc-name"
                  placeholder="Your name"
                  {...register('name')}
                  aria-describedby={errors.name ? 'lc-name-error' : undefined}
                />
                {errors.name && (
                  <p id="lc-name-error" className="text-xs text-red-500 mt-1">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="lc-email" className="sr-only">
                  Email address
                </Label>
                <Input
                  id="lc-email"
                  type="email"
                  placeholder="Email address"
                  {...register('email')}
                />
              </div>

              <div>
                <Label htmlFor="lc-phone" className="sr-only">
                  Phone number
                </Label>
                <Input
                  id="lc-phone"
                  type="tel"
                  placeholder="Phone number (optional)"
                  {...register('phone')}
                />
              </div>

              {errors.email?.message === 'Add at least an email or phone number' && (
                <p className="text-xs text-red-500">{errors.email.message}</p>
              )}

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full"
                size="sm"
              >
                {isSubmitting ? 'Sending...' : 'Send my details'}
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
