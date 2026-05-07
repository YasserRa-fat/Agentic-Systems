import sql from '@/lib/db/client'
import type { FaqPair } from '@/types/database'

export async function getFaqsByBusiness(businessId: string): Promise<FaqPair[]> {
  return sql<FaqPair[]>`
    SELECT * FROM faq_pairs
    WHERE business_id = ${businessId}
      AND deleted_at IS NULL
    ORDER BY hit_count DESC, created_at ASC
  `
}

// Bulk upsert: existing FAQs for this business+version are replaced.
// Uses normalized question as the conflict key.
export async function bulkUpsertFaqs(
  businessId: string,
  version: number,
  pairs: Array<{ question: string; answer: string; category?: string }>
): Promise<void> {
  if (!pairs.length) return

  // Soft-delete previous version FAQs for this business
  await sql`
    UPDATE faq_pairs
    SET deleted_at = NOW()
    WHERE business_id = ${businessId}
      AND knowledge_store_version = ${version - 1}
      AND deleted_at IS NULL
  `

  // Bulk insert new FAQs
  const rows = pairs.map((p) => ({
    business_id: businessId,
    knowledge_store_version: version,
    question: p.question,
    answer: p.answer,
    category: p.category ?? null,
  }))

  await sql`INSERT INTO faq_pairs ${sql(rows)}`
}

export async function incrementFaqHit(faqId: string): Promise<void> {
  await sql`
    UPDATE faq_pairs
    SET hit_count = hit_count + 1
    WHERE id = ${faqId}
  `
}
