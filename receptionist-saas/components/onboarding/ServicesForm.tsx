'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { BusinessServicesSchema, type BusinessServicesInput } from '@/lib/validations/business'

interface ServicesFormProps {
  defaultValues?: Partial<BusinessServicesInput>
  onSubmit: (data: BusinessServicesInput) => void
  onBack: () => void
  isLoading?: boolean
}

export function ServicesForm({ defaultValues, onSubmit, onBack, isLoading }: ServicesFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BusinessServicesInput>({
    resolver: zodResolver(BusinessServicesSchema),
    defaultValues: defaultValues ?? {},
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="services">
          What services do you offer? *
        </Label>
        <Textarea
          id="services"
          placeholder={`List the services your business provides. For example:\n- General dentistry and cleanings\n- Cosmetic dentistry (veneers, whitening)\n- Emergency dental care\n- Pediatric dentistry`}
          rows={5}
          {...register('services')}
        />
        {errors.services && (
          <p className="text-xs text-red-500">{errors.services.message}</p>
        )}
        <p className="text-xs text-[var(--muted)]">
          Be specific — your AI will use this to answer service questions accurately.
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="hours">
          Business hours{' '}
          <span className="text-[var(--muted)] font-normal">(optional)</span>
        </Label>
        <Input
          id="hours"
          placeholder="Mon–Fri 9am–6pm, Sat 10am–3pm, Closed Sundays"
          {...register('hours')}
        />
        {errors.hours && (
          <p className="text-xs text-red-500">{errors.hours.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="booking_url">
          Booking or scheduling link{' '}
          <span className="text-[var(--muted)] font-normal">(optional)</span>
        </Label>
        <Input
          id="booking_url"
          type="url"
          placeholder="https://calendly.com/yourname or https://your-booking-system.com"
          {...register('booking_url')}
        />
        {errors.booking_url && (
          <p className="text-xs text-red-500">{errors.booking_url.message}</p>
        )}
        <p className="text-xs text-[var(--muted)]">
          When visitors ask to book, your AI will share this link directly.
        </p>
      </div>

      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          className="flex-1"
        >
          ← Back
        </Button>
        <Button type="submit" className="flex-1" disabled={isLoading}>
          {isLoading ? 'Saving...' : 'Continue →'}
        </Button>
      </div>
    </form>
  )
}
