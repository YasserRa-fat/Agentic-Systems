import postgres from 'postgres'

// Single postgres.js connection pool for the entire app.
// Using postgres.js (not supabase-js) means swapping to any Postgres host
// is a one-line DATABASE_URL change — no code changes required.

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is not set')
}

// Connection pool: 10 max connections is reasonable for a single Vercel function
// instance. Vercel Edge Functions can't use this — the chat route must use
// nodejs runtime (enforced by serverExternalPackages in next.config.ts).
const sql = postgres(process.env.DATABASE_URL, {
  max: 10,
  ssl: process.env.NODE_ENV === 'production' ? 'require' : false,
  idle_timeout: 20,
  connect_timeout: 10,
})

export default sql
