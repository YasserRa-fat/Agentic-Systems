import { NextRequest } from 'next/server'
import { getBusinessById } from '@/lib/db/queries/businesses'
import { getActiveKnowledge } from '@/lib/db/queries/knowledge'
import { getActivePersona } from '@/lib/db/queries/personas'
import { getFaqsByBusiness } from '@/lib/db/queries/faqs'

// Polling fallback for clients that can't use Supabase Realtime
// (SSR contexts, older browsers, etc.)
export async function GET(request: NextRequest) {
  const businessId = request.nextUrl.searchParams.get('business_id')

  if (!businessId) {
    return Response.json({ error: 'business_id required' }, { status: 400 })
  }

  const business = await getBusinessById(businessId)
  if (!business) {
    return Response.json({ error: 'Not found' }, { status: 404 })
  }

  const [knowledge, persona, faqs] = await Promise.all([
    getActiveKnowledge(businessId),
    getActivePersona(businessId),
    getFaqsByBusiness(businessId),
  ])

  return Response.json({
    status: business.onboarding_status,
    has_knowledge: !!knowledge,
    has_persona: !!persona,
    faq_count: faqs.length,
    error: (business.settings as Record<string, string>)?.onboard_error ?? null,
  })
}
