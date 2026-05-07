import sql from '@/lib/db/client'
import type { Message } from '@/types/database'

// ON CONFLICT (id) DO NOTHING makes this fully idempotent.
// The client generates the UUID before sending, so retries are safe.
export async function upsertMessage(data: {
  id: string
  sessionId: string
  businessId: string
  role: 'user' | 'assistant'
  content: string
  modelUsed?: string
  inputTokens?: number
  outputTokens?: number
  costCents?: number
  latencyMs?: number
}): Promise<void> {
  await sql`
    INSERT INTO messages (
      id, session_id, business_id, role, content,
      model_used, input_tokens, output_tokens, cost_cents, latency_ms
    )
    VALUES (
      ${data.id},
      ${data.sessionId},
      ${data.businessId},
      ${data.role},
      ${data.content},
      ${data.modelUsed ?? null},
      ${data.inputTokens ?? null},
      ${data.outputTokens ?? null},
      ${data.costCents ?? 0},
      ${data.latencyMs ?? null}
    )
    ON CONFLICT (id) DO NOTHING
  `
}

export async function getConversationHistory(
  sessionId: string,
  limit = 20
): Promise<Message[]> {
  return sql<Message[]>`
    SELECT * FROM messages
    WHERE session_id = ${sessionId}
    ORDER BY created_at ASC
    LIMIT ${limit}
  `
}

// Admin: conversations grouped by session for a given business
export async function getConversationsByBusiness(
  businessId: string,
  params: { limit?: number; offset?: number } = {}
): Promise<
  Array<{
    session_id: string
    message_count: number
    started_at: string
    last_message: string
    total_cost_cents: number
  }>
> {
  const { limit = 20, offset = 0 } = params
  return sql`
    SELECT
      m.session_id,
      COUNT(m.id) AS message_count,
      MIN(m.created_at) AS started_at,
      MAX(m.content) FILTER (WHERE m.role = 'assistant') AS last_message,
      SUM(m.cost_cents) AS total_cost_cents
    FROM messages m
    WHERE m.business_id = ${businessId}
    GROUP BY m.session_id
    ORDER BY MAX(m.created_at) DESC
    LIMIT ${limit}
    OFFSET ${offset}
  `
}
