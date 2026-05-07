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

interface BusinessFormProps {
  defaultValues?: Partial<BusinessBasicsInput>
  onSubmit: (data: BusinessBasicsInput) => void
  isLoading?: boolean
}

export function BusinessForm({ defaultValues, onSubmit, isLoading }: BusinessFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BusinessBasicsInput>({
    resolver: zodResolver(BusinessBasicsSchema),
    defaultValues: defaultValues ?? {},
  })

  const selectedNiche = watch('niche')

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <Label htmlFor="name">Business name *</Label>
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
          <Label htmlFor="niche">Business type *</Label>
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
          <span className="text-[var(--muted)] font-normal">(optional — helps us learn about your business)</span>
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

      <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
        {isLoading ? 'Saving...' : 'Continue →'}
      </Button>
    </form>
  )
}
