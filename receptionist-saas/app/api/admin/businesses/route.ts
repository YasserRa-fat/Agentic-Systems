import { NextRequest } from 'next/server'
import { requireAdminAuth, AuthError } from '@/lib/supabase/auth-guard'
import { listBusinessesWithStats } from '@/lib/db/queries/businesses'

export async function GET(request: NextRequest) {
  try {
    await requireAdminAuth()
  } catch (err) {
    if (err instanceof AuthError) return err.toResponse()
    throw err
  }

  const page = parseInt(request.nextUrl.searchParams.get('page') ?? '1', 10)
  const limit = 20
  const offset = (page - 1) * limit

  const { businesses, total } = await listBusinessesWithStats({ limit, offset })

  return Response.json({
    businesses,
    total,
    page,
    total_pages: Math.ceil(total / limit),
  })
}
