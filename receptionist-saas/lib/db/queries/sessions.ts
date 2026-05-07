import sql from '@/lib/db/client'
import type { Session } from '@/types/database'

export async function createSession(data: {
  id: string
  businessId: string
  visitorFingerprint?: string
  channel?: string
}): Promise<Session> {
  const rows = await sql<Session[]>`
    INSERT INTO sessions (id, business_id, visitor_fingerprint, channel)
    VALUES (${data.id}, ${data.businessId}, ${data.visitorFingerprint ?? null}, ${data.channel ?? 'web'})
    ON CONFLICT (id) DO UPDATE SET
      last_active_at = NOW()
    RETURNING *
  `
  return rows[0]
}

export async function getSession(id: string): Promise<Session | null> {
  const rows = await sql<Session[]>`
    SELECT * FROM sessions WHERE id = ${id} LIMIT 1
  `
  return rows[0] ?? null
}

export async function updateSessionActivity(id: string): Promise<void> {
  await sql`
    UPDATE sessions
    SET last_active_at = NOW()
    WHERE id = ${id}
  `
}

export async function markSessionConverted(id: string): Promise<void> {
  await sql`
    UPDATE sessions
    SET converted = TRUE, last_active_at = NOW()
    WHERE id = ${id}
  `
}

export async function incrementMessageCount(id: string): Promise<number> {
  const rows = await sql<Array<{ message_count: number }>>`
    UPDATE sessions
    SET message_count = message_count + 1,
        last_active_at = NOW()
    WHERE id = ${id}
    RETURNING message_count
  `
  return rows[0]?.message_count ?? 1
}
