import { describe, it, expect, vi, beforeEach } from 'vitest'

// Rate limit depends on DB — mock the client
vi.mock('@/lib/db/client', () => {
  const mockSql = Object.assign(vi.fn(), {
    begin: vi.fn(),
  })
  return { default: mockSql }
})

import sql from '@/lib/db/client'
import { checkRateLimit } from '@/lib/rate-limit'

const SESSION_ID = 'test-session-id'
const LIMIT = 20

type TxFn = (tx: typeof sql) => Promise<unknown>

beforeEach(() => {
  vi.clearAllMocks()
})

function makeBegin(rows: Record<string, unknown>[], updateResult: unknown[] = []) {
  return vi.fn().mockImplementation(async (fn: TxFn) => {
    const tx = Object.assign(vi.fn(), { begin: vi.fn() })
    tx.mockResolvedValueOnce(rows)
    tx.mockResolvedValueOnce(updateResult)
    return fn(tx as unknown as typeof sql)
  })
}

describe('checkRateLimit', () => {
  it('allows request when under limit', async () => {
    const mockSession = [
      {
        rate_limit_count: 5,
        rate_window_start: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      },
    ]
    ;(sql as unknown as { begin: typeof vi.fn }).begin = makeBegin(mockSession)

    const result = await checkRateLimit({ sessionId: SESSION_ID, limitPerHour: LIMIT })
    expect(result.allowed).toBe(true)
    expect(result.remaining).toBeGreaterThan(0)
  })

  it('blocks request when at limit', async () => {
    const mockSession = [
      {
        rate_limit_count: 20,
        rate_window_start: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      },
    ]
    ;(sql as unknown as { begin: typeof vi.fn }).begin = makeBegin(mockSession)

    const result = await checkRateLimit({ sessionId: SESSION_ID, limitPerHour: LIMIT })
    expect(result.allowed).toBe(false)
    expect(result.remaining).toBe(0)
  })

  it('resets count when window has expired (1 hour)', async () => {
    const mockSession = [
      {
        rate_limit_count: 20,
        rate_window_start: new Date(Date.now() - 90 * 60 * 1000).toISOString(), // 90 min ago
      },
    ]
    ;(sql as unknown as { begin: typeof vi.fn }).begin = makeBegin(mockSession)

    const result = await checkRateLimit({ sessionId: SESSION_ID, limitPerHour: LIMIT })
    // Window expired — counter reset, so request is allowed
    expect(result.allowed).toBe(true)
  })

  it('allows when session does not exist yet', async () => {
    // Empty rows = session not found
    ;(sql as unknown as { begin: typeof vi.fn }).begin = makeBegin([])

    const result = await checkRateLimit({ sessionId: 'new-session', limitPerHour: LIMIT })
    expect(result.allowed).toBe(true)
  })

  it('uses RATE_LIMIT_MESSAGES_PER_HOUR as default limit', async () => {
    const mockSession = [
      {
        rate_limit_count: 5,
        rate_window_start: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      },
    ]
    ;(sql as unknown as { begin: typeof vi.fn }).begin = makeBegin(mockSession)

    // Call without explicit limitPerHour
    const result = await checkRateLimit({ sessionId: SESSION_ID })
    expect(result.allowed).toBe(true)
  })
})
