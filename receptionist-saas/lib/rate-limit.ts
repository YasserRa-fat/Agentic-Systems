// Sliding-window rate limiter using Postgres row locking.
// No Redis required for MVP. The FOR UPDATE lock on the sessions row
// prevents race conditions — at the cost of one extra DB round-trip per request.
//
// Known limitation: at very high concurrency on a single session, the row lock
// becomes a bottleneck. For MVP scale (<50 concurrent users per business) this
// is negligible. Upgrade path: swap the Supabase counter for Upstash Redis.

import sql from '@/lib/db/client'
import { RATE_LIMIT_MESSAGES_PER_HOUR } from '@/lib/constants'

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetAt: Date
}

export async function checkRateLimit(params: {
  sessionId: string
  limitPerHour?: number
}): Promise<RateLimitResult> {
  const { sessionId, limitPerHour = RATE_LIMIT_MESSAGES_PER_HOUR } = params

  // Use a transaction with FOR UPDATE to make the check-and-increment atomic
  const result = await sql.begin(async (tx) => {
    const rows = await tx<
      Array<{ rate_limit_count: number; rate_window_start: string }>
    >`
      SELECT rate_limit_count, rate_window_start
      FROM sessions
      WHERE id = ${sessionId}
      FOR UPDATE
      LIMIT 1
    `

    if (!rows.length) {
      // Session doesn't exist — allow and let the sessions route create it
      return { allowed: true, remaining: limitPerHour - 1, resetAt: new Date() }
    }

    const row = rows[0]
    const windowStart = new Date(row.rate_window_start)
    const now = new Date()
    const oneHourMs = 60 * 60 * 1000

    const windowExpired = now.getTime() - windowStart.getTime() > oneHourMs

    if (windowExpired) {
      // Reset the window
      await tx`
        UPDATE sessions
        SET rate_limit_count = 1,
            rate_window_start = NOW()
        WHERE id = ${sessionId}
      `
      const resetAt = new Date(now.getTime() + oneHourMs)
      return { allowed: true, remaining: limitPerHour - 1, resetAt }
    }

    if (row.rate_limit_count >= limitPerHour) {
      const resetAt = new Date(windowStart.getTime() + oneHourMs)
      return { allowed: false, remaining: 0, resetAt }
    }

    await tx`
      UPDATE sessions
      SET rate_limit_count = rate_limit_count + 1
      WHERE id = ${sessionId}
    `

    const resetAt = new Date(windowStart.getTime() + oneHourMs)
    return {
      allowed: true,
      remaining: limitPerHour - row.rate_limit_count - 1,
      resetAt,
    }
  })

  return result
}
