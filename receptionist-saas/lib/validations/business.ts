import { z } from 'zod'

// Reject URLs that point to private/reserved IP ranges (SSRF prevention).
// This is intentionally conservative — business owners should be providing
// their own public website URL, not internal network addresses.
const PRIVATE_IP_RE =
  /^(https?:\/\/)(localhost|127\.\d+\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|192\.168\.\d+\.\d+|169\.254\.\d+\.\d+)/i

const safeUrlSchema = z
  .string()
  .url('Please enter a valid URL')
  .refine((url) => !PRIVATE_IP_RE.test(url), {
    message: 'Please enter a public website URL',
  })
  .optional()
  .or(z.literal(''))
  .optional()

export const BusinessBasicsSchema = z.object({
  name: z.string().min(2, 'Business name must be at least 2 characters').max(100),
  niche: z.string().min(2, 'Please describe your business type').max(50),
  owner_name: z.string().min(2, 'Your name is required').max(100),
  owner_email: z.string().email('Please enter a valid email address'),
  website_url: safeUrlSchema,
})

export const BusinessServicesSchema = z.object({
  services: z.string().min(10, 'Please describe at least one service').max(1000),
  hours: z.string().max(200).optional(),
  booking_url: safeUrlSchema,
})

export const BusinessToneSchema = z.object({
  tone: z.enum(['professional', 'friendly', 'warm']),
})

export const FullOnboardingSchema = BusinessBasicsSchema.merge(BusinessServicesSchema).merge(BusinessToneSchema)

export type BusinessBasicsInput = z.infer<typeof BusinessBasicsSchema>
export type BusinessServicesInput = z.infer<typeof BusinessServicesSchema>
export type BusinessToneInput = z.infer<typeof BusinessToneSchema>
export type FullOnboardingInput = z.infer<typeof FullOnboardingSchema>
