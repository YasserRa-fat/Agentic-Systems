# ReceptionistAI

**24/7 AI receptionist for service businesses.** Captures leads, answers questions, and books appointments — set up in 10 minutes.

Every bot is built from the client's actual website and business info. No generic scripts. No templates. The AI reads what the business actually does and creates a unique knowledge base, 20+ FAQs, and a custom bot personality.

---

## Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 App Router (TypeScript strict) |
| Styling | Tailwind CSS v4 + custom design tokens |
| AI | Vercel AI SDK v6 + OpenRouter (tiered routing) |
| Database | Postgres via postgres.js (direct connection) |
| Auth + Realtime | Supabase (Auth for admin, Realtime for onboarding progress) |
| Email | Resend |
| Tests | Vitest (unit) + Playwright (E2E) |
| Deploy | Vercel |

---

## Setup

### 1. Clone and install

```bash
git clone <repo>
cd receptionist-saas
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
# Fill in all values in .env.local
```

Required variables:
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` — from Supabase project settings
- `SUPABASE_SERVICE_ROLE_KEY` — from Supabase project settings (server-only)
- `DATABASE_URL` — direct Postgres URI from Supabase (or any Postgres host)
- `OPENROUTER_API_KEY` — from openrouter.ai
- `RESEND_API_KEY` — from resend.com
- `NEXT_PUBLIC_APP_URL` — your deployment URL (no trailing slash)

### 3. Run database migrations

From the Supabase dashboard → SQL Editor, run:

1. `supabase/migrations/20250507000000_initial_schema.sql`
2. `supabase/migrations/20250507000001_seed_models.sql`

Or using the Supabase CLI:
```bash
supabase db push
```

### 4. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/demo` | Live demo — 3 niche bots |
| `/onboard` | 6-step onboarding wizard |
| `/chat/[slug]` | Embeddable chat widget (iframe-safe) |
| `/pricing` | Pricing page with comparison table |
| `/thank-you` | Post-onboarding confirmation |
| `/admin` | Admin dashboard (requires auth) |
| `/admin/business/[id]` | Business detail: leads, FAQs, conversations, cost |
| `/login` | Admin login |

---

## Architecture

**AI routing** — Every chat request goes through `lib/ai/router.ts` which selects the cheapest viable model based on: token count, rate limits, and budget status. Model IDs live in the `model_config` DB table — no redeploy needed to swap models.

**Onboarding pipeline** — `POST /api/onboard/generate` returns immediately and runs the generation in the background (`after()` from `next/server`). The pipeline scrapes the website, calls the AI, and emits progress via Supabase Realtime. The browser subscribes via `useOnboardProgress()`.

**Database portability** — All data queries use postgres.js with a single `DATABASE_URL`. Supabase is only used for Auth and Realtime. To migrate to another Postgres host, change one env var.

**SSRF prevention** — The scraper (`lib/ai/scraper.ts`) blocks private IP addresses (10.x, 192.168.x, 127.x, 169.254.x) before making any fetch request.

**Idempotent writes** — Messages use client-generated UUIDs with `ON CONFLICT (id) DO NOTHING`. All other writes use `ON CONFLICT DO UPDATE`. Retrying any operation is always safe.

---

## Development

```bash
npm run dev          # Start dev server
npm run typecheck    # TypeScript type check
npm run lint         # ESLint
npm run test         # Vitest unit tests
npm run test:watch   # Vitest watch mode
npm run test:e2e     # Playwright E2E tests (requires running server)
npm run export-csv   # Export leads + conversations to zip
```

---

## Deployment

Designed for Vercel. Set all environment variables in the Vercel dashboard.

```bash
vercel --prod
```

The `next.config.ts` sets:
- `serverExternalPackages: ['postgres']` — required for postgres.js in serverless
- Custom headers for `/chat/:slug*` — allows iframe embedding from any domain

---

## Backup

```bash
./scripts/backup.sh
```

Dumps the public schema to `./backups/backup_YYYYMMDD_HHMMSS.sql.gz`. Keeps the last 30 backups.

---

## Migrating Away from Supabase

See `scripts/migrate-away.md` — it is a 4-step process. One env var change is all the code requires.

---

## Sales Resources

The `sales-kit/` directory contains:

- `cold-outreach-linkedin.md` — 5 niche-specific LinkedIn messages
- `cold-outreach-email.md` — 3 cold email variants
- `demo-script.md` — 10-minute live demo walkthrough
- `pricing-guide.md` — Objection handling and upsell tactics
- `niche-faq-seeds.json` — 15 FAQs each for dental, med spa, and legal
- `onboarding-email-templates.md` — Welcome, go-live, and 30-day check-in emails
