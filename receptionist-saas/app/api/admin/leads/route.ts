import { NextRequest } from 'next/server'
import { requireAdminAuth, AuthError } from '@/lib/supabase/auth-guard'
import { listLeads } from '@/lib/db/queries/leads'

export async function GET(request: NextRequest) {
  try {
    await requireAdminAuth()
  } catch (err) {
    if (err instanceof AuthError) return err.toResponse()
    throw err
  }

  const searchParams = request.nextUrl.searchParams
  const businessId = searchParams.get('business_id') ?? undefined
  const status = searchParams.get('status') ?? undefined
  const page = parseInt(searchParams.get('page') ?? '1', 10)
  const limit = 20
  const offset = (page - 1) * limit

  const { leads, total } = await listLeads({ businessId, status, limit, offset })

  return Response.json({
    leads,
    total,
    page,
    total_pages: Math.ceil(total / limit),
  })
}
