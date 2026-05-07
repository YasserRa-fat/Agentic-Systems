import type { ModelConfig } from './database'
import type { ModelTierLevel } from '@/lib/constants'

export interface RouterContext {
  estimatedInputTokens: number
  businessId: string
  sessionId?: string
  // Onboarding always forces 'mid' tier (Gemini Flash) for generation quality
  forceMinTier?: ModelTierLevel
  // Only pass true for explicit admin-initiated actions
  allowPremium?: boolean
}

export interface RouterDecision {
  tier: ModelTierLevel
  modelId: string
  provider: 'openrouter' | 'anthropic'
  config: ModelConfig
}

export interface CostEntry {
  businessId: string
  sessionId?: string
  model: string
  inputTokens: number
  outputTokens: number
  costCents: number
}

export interface ScrapedContent {
  services: string[]
  taglines: string[]
  about_text: string
  contact_info: string
  raw_text: string
}

export interface GenerationOutput {
  knowledge_base_text: string
  faq_pairs: Array<{
    question: string
    answer: string
    category: string
  }>
  bot_name: string
  welcome_message: string
  fallback_message: string
  system_prompt: string
  tone_description: string
}

export type OnboardProgressStep =
  | 'scraping'
  | 'generating'
  | 'knowledge'
  | 'faqs'
  | 'persona'
  | 'complete'
  | 'error'

export interface OnboardProgressEvent {
  step: OnboardProgressStep
  progress: number
  message?: string
  error?: string
}
