// Application-wide constants. Keep business logic out of here — these are
// shared primitive values that multiple modules reference.

export const LEAD_TRIGGER_MESSAGE_COUNT = 3

export const RATE_LIMIT_MESSAGES_PER_HOUR = 20
export const RATE_LIMIT_SESSIONS_PER_IP_PER_HOUR = 5

export const DEFAULT_MONTHLY_COST_LIMIT_CENTS = 500 // $5 default per tenant

export const MODEL_TIERS = {
  FREE: 1,
  BUDGET: 2,
  MID: 3,
  PREMIUM: 4,
} as const

export type ModelTierLevel = (typeof MODEL_TIERS)[keyof typeof MODEL_TIERS]

export const ONBOARDING_STEPS = {
  LINK_INPUT: 0,
  BASICS: 1,
  SERVICES: 2,
  TONE: 3,
  GENERATING: 4,
  PREVIEW: 5,
  COMPLETE: 6,
} as const

export const ONBOARDING_STATUS = {
  PENDING: 'pending',
  GENERATING: 'generating',
  ACTIVE: 'active',
  FAILED: 'failed',
  PAUSED: 'paused',
} as const

export const LEAD_STATUS = {
  NEW: 'new',
  CONTACTED: 'contacted',
  BOOKED: 'booked',
  CLOSED: 'closed',
} as const

export const MESSAGE_ROLES = {
  USER: 'user',
  ASSISTANT: 'assistant',
  SYSTEM: 'system',
} as const

export const NICHE_DISPLAY: Record<string, string> = {
  dental: 'Dental',
  medspa: 'Med Spa',
  legal: 'Legal',
  home_services: 'Home Services',
  fitness: 'Fitness',
  chiropractic: 'Chiropractic',
  veterinary: 'Veterinary',
  real_estate: 'Real Estate',
  other: 'Other',
}

export const NICHE_COLORS: Record<string, string> = {
  dental: '#0EA5E9',
  medspa: '#EC4899',
  legal: '#8B5CF6',
  home_services: '#F59E0B',
  fitness: '#10B981',
  chiropractic: '#6366F1',
  veterinary: '#14B8A6',
  real_estate: '#F97316',
  other: '#6B7280',
}
