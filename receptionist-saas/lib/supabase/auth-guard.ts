// Shared admin auth check used by all /api/admin/* routes.
// Returns the authenticated user or throws a 401 Response.

import { createClient } from './server'

export async function requireAdminAuth(): Promise<{ id: string; email: string }> {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    throw new AuthError()
  }

  return { id: user.id, email: user.email ?? '' }
}

export class AuthError extends Error {
  constructor() {
    super('Unauthorized')
    this.name = 'AuthError'
  }

  toResponse(): Response {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
}
