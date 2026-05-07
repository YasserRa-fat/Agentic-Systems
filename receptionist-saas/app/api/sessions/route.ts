import { NextRequest } from 'next/server'
import { SessionRequestSchema } from '@/lib/validations/chat'
import { createSession, getSession } from '@/lib/db/queries/sessions'
import { getBusinessById } from '@/lib/db/queries/businesses'

export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = SessionRequestSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 422 })
  }

  const { business_id, session_id, visitor_fingerprint } = parsed.data

  // Verify the business exists before creating a session for it
  const business = await getBusinessById(business_id)
  if (!business) {
    return Response.json({ error: 'Business not found' }, { status: 404 })
  }
  if (business.onboarding_status !== 'active') {
    return Response.json({ error: 'This chatbot is not active yet' }, { status: 403 })
  }

  const session = await createSession({
    id: session_id,
    businessId: business_id,
    visitorFingerprint: visitor_fingerprint,
  })

  return Response.json({
    session_id: session.id,
    message_count: session.message_count,
    is_converted: session.converted,
    business_id: session.business_id,
  })
}
