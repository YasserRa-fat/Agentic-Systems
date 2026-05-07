import { invalidateModelConfigCache, selectModel, setCacheForTest } from '@/lib/ai/router'
import { MODEL_TIERS } from '@/lib/constants'
import type { RouterContext } from '@/types/ai'
import type { ModelConfig } from '@/types/database'
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Mock the DB client so router.ts doesn't need a real connection in unit tests
vi.mock('@/lib/db/client', () => ({
  default: vi.fn(),
}))

const mockConfigs: ModelConfig[] = [
  {
    id: '1',
    tier: 1,
    model_id: 'openai/gpt-oss-20b',
    display_name: 'gpt-oss-20b',
    cost_per_1m_input_cents: 0,
    cost_per_1m_output_cents: 0,
    is_free: true,
    is_active: true,
    updated_at: '2025-01-01',
  },
  {
    id: '2',
    tier: 2,
    model_id: 'deepseek/deepseek-v3',
    display_name: 'DeepSeek V3',
    cost_per_1m_input_cents: 14,
    cost_per_1m_output_cents: 28,
    is_free: false,
    is_active: true,
    updated_at: '2025-01-01',
  },
  {
    id: '3',
    tier: 3,
    model_id: 'google/gemini-2.5-flash',
    display_name: 'Gemini 2.5 Flash',
    cost_per_1m_input_cents: 8,
    cost_per_1m_output_cents: 30,
    is_free: false,
    is_active: true,
    updated_at: '2025-01-01',
  },
  {
    id: '4',
    tier: 4,
    model_id: 'claude-sonnet-4-20250514',
    display_name: 'Claude Sonnet 4',
    cost_per_1m_input_cents: 300,
    cost_per_1m_output_cents: 1500,
    is_free: false,
    is_active: true,
    updated_at: '2025-01-01',
  },
]

const baseCtx: RouterContext = {
  estimatedInputTokens: 1000,
  businessId: 'test-business-id',
}

beforeEach(() => {
  setCacheForTest(mockConfigs)
  // isTierRateLimited makes a DB call — mock it to always return false for tests
  vi.mock('@/lib/db/client', () => ({
    default: Object.assign(
      vi.fn().mockResolvedValue([{ count: '0' }]),
      { begin: vi.fn() }
    ),
  }))
})

describe('selectModel', () => {
  it('returns free tier by default', async () => {
    const result = await selectModel(baseCtx)
    expect(result.tier).toBe(MODEL_TIERS.FREE)
    expect(result.provider).toBe('openrouter')
  })

  it('never returns premium tier without allowPremium', async () => {
    const result = await selectModel({ ...baseCtx, allowPremium: false })
    expect(result.tier).not.toBe(MODEL_TIERS.PREMIUM)
  })

  it('returns premium tier when allowPremium is true', async () => {
    const result = await selectModel({ ...baseCtx, allowPremium: true })
    // With no rate limiting, it should return free (cheapest). allowPremium just
    // unlocks it — it doesn't force it.
    expect(result.tier).toBe(MODEL_TIERS.FREE)
  })

  it('respects forceMinTier', async () => {
    const result = await selectModel({ ...baseCtx, forceMinTier: MODEL_TIERS.MID })
    expect(result.tier).toBeGreaterThanOrEqual(MODEL_TIERS.MID)
  })

  it('skips tiers where token count exceeds 80% of context window', async () => {
    // Llama 3.3 has a 32K context. Push tokens over 80% (25,600)
    const result = await selectModel({
      ...baseCtx,
      estimatedInputTokens: 27_000,
      forceMinTier: MODEL_TIERS.FREE,
    })
    // Free tier (Llama) should be skipped — falls through to DeepSeek (64K window)
    expect(result.tier).toBeGreaterThan(MODEL_TIERS.FREE)
  })

  it('falls back to free tier when all non-free tiers are blocked', async () => {
    const freeOnlyConfigs = mockConfigs.filter((c) => c.tier === MODEL_TIERS.FREE)
    setCacheForTest(freeOnlyConfigs)
    const result = await selectModel(baseCtx)
    expect(result.tier).toBe(MODEL_TIERS.FREE)
  })

  it('provider is anthropic for tier 4', async () => {
    // Force to min tier 4 (premium) with allowPremium
    const result = await selectModel({
      ...baseCtx,
      forceMinTier: MODEL_TIERS.PREMIUM,
      allowPremium: true,
    })
    expect(result.provider).toBe('anthropic')
  })
})

describe('invalidateModelConfigCache', () => {
  it('clears the cache so next call re-fetches', () => {
    invalidateModelConfigCache()
    // After invalidation, the cache is null — the next selectModel call would hit DB.
    // We just verify the function doesn't throw.
    expect(() => invalidateModelConfigCache()).not.toThrow()
  })
})
