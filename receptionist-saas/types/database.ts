// TypeScript interfaces mirroring the Postgres schema.
// These are plain interfaces, not ORM models — keep them portable.

export interface Business {
  id: string
  slug: string
  name: string
  niche: string
  owner_email: string
  owner_name: string | null
  website_url: string | null
  settings: BusinessSettings
  onboarding_status: 'pending' | 'generating' | 'active' | 'failed' | 'paused'
  ai_model_tier: number
  monthly_cost_limit_cents: number
  current_month_cost_cents: number
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export interface BusinessSettings {
  tone?: string
  language?: string
  booking_url?: string
  hours?: string
  calendly_url?: string
  onboard_error?: string
  [key: string]: unknown
}

export interface KnowledgeStore {
  id: string
  business_id: string
  version: number
  is_active: boolean
  generated_by: string | null
  raw_content: string
  metadata: Record<string, unknown>
  created_at: string
}

export interface FaqPair {
  id: string
  business_id: string
  knowledge_store_version: number
  question: string
  answer: string
  category: string | null
  hit_count: number
  was_useful: boolean | null
  created_at: string
}

export interface BotPersona {
  id: string
  business_id: string
  is_active: boolean
  name: string
  welcome_message: string
  fallback_message: string
  system_prompt: string
  tone: string | null
  version: number
  created_at: string
}

export interface Session {
  id: string
  business_id: string
  visitor_fingerprint: string | null
  channel: string
  started_at: string
  last_active_at: string
  converted: boolean
  message_count: number
  rate_limit_count: number
  rate_window_start: string
}

export interface Lead {
  id: string
  business_id: string
  session_id: string | null
  name: string | null
  email: string | null
  phone: string | null
  message: string | null
  source: string
  status: 'new' | 'contacted' | 'booked' | 'closed'
  booking_url: string | null
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export interface Message {
  id: string
  session_id: string
  business_id: string
  role: 'user' | 'assistant'
  content: string
  model_used: string | null
  input_tokens: number | null
  output_tokens: number | null
  cost_cents: number
  latency_ms: number | null
  created_at: string
}

export interface CostLog {
  id: string
  business_id: string
  month: string
  model: string
  total_input_tokens: number
  total_output_tokens: number
  total_cost_cents: number
  updated_at: string
}

export interface ModelConfig {
  id: string
  tier: number
  model_id: string
  display_name: string | null
  cost_per_1m_input_cents: number
  cost_per_1m_output_cents: number
  is_free: boolean
  is_active: boolean
  updated_at: string
}

// Aggregated view type used in admin dashboard
export interface BusinessSummary extends Business {
  lead_count: number
  conversation_count: number
  monthly_cost_cents: number
}
