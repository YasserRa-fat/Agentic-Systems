import sql from '@/lib/db/client'
import type { CostLog } from '@/types/database'

export async function getCostSummaryByBusiness(businessId: string): Promise<
  Array<{
    month: string
    model: string
    total_input_tokens: number
    total_output_tokens: number
    total_cost_cents: number
  }>
> {
  return sql`
    SELECT month, model, total_input_tokens, total_output_tokens, total_cost_cents
    FROM cost_log
    WHERE business_id = ${businessId}
    ORDER BY month DESC, total_cost_cents DESC
  `
}

export async function getGlobalCostSummary(): Promise<
  Array<{
    business_id: string
    business_name: string
    month: string
    total_cost_cents: number
    total_tokens: number
  }>
> {
  return sql`
    SELECT
      cl.business_id,
      b.name AS business_name,
      cl.month,
      SUM(cl.total_cost_cents) AS total_cost_cents,
      SUM(cl.total_input_tokens + cl.total_output_tokens) AS total_tokens
    FROM cost_log cl
    JOIN businesses b ON b.id = cl.business_id
    WHERE b.deleted_at IS NULL
    GROUP BY cl.business_id, b.name, cl.month
    ORDER BY cl.month DESC, total_cost_cents DESC
  `
}

// Reset the monthly cost counter on businesses at the start of a new month.
// Called by a cron job or admin action.
export async function resetMonthlyCounters(): Promise<void> {
  await sql`
    UPDATE businesses
    SET current_month_cost_cents = 0,
        updated_at = NOW()
    WHERE deleted_at IS NULL
  `
}
