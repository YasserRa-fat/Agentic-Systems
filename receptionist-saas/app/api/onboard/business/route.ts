import { NextRequest } from 'next/server'
import { z } from 'zod'
import { createBusiness, updateBusinessSettings } from '@/lib/db/queries/businesses'
import { generateId, slugify } from '@/lib/utils'

const CreateBusinessSchema = z.object({
  name: z.string().min(2).max(100),
  niche: z.string().min(2).max(50),
  owner_email: z.string().email(),
  owner_name: z.string().min(2).max(100).optional(),
  website_url: z.string().url().optional().or(z.literal('')).optional(),
})

export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = CreateBusinessSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json(
      { error: 'Validation failed', details: parsed.error.flatten() },
      { status: 422 }
    )
  }

  const data = parsed.data
  const id = generateId()
  const slug = slugify(data.name) + '-' + id.slice(0, 6)

  const business = await createBusiness({
    id,
    slug,
    name: data.name,
    niche: data.niche,
    owner_email: data.owner_email,
    owner_name: data.owner_name,
    website_url: data.website_url || undefined,
  })

  return Response.json({ business, id, slug }, { status: 201 })
}

const UpdateSettingsSchema = z.object({
  business_id: z.string().uuid(),
  settings: z.record(z.unknown()),
})

export async function PUT(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = UpdateSettingsSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json(
      { error: 'Validation failed', details: parsed.error.flatten() },
      { status: 422 }
    )
  }

  await updateBusinessSettings(parsed.data.business_id, parsed.data.settings)
  return Response.json({ success: true })
}
