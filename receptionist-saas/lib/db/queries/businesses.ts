import sql from '@/lib/db/client'
import type { Business, BusinessSummary } from '@/types/database'

export async function getBusinessBySlug(slug: string): Promise<Business | null> {
  const rows = await sql<Business[]>`
    SELECT * FROM businesses
    WHERE slug = ${slug}
      AND deleted_at IS NULL
    LIMIT 1
  `
  return rows[0] ?? null
}

export async function getBusinessById(id: string): Promise<Business | null> {
  const rows = await sql<Business[]>`
    SELECT * FROM businesses
    WHERE id = ${id}
      AND deleted_at IS NULL
    LIMIT 1
  `
  return rows[0] ?? null
}

export async function createBusiness(data: {
  id: string
  slug: string
  name: string
  niche: string
  owner_email: string
  owner_name?: string
  website_url?: string
  settings?: Record<string, unknown>
}): Promise<Business> {
  const rows = await sql<Business[]>`
    INSERT INTO businesses ${sql({
      id: data.id,
      slug: data.slug,
      name: data.name,
      niche: data.niche,
      owner_email: data.owner_email,
      owner_name: data.owner_name ?? null,
      website_url: data.website_url ?? null,
      settings: data.settings ? JSON.stringify(data.settings) : '{}',
    })}
    ON CONFLICT (id) DO UPDATE SET
      name         = EXCLUDED.name,
      niche        = EXCLUDED.niche,
      owner_email  = EXCLUDED.owner_email,
      updated_at   = NOW()
    RETURNING *
  `
  return rows[0]
}

export async function updateBusinessStatus(
  id: string,
  status: Business['onboarding_status'],
  extra?: Partial<Pick<Business, 'settings'>>
): Promise<void> {
  if (extra?.settings) {
    await sql`
      UPDATE businesses
      SET onboarding_status = ${status},
          settings = settings || ${JSON.stringify(extra.settings)}::jsonb,
          updated_at = NOW()
      WHERE id = ${id}
    `
  } else {
    await sql`
      UPDATE businesses
      SET onboarding_status = ${status},
          updated_at = NOW()
      WHERE id = ${id}
    `
  }
}

export async function updateBusinessSettings(
  id: string,
  settings: Record<string, unknown>
): Promise<void> {
  await sql`
    UPDATE businesses
    SET settings   = settings || ${JSON.stringify(settings)}::jsonb,
        updated_at = NOW()
    WHERE id = ${id}
  `
}

// Admin: paginated list with lead and conversation counts
export async function listBusinessesWithStats(params: {
  limit?: number
  offset?: number
  includeDeleted?: boolean
}): Promise<{ businesses: BusinessSummary[]; total: number }> {
  const { limit = 20, offset = 0, includeDeleted = false } = params

  const deletedClause = includeDeleted ? sql`` : sql`AND b.deleted_at IS NULL`

  const rows = await sql<(BusinessSummary & { total_count: number })[]>`
    SELECT
      b.*,
      COUNT(DISTINCT l.id) FILTER (WHERE l.deleted_at IS NULL) AS lead_count,
      COUNT(DISTINCT s.id) AS conversation_count,
      COALESCE((
        SELECT SUM(cl.total_cost_cents)
        FROM cost_log cl
        WHERE cl.business_id = b.id
          AND cl.month = TO_CHAR(NOW(), 'YYYY-MM')
      ), 0) AS monthly_cost_cents,
      COUNT(*) OVER() AS total_count
    FROM businesses b
    LEFT JOIN leads l ON l.business_id = b.id
    LEFT JOIN sessions s ON s.business_id = b.id
    WHERE TRUE ${deletedClause}
    GROUP BY b.id
    ORDER BY b.created_at DESC
    LIMIT ${limit}
    OFFSET ${offset}
  `

  const total = rows[0]?.total_count ?? 0
  return {
    businesses: rows.map(({ total_count: _, ...b }) => b as BusinessSummary),
    total: Number(total),
  }
}

export async function softDeleteBusiness(id: string): Promise<void> {
  await sql`
    UPDATE businesses
    SET deleted_at = NOW(),
        updated_at = NOW()
    WHERE id = ${id}
  `
}
