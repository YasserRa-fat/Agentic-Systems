import sql from '@/lib/db/client'
import type { Lead } from '@/types/database'

export async function createLead(data: {
  businessId: string
  sessionId?: string
  name?: string
  email?: string
  phone?: string
  message?: string
  source?: string
}): Promise<Lead> {
  const rows = await sql<Lead[]>`
    INSERT INTO leads (business_id, session_id, name, email, phone, message, source)
    VALUES (
      ${data.businessId},
      ${data.sessionId ?? null},
      ${data.name ?? null},
      ${data.email ?? null},
      ${data.phone ?? null},
      ${data.message ?? null},
      ${data.source ?? 'chatbot'}
    )
    RETURNING *
  `
  return rows[0]
}

export async function listLeads(params: {
  businessId?: string
  status?: string
  limit?: number
  offset?: number
}): Promise<{ leads: Lead[]; total: number }> {
  const { businessId, status, limit = 20, offset = 0 } = params

  const businessClause = businessId
    ? sql`AND l.business_id = ${businessId}`
    : sql``
  const statusClause = status ? sql`AND l.status = ${status}` : sql``

  const rows = await sql<(Lead & { total_count: number })[]>`
    SELECT l.*, COUNT(*) OVER() AS total_count
    FROM leads l
    WHERE l.deleted_at IS NULL
    ${businessClause}
    ${statusClause}
    ORDER BY l.created_at DESC
    LIMIT ${limit}
    OFFSET ${offset}
  `

  const total = rows[0]?.total_count ?? 0
  return {
    leads: rows.map(({ total_count: _, ...l }) => l as Lead),
    total: Number(total),
  }
}

export async function updateLeadStatus(
  id: string,
  status: Lead['status']
): Promise<void> {
  await sql`
    UPDATE leads
    SET status = ${status}, updated_at = NOW()
    WHERE id = ${id}
  `
}

export async function hasLeadForSession(sessionId: string): Promise<boolean> {
  const rows = await sql<Array<{ count: number }>>`
    SELECT COUNT(*) AS count FROM leads
    WHERE session_id = ${sessionId}
      AND deleted_at IS NULL
  `
  return (rows[0]?.count ?? 0) > 0
}
