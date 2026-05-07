import { z } from 'zod'

export const LeadCaptureSchema = z
  .object({
    session_id: z.string().uuid(),
    business_id: z.string().uuid(),
    name: z.string().min(1).max(100).optional(),
    email: z.string().email().optional().or(z.literal('')).optional(),
    phone: z
      .string()
      .regex(/^[\d\s\-\+\(\)\.]{7,20}$/, 'Please enter a valid phone number')
      .optional()
      .or(z.literal(''))
      .optional(),
    message: z.string().max(500).optional(),
  })
  .refine((data) => data.email || data.phone, {
    message: 'Please provide at least an email or phone number',
    path: ['email'],
  })

export type LeadCaptureInput = z.infer<typeof LeadCaptureSchema>
