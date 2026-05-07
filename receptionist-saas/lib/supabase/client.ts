'use client'

// Browser-side Supabase client — ONLY for auth and Realtime.
// All data queries go through lib/db/client.ts (postgres.js).

import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
