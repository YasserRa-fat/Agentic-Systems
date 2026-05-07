// The financial control plane. Every OpenRouter call flows through here.
// A bug in this file costs real money — it's covered by unit tests.
//
// Model IDs come from the DB (model_config table), never hardcoded here.
// This means updating models requires a DB row update, not a redeploy.

import sql from '@/lib/db/client'
import type { ModelConfig } from '@/types/database'
import type { RouterContext, RouterDecision } from '@/types/ai'
import { MODEL_TIERS } from '@/lib/constants'

// In-memory cache for model configs — queried at most once per 5 minutes.
// Avoids a DB round-trip on every single chat message.
let configCache: ModelConfig[] | null = null
let cacheExpiresAt = 0

async function getModelConfigs(): Promise<ModelConfig[]> {
  const now = Date.now()
  if (configCache && now < cacheExpiresAt) {
    return configCache
  }

  const rows = await sql<ModelConfig[]>`
    SELECT * FROM model_config
    WHERE is_active = TRUE
    ORDER BY tier ASC
  `

  configCache = rows
  cacheExpiresAt = now + 5 * 60 * 1000 // 5 minute TTL
  return rows
}

// Exposed for testing — lets unit tests inject mock configs without mocking sql
export function setCacheForTest(configs: ModelConfig[]): void {
  configCache = configs
  cacheExpiresAt = Date.now() + 60 * 60 * 1000
}

// Check if a tier is near its rate limit.
// We count requests in the last 60 seconds from cost_log as a proxy.
// This is approximate — good enough for MVP, won't cause over-spending.
async function isTierRateLimited(
  modelId: string,
  rpmLimit: number
): Promise<boolean> {
  if (rpmLimit <= 0) return false

  try {
    const result = await sql<Array<{ count: string }>>`
      SELECT COUNT(*) as count
      FROM messages
      WHERE model_used = ${modelId}
        AND created_at > NOW() - INTERVAL '60 seconds'
    `
    return parseInt(result[0]?.count ?? '0', 10) >= rpmLimit
  } catch {
    // If the rate limit check fails, don't block the request
    return false
  }
}

export async function selectModel(ctx: RouterContext): Promise<RouterDecision> {
  const configs = await getModelConfigs()

  // Sort by tier ascending (cheapest first)
  const sorted = [...configs].sort((a, b) => a.tier - b.tier)

  // Determine the minimum tier we'll consider
  const minTier = ctx.forceMinTier ?? MODEL_TIERS.FREE

  for (const config of sorted) {
    // Never go below the forced minimum tier
    if (config.tier < minTier) continue

    // Never route to premium (Tier 4) without explicit opt-in.
    // This prevents accidental $15/1M-output bills.
    if (config.tier === MODEL_TIERS.PREMIUM && !ctx.allowPremium) continue

    // Skip if context window would be blown (leave 20% headroom)
    const contextWindowTokens = getContextWindow(config.model_id)
    if (ctx.estimatedInputTokens > contextWindowTokens * 0.8) continue

    // Skip if this tier is saturated (rate limited)
    const rateLimited = await isTierRateLimited(config.model_id, getRPMLimit(config.tier))
    if (rateLimited) continue

    return {
      tier: config.tier as RouterDecision['tier'],
      modelId: config.model_id,
      provider: config.tier === MODEL_TIERS.PREMIUM ? 'anthropic' : 'openrouter',
      config,
    }
  }

  // Safety fallback: always return the free tier if nothing else is viable.
  // We never want a user-facing chat to fail because of routing logic.
  const freeTier = sorted.find((c) => c.is_free) ?? sorted[0]
  return {
    tier: freeTier.tier as RouterDecision['tier'],
    modelId: freeTier.model_id,
    provider: 'openrouter',
    config: freeTier,
  }
}

// Context window sizes by model ID prefix (rough estimates for token math).
// The DB doesn't store this — it's stable enough to hardcode here.
function getContextWindow(modelId: string): number {
  if (modelId.includes('gemini-2.5')) return 100_000
  if (modelId.includes('claude')) return 200_000
  if (modelId.includes('deepseek')) return 64_000
  if (modelId.includes('llama-3.3')) return 32_000
  return 32_000 // conservative default
}

// RPM limits by tier (requests per minute)
function getRPMLimit(tier: number): number {
  const limits: Record<number, number> = {
    1: 10,  // free tier — conservative
    2: 60,
    3: 60,
    4: 50,
  }
  return limits[tier] ?? 10
}

// Invalidate the config cache (called after admin updates model_config)
export function invalidateModelConfigCache(): void {
  configCache = null
  cacheExpiresAt = 0
}
