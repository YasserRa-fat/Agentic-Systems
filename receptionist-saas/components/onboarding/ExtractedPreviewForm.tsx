'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { BusinessBasicsSchema, type BusinessBasicsInput } from '@/lib/validations/business'
import { NICHE_DISPLAY } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { ExtractedBusinessProfile } from '@/lib/ai/extractors'
import type { OnboardingState } from '@/hooks/useOnboarding'

interface Props {
  profile: ExtractedBusinessProfile
  onConfirm: (data: BusinessBasicsInput) => void
  onBack: () => void
  state: Pick<OnboardingState, 'isSubmitting' | 'error'>
}

const CONFIDENCE_BADGE: Record<ExtractedBusinessProfile['confidence'], { label: string; className: string }> = {
  high: {
    label: 'High confidence',
    className: 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800',
  },
  medium: {
    label: 'Partial — please review',
    className: 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800',
  },
  low: {
    label: 'Limited data — fill in what we missed',
    className: 'text-orange-700 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800',
  },
}

// Convert extracted niche to one of the canonical niche keys.
// Falls back to 'other' if the extracted value doesn't match.
function normalizeNiche(niche: string | undefined): string {
  if (!niche) return ''
  const lower = niche.toLowerCase()
  if (Object.keys(NICHE_DISPLAY).includes(lower)) return lower
  // Fuzzy match
  for (const key of Object.keys(NICHE_DISPLAY)) {
    if (lower.includes(key) || key.includes(lower)) return key
  }
  return 'other'
}

export function ExtractedPreviewForm({ profile, onConfirm, onBack, state }: Props) {
  const badge = CONFIDENCE_BADGE[profile.confidence]

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BusinessBasicsInput>({
    resolver: zodResolver(BusinessBasicsSchema),
    defaultValues: {
      name: profile.name ?? '',
      niche: normalizeNiche(profile.niche),
      owner_name: '',
      owner_email: '',
      website_url: profile.website_url ?? '',
    },
  })

  const selectedNiche = watch('niche')

  return (
    <div className="space-y-6">
      {/* Confidence badge */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium', badge.className)}>
          {profile.confidence === 'high' ? '✓' : '⚠'} {badge.label}
        </span>
        <span className="text-xs text-[var(--muted)]">
          Source: {profile.source_platform.replace('_', ' ')}
        </span>
      </div>

      {/* Extraction warnings */}
      {profile.errors.length > 0 && (
        <div className="rounded-[var(--radius-sm)] border border-amber-200 dark:border-amber-800/40 bg-amber-50 dark:bg-amber-900/10 px-4 py-3">
          <p className="text-xs font-medium text-amber-700 dark:text-amber-400 mb-1">Some fields could not be extracted:</p>
          <ul className="text-xs text-amber-600 dark:text-amber-500 space-y-0.5">
            {profile.errors.map((e, i) => (
              <li key={i}>• {e}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Additional extracted data preview (read-only) */}
      {(profile.phone || profile.address || profile.description) && (
        <div className="rounded-[var(--radius-sm)] border border-[var(--card-border)] bg-[var(--muted-bg)] px-4 py-3 space-y-1.5">
          <p className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide">Also extracted — used for your AI knowledge base</p>
          {profile.description && (
            <p className="text-xs text-[var(--fg)]"><span className="text-[var(--muted)]">About:</span> {profile.description.slice(0, 200)}{profile.description.length > 200 ? '…' : ''}</p>
          )}
          {profile.phone && (
            <p className="text-xs text-[var(--fg)]"><span className="text-[var(--muted)]">Phone:</span> {profile.phone}</p>
          )}
          {profile.address && (
            <p className="text-xs text-[var(--fg)]"><span className="text-[var(--muted)]">Address:</span> {profile.address}</p>
          )}
          {profile.services && profile.services.length > 0 && (
            <p className="text-xs text-[var(--fg)]"><span className="text-[var(--muted)]">Services:</span> {profile.services.slice(0, 3).join(', ')}{profile.services.length > 3 ? ` +${profile.services.length - 3} more` : ''}</p>
          )}
        </div>
      )}

      {/* Editable confirmation form */}
      <form onSubmit={handleSubmit(onConfirm)} className="space-y-5">
        <div className="grid sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <Label htmlFor="name">
              Business name *
              {profile.name && <span className="ml-1.5 text-[10px] font-normal text-emerald-600 dark:text-emerald-400">auto-filled</span>}
            </Label>
            <Input
              id="name"
              placeholder="Bright Smile Dental"
              {...register('name')}
            />
            {errors.name && (
              <p className="text-xs text-red-500">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="niche">
              Business type *
              {profile.niche && <span className="ml-1.5 text-[10px] font-normal text-emerald-600 dark:text-emerald-400">auto-filled</span>}
            </Label>
            <Select
              value={selectedNiche}
              onValueChange={(v) => setValue('niche', v, { shouldValidate: true })}
            >
              <SelectTrigger id="niche">
                <SelectValue placeholder="Select your industry" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(NICHE_DISPLAY).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.niche && (
              <p className="text-xs text-red-500">{errors.niche.message}</p>
            )}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <Label htmlFor="owner_name">Your name *</Label>
            <Input
              id="owner_name"
              placeholder="Dr. Jane Smith"
              {...register('owner_name')}
            />
            {errors.owner_name && (
              <p className="text-xs text-red-500">{errors.owner_name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="owner_email">Business email *</Label>
            <Input
              id="owner_email"
              type="email"
              placeholder="hello@yourpractice.com"
              {...register('owner_email')}
            />
            {errors.owner_email && (
              <p className="text-xs text-red-500">{errors.owner_email.message}</p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="website_url">
            Website URL{' '}
            <span className="text-[var(--muted)] font-normal">(optional)</span>
            {profile.website_url && <span className="ml-1.5 text-[10px] font-normal text-emerald-600 dark:text-emerald-400">auto-filled</span>}
          </Label>
          <Input
            id="website_url"
            type="url"
            placeholder="https://www.yourpractice.com"
            {...register('website_url')}
          />
          {errors.website_url && (
            <p className="text-xs text-red-500">{errors.website_url.message}</p>
          )}
        </div>

        {/* Submission error */}
        {state.error && (
          <div className="rounded-[var(--radius-sm)] border border-red-200 dark:border-red-900/40 bg-red-50 dark:bg-red-900/10 px-4 py-3">
            <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            type="button"
            variant="outline"
            className="flex-1 sm:flex-none"
            onClick={onBack}
            disabled={state.isSubmitting}
          >
            ← Back
          </Button>
          <Button type="submit" className="flex-1" disabled={state.isSubmitting}>
            {state.isSubmitting ? 'Saving...' : 'Looks good, continue →'}
          </Button>
        </div>
      </form>

      <div className="text-center">
        <button
          type="button"
          onClick={onBack}
          className="text-xs text-[var(--muted)] hover:text-[var(--fg)] underline underline-offset-4 transition-colors"
          disabled={state.isSubmitting}
        >
          Edit manually instead
        </button>
      </div>
    </div>
  )
}
