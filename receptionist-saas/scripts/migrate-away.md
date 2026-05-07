# Migrating Away from Supabase

This platform uses Supabase only for Auth and Realtime broadcast. All business data lives in a standard Postgres database accessed via postgres.js. Migrating to any Postgres host takes about 15 minutes.

## Step 1 — Export your data from Supabase

```bash
# From the Supabase dashboard → Settings → Database → Connection string (URI)
# Then run:
pg_dump --no-owner --no-acl --schema=public "$SUPABASE_DATABASE_URL" > backup.sql
```

Or use the `scripts/backup.sh` script included in this repo.

## Step 2 — Spin up a new Postgres instance

Any of these work:
- Neon (serverless, great for Vercel)
- Railway (simple setup)
- Render (PostgreSQL service)
- AWS RDS (production-grade)
- Any self-hosted Postgres 14+

## Step 3 — Restore the backup

```bash
psql "$NEW_DATABASE_URL" < backup.sql
```

## Step 4 — Update the single environment variable

In your Vercel dashboard (or `.env.local`):

```bash
DATABASE_URL=postgresql://user:pass@your-new-host/dbname
```

That's it. No code changes required. The postgres.js client reads only `DATABASE_URL`.

## Step 5 — Replace Auth and Realtime (if needed)

If you want to remove Supabase entirely:

**Auth:** Replace `createServerClient()` calls in `lib/supabase/server.ts` with any JWT-based auth library (NextAuth.js, Clerk, etc.). The admin layout just needs `await getUser()` to return a user object or null.

**Realtime:** Replace `emitOnboardProgress()` in `lib/supabase/realtime.ts` and the `useOnboardProgress()` hook with Server-Sent Events or WebSockets. The interface is simple: emit a JSON payload with `{ step, progress, message }` to a channel identified by `businessId`.

## What this migration does NOT affect

- All chat logic
- All lead capture
- All AI routing and cost tracking
- All DB schema and queries
- All email sending
