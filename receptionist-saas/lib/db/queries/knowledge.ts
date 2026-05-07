import sql from '@/lib/db/client'
import type { KnowledgeStore } from '@/types/database'

export async function getActiveKnowledge(
  businessId: string
): Promise<KnowledgeStore | null> {
  const rows = await sql<KnowledgeStore[]>`
    SELECT * FROM knowledge_store
    WHERE business_id = ${businessId}
      AND is_active = TRUE
    ORDER BY version DESC
    LIMIT 1
  `
  return rows[0] ?? null
}

export async function upsertKnowledge(data: {
  businessId: string
  rawContent: string
  generatedBy: string
  metadata?: Record<string, unknown>
}): Promise<KnowledgeStore> {
  // Get current max version, then create version + 1
  const current = await sql<Array<{ max_version: number }>>`
    SELECT COALESCE(MAX(version), 0) AS max_version
    FROM knowledge_store
    WHERE business_id = ${data.businessId}
  `
  const newVersion = (current[0]?.max_version ?? 0) + 1

  // Mark previous versions inactive
  await sql`
    UPDATE knowledge_store
    SET is_active = FALSE
    WHERE business_id = ${data.businessId}
  `

  const rows = await sql<KnowledgeStore[]>`
    INSERT INTO knowledge_store (business_id, version, is_active, generated_by, raw_content, metadata)
    VALUES (
      ${data.businessId},
      ${newVersion},
      TRUE,
      ${data.generatedBy},
      ${data.rawContent},
      ${JSON.stringify(data.metadata ?? {})}
    )
    RETURNING *
  `
  return rows[0]
}
