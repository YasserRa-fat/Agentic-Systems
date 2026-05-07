import { NextRequest } from 'next/server'
import { requireAdminAuth, AuthError } from '@/lib/supabase/auth-guard'
import {
  getBusinessById,
  updateBusinessSettings,
  updateBusinessStatus,
  softDeleteBusiness,
} from '@/lib/db/queries/businesses'
import { getActivePersona } from '@/lib/db/queries/personas'
import { getActiveKnowledge } from '@/lib/db/queries/knowledge'
import { getFaqsByBusiness } from '@/lib/db/queries/faqs'
import { getCostSummaryByBusiness } from '@/lib/db/queries/cost'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminAuth()
  } catch (err) {
    if (err instanceof AuthError) return err.toResponse()
    throw err
  }

  const { id } = await params
  const business = await getBusinessById(id)
  if (!business) return Response.json({ error: 'Not found' }, { status: 404 })

  const [persona, knowledge, faqs, costs] = await Promise.all([
    getActivePersona(id),
    getActiveKnowledge(id),
    getFaqsByBusiness(id),
    getCostSummaryByBusiness(id),
  ])

  return Response.json({ business, persona, knowledge, faqs, costs })
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminAuth()
  } catch (err) {
    if (err instanceof AuthError) return err.toResponse()
    throw err
  }

  const { id } = await params
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  // Allow updating settings and status fields
  if (body.settings && typeof body.settings === 'object') {
    await updateBusinessSettings(id, body.settings as Record<string, unknown>)
  }
  if (body.status && typeof body.status === 'string') {
    await updateBusinessStatus(id, body.status as 'active' | 'paused' | 'pending' | 'generating' | 'failed')
  }

  const business = await getBusinessById(id)
  return Response.json({ business })
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminAuth()
  } catch (err) {
    if (err instanceof AuthError) return err.toResponse()
    throw err
  }

  const { id } = await params
  await softDeleteBusiness(id)
  return Response.json({ success: true })
}
