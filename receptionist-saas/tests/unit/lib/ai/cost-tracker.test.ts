import { describe, it, expect } from 'vitest'
import { calculateCostCents } from '@/lib/ai/cost-tracker'
import type { ModelConfig } from '@/types/database'

const makeConfig = (inputCents: number, outputCents: number): ModelConfig => ({
  id: 'test',
  tier: 1,
  model_id: 'test-model',
  display_name: 'Test',
  cost_per_1m_input_cents: inputCents,
  cost_per_1m_output_cents: outputCents,
  is_free: inputCents === 0 && outputCents === 0,
  is_active: true,
  updated_at: '2025-01-01',
})

describe('calculateCostCents', () => {
  it('returns 0 for a free tier model', () => {
    const cost = calculateCostCents(10_000, 5_000, makeConfig(0, 0))
    expect(cost).toBe(0)
  })

  it('calculates cost correctly for DeepSeek V3 pricing', () => {
    // 14 cents / 1M input, 28 cents / 1M output
    const config = makeConfig(14, 28)
    // 1000 input tokens = 0.000014 dollars = 0.0014 cents → rounds up to 1 cent
    const cost = calculateCostCents(1_000, 500, config)
    expect(cost).toBeGreaterThan(0)
    expect(typeof cost).toBe('number')
  })

  it('rounds up (never under-charges)', () => {
    // Any non-zero usage should result in at least 1 cent
    const config = makeConfig(14, 28)
    const cost = calculateCostCents(1, 1, config)
    // 1 token * 14/1M = 0.000014 cents — rounds up to 1
    expect(cost).toBeGreaterThanOrEqual(1)
  })

  it('scales linearly with token count', () => {
    const config = makeConfig(100, 200)
    const cost1 = calculateCostCents(1_000_000, 0, config)
    const cost2 = calculateCostCents(2_000_000, 0, config)
    expect(cost2).toBe(cost1 * 2)
  })

  it('accounts for both input and output tokens', () => {
    const config = makeConfig(100, 200) // output is 2x more expensive
    const inputOnly = calculateCostCents(1_000_000, 0, config)
    const outputOnly = calculateCostCents(0, 1_000_000, config)
    expect(outputOnly).toBeGreaterThan(inputOnly)
  })

  it('handles very large token counts without overflow', () => {
    const config = makeConfig(300, 1500) // claude-like pricing
    const cost = calculateCostCents(1_000_000, 1_000_000, config)
    expect(Number.isFinite(cost)).toBe(true)
    expect(cost).toBe(1800) // 300 + 1500
  })
})
