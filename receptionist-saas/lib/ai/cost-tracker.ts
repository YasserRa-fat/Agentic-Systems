// Cost calculation and logging.
// All costs stored in cents (integer) to avoid floating-point drift.

import sql from '@/lib/db/client'
import type { ModelConfig } from '@/types/database'
import type { CostEntry } from '@/types/ai'
import { currentMonthKey } from '@/lib/utils'

// Calculate cost in cents for a completion.
// cost_per_1m_input_cents and cost_per_1m_output_cents are stored per million tokens.
export function calculateCostCents(
  inputTokens: number,
  outputTokens: number,
  config: ModelConfig
): number {
  const inputCost =
    (inputTokens / 1_000_000) * config.cost_per_1m_input_cents
  const outputCost =
    (outputTokens / 1_000_000) * config.cost_per_1m_output_cents
  return Math.ceil(inputCost + outputCost) // round up to avoid under-billing
}

// Upsert cost into cost_log (aggregate per business/month/model).
// Also bumps the business's current_month_cost_cents counter.
export async function logCost(entry: CostEntry): Promise<void> {
  const month = currentMonthKey()

  await sql`
    INSERT INTO cost_log (business_id, month, model, total_input_tokens, total_output_tokens, total_cost_cents)
    VALUES (
      ${entry.businessId},
      ${month},
      ${entry.model},
      ${entry.inputTokens},
      ${entry.outputTokens},
      ${entry.costCents}
    )
    ON CONFLICT (business_id, month, model)
    DO UPDATE SET
      total_input_tokens  = cost_log.total_input_tokens  + EXCLUDED.total_input_tokens,
      total_output_tokens = cost_log.total_output_tokens + EXCLUDED.total_output_tokens,
      total_cost_cents    = cost_log.total_cost_cents    + EXCLUDED.total_cost_cents,
      updated_at          = NOW()
  `

  // Keep the running total on the business row for quick budget checks
  await sql`
    UPDATE businesses
    SET current_month_cost_cents = current_month_cost_cents + ${entry.costCents}
    WHERE id = ${entry.businessId}
  `
}

// Check whether a business has exceeded (or nearly exceeded) its monthly limit.
// Returns the % used (0-100+) so the router can downgrade gracefully.
export async function checkBudgetStatus(businessId: string): Promise<{
  limitCents: number
  usedCents: number
  percentUsed: number
  isOverLimit: boolean
  shouldDowngrade: boolean // true when over 90% used
}> {
  const result = await sql<
    Array<{ monthly_cost_limit_cents: number; current_month_cost_cents: number }>
  >`
    SELECT monthly_cost_limit_cents, current_month_cost_cents
    FROM businesses
    WHERE id = ${businessId}
    LIMIT 1
  `

  if (!result.length) {
    return {
      limitCents: 500,
      usedCents: 0,
      percentUsed: 0,
      isOverLimit: false,
      shouldDowngrade: false,
    }
  }

  const { monthly_cost_limit_cents: limitCents, current_month_cost_cents: usedCents } =
    result[0]
  const percentUsed = limitCents > 0 ? (usedCents / limitCents) * 100 : 0

  return {
    limitCents,
    usedCents,
    percentUsed,
    isOverLimit: usedCents >= limitCents,
    shouldDowngrade: percentUsed >= 90,
  }
}
