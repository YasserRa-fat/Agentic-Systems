import { z } from 'zod'

export const ChatRequestSchema = z.object({
  session_id: z.string().uuid('Invalid session ID'),
  business_id: z.string().uuid('Invalid business ID'),
  message: z
    .string()
    .min(1, 'Message cannot be empty')
    .max(2000, 'Message too long'),
  message_id: z.string().uuid('Invalid message ID'),
  conversation_history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(5000),
      })
    )
    .max(40, 'Too many messages in history')
    .default([]),
})

export const SessionRequestSchema = z.object({
  business_id: z.string().uuid(),
  session_id: z.string().uuid(),
  visitor_fingerprint: z.string().max(64).optional(),
})

export type ChatRequestInput = z.infer<typeof ChatRequestSchema>
export type SessionRequestInput = z.infer<typeof SessionRequestSchema>
