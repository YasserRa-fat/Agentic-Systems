import { NextRequest } from 'next/server'
import { requireAdminAuth, AuthError } from '@/lib/supabase/auth-guard'
import { getGlobalCostSummary, getCostSummaryByBusiness } from '@/lib/db/queries/cost'

export async function GET(request: NextRequest) {
  try {
    await requireAdminAuth()
  } catch (err) {
    if (err instanceof AuthError) return err.toResponse()
    throw err
  }

  const businessId = request.nextUrl.searchParams.get('business_id')

  if (businessId) {
    const costs = await getCostSummaryByBusiness(businessId)
    return Response.json({ costs })
  }

  const costs = await getGlobalCostSummary()
  return Response.json({ costs })
}
