import { NextRequest } from 'next/server'
import { LeadCaptureSchema } from '@/lib/validations/lead'
import { createLead, hasLeadForSession } from '@/lib/db/queries/leads'
import { getBusinessById } from '@/lib/db/queries/businesses'
import { markSessionConverted } from '@/lib/db/queries/sessions'

export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = LeadCaptureSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 422 })
  }

  const { session_id, business_id, name, email, phone, message } = parsed.data

  // One lead per session — prevents spamming the form
  const alreadyCaptured = await hasLeadForSession(session_id)
  if (alreadyCaptured) {
    return Response.json(
      { success: true, message: 'Already captured' },
      { status: 200 }
    )
  }

  const business = await getBusinessById(business_id)
  if (!business || business.onboarding_status !== 'active') {
    return Response.json({ error: 'Business not found' }, { status: 404 })
  }

  // Store the lead
  const lead = await createLead({
    businessId: business_id,
    sessionId: session_id,
    name: name?.trim(),
    email: email?.trim().toLowerCase(),
    phone: phone?.trim(),
    message: message?.trim(),
  })

  // Mark session as converted so the lead capture form stops showing
  await markSessionConverted(session_id)

  // PHASE_EMAIL: send notification email to business owner via Resend
  // Deferred to avoid blocking the response on email delivery

  return Response.json({ success: true, lead_id: lead.id }, { status: 201 })
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}
