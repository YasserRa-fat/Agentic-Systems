import { z } from 'zod'

export const GenerateRequestSchema = z.object({
  business_id: z.string().uuid(),
  force_regenerate: z.boolean().default(false),
})

export type GenerateRequestInput = z.infer<typeof GenerateRequestSchema>

// Zod schema for the AI-generated output — validates before storage
export const GenerationOutputSchema = z.object({
  knowledge_base_text: z.string().min(100).max(10000),
  faq_pairs: z
    .array(
      z.object({
        question: z.string().min(5).max(300),
        answer: z.string().min(10).max(1000),
        category: z.string().max(50).default('general'),
      })
    )
    .min(5)
    .max(30),
  bot_name: z.string().min(1).max(50),
  welcome_message: z.string().min(10).max(500),
  fallback_message: z.string().min(10).max(300),
  system_prompt: z.string().min(50).max(3000),
  tone_description: z.string().min(1).max(100),
})

export type GenerationOutputInput = z.infer<typeof GenerationOutputSchema>
