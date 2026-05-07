import sql from '@/lib/db/client'
import type { ModelConfig } from '@/types/database'
import { invalidateModelConfigCache } from '@/lib/ai/router'

export async function getAllModelConfigs(): Promise<ModelConfig[]> {
  return sql<ModelConfig[]>`
    SELECT * FROM model_config ORDER BY tier ASC
  `
}

export async function updateModelConfig(
  tier: number,
  data: Partial<Pick<ModelConfig, 'model_id' | 'display_name' | 'cost_per_1m_input_cents' | 'cost_per_1m_output_cents' | 'is_active'>>
): Promise<void> {
  await sql`
    UPDATE model_config
    SET ${sql(data)}, updated_at = NOW()
    WHERE tier = ${tier}
  `
  // Invalidate the in-memory cache so the router picks up changes immediately
  invalidateModelConfigCache()
}
