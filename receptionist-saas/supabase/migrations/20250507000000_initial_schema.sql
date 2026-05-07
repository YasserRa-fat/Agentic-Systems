-- ============================================================================
-- AI Receptionist SaaS — Initial Schema
-- All tables in public schema. No Supabase-specific extensions for core logic.
-- postgres.js handles all data queries via DATABASE_URL.
-- Supabase is used for Auth + Realtime only.
-- ============================================================================

-- ─── Updated-at trigger function (shared by all mutable tables) ──────────────
CREATE OR REPLACE FUNCTION trigger_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- BUSINESSES
-- One row per paying client. slug is used in embed URLs: /chat/{slug}
-- ============================================================================
CREATE TABLE businesses (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                        TEXT UNIQUE NOT NULL,
  name                        TEXT NOT NULL,
  niche                       TEXT NOT NULL DEFAULT 'other',
  owner_email                 TEXT NOT NULL,
  owner_name                  TEXT,
  website_url                 TEXT,
  settings                    JSONB NOT NULL DEFAULT '{}',
  onboarding_status           TEXT NOT NULL DEFAULT 'pending'
                                CHECK (onboarding_status IN ('pending','generating','active','failed','paused')),
  ai_model_tier               INT NOT NULL DEFAULT 1,
  monthly_cost_limit_cents    INT NOT NULL DEFAULT 500,
  current_month_cost_cents    INT NOT NULL DEFAULT 0,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at                  TIMESTAMPTZ
);

CREATE INDEX idx_businesses_slug ON businesses (slug)
  WHERE deleted_at IS NULL;
CREATE INDEX idx_businesses_status ON businesses (onboarding_status)
  WHERE deleted_at IS NULL;

CREATE TRIGGER trg_businesses_updated_at
  BEFORE UPDATE ON businesses
  FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

-- ============================================================================
-- MODEL CONFIG
-- Model IDs live in the DB so they can be updated without a redeploy.
-- tier=1 free, tier=2 budget, tier=3 mid, tier=4 premium
-- ============================================================================
CREATE TABLE model_config (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tier                        INT UNIQUE NOT NULL,
  model_id                    TEXT NOT NULL,
  display_name                TEXT,
  cost_per_1m_input_cents     INT NOT NULL DEFAULT 0,
  cost_per_1m_output_cents    INT NOT NULL DEFAULT 0,
  is_free                     BOOL NOT NULL DEFAULT FALSE,
  is_active                   BOOL NOT NULL DEFAULT TRUE,
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_model_config_updated_at
  BEFORE UPDATE ON model_config
  FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

-- ============================================================================
-- KNOWLEDGE STORE
-- Versioned knowledge base text for each business. The active version is
-- stuffed into the chat system prompt on every request.
-- ============================================================================
CREATE TABLE knowledge_store (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id                 UUID NOT NULL REFERENCES businesses (id) ON DELETE CASCADE,
  version                     INT NOT NULL DEFAULT 1,
  is_active                   BOOL NOT NULL DEFAULT TRUE,
  generated_by                TEXT,
  raw_content                 TEXT NOT NULL,
  metadata                    JSONB NOT NULL DEFAULT '{}',
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (business_id, version)
);

CREATE INDEX idx_knowledge_active ON knowledge_store (business_id)
  WHERE is_active = TRUE;

-- ============================================================================
-- FAQ PAIRS
-- AI-generated question/answer pairs. hit_count incremented when matched.
-- ============================================================================
CREATE TABLE faq_pairs (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id                 UUID NOT NULL REFERENCES businesses (id) ON DELETE CASCADE,
  knowledge_store_version     INT NOT NULL DEFAULT 1,
  question                    TEXT NOT NULL,
  answer                      TEXT NOT NULL,
  category                    TEXT,
  hit_count                   INT NOT NULL DEFAULT 0,
  was_useful                  BOOL,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at                  TIMESTAMPTZ
);

CREATE INDEX idx_faq_business ON faq_pairs (business_id)
  WHERE deleted_at IS NULL;

CREATE TRIGGER trg_faq_updated_at
  BEFORE UPDATE ON faq_pairs
  FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

-- ============================================================================
-- BOT PERSONAS
-- AI-generated personality profile. system_prompt is used for every chat call.
-- ============================================================================
CREATE TABLE bot_personas (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id                 UUID NOT NULL REFERENCES businesses (id) ON DELETE CASCADE,
  is_active                   BOOL NOT NULL DEFAULT TRUE,
  name                        TEXT NOT NULL,
  welcome_message             TEXT NOT NULL,
  fallback_message            TEXT NOT NULL,
  system_prompt               TEXT NOT NULL,
  tone                        TEXT,
  version                     INT NOT NULL DEFAULT 1,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (business_id, version)
);

CREATE INDEX idx_personas_active ON bot_personas (business_id)
  WHERE is_active = TRUE;

-- ============================================================================
-- SESSIONS
-- One row per visitor conversation thread. IDs generated client-side.
-- rate_limit_count + rate_window_start implement sliding-window rate limiting
-- without Redis — the FOR UPDATE lock on this row is the mutex.
-- ============================================================================
CREATE TABLE sessions (
  id                          UUID PRIMARY KEY,
  business_id                 UUID NOT NULL REFERENCES businesses (id) ON DELETE CASCADE,
  visitor_fingerprint         TEXT,
  channel                     TEXT NOT NULL DEFAULT 'web',
  started_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_active_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  converted                   BOOL NOT NULL DEFAULT FALSE,
  message_count               INT NOT NULL DEFAULT 0,
  rate_limit_count            INT NOT NULL DEFAULT 0,
  rate_window_start           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sessions_business ON sessions (business_id);
CREATE INDEX idx_sessions_fingerprint ON sessions (visitor_fingerprint);

-- ============================================================================
-- LEADS
-- Captured visitor contact details. Soft deleted, never hard deleted.
-- ============================================================================
CREATE TABLE leads (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id                 UUID NOT NULL REFERENCES businesses (id) ON DELETE CASCADE,
  session_id                  UUID REFERENCES sessions (id) ON DELETE SET NULL,
  name                        TEXT,
  email                       TEXT,
  phone                       TEXT,
  message                     TEXT,
  source                      TEXT NOT NULL DEFAULT 'chatbot',
  status                      TEXT NOT NULL DEFAULT 'new'
                                CHECK (status IN ('new','contacted','booked','closed')),
  booking_url                 TEXT,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at                  TIMESTAMPTZ
);

CREATE INDEX idx_leads_business ON leads (business_id, created_at DESC)
  WHERE deleted_at IS NULL;
CREATE INDEX idx_leads_status ON leads (business_id, status)
  WHERE deleted_at IS NULL;

CREATE TRIGGER trg_leads_updated_at
  BEFORE UPDATE ON leads
  FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

-- ============================================================================
-- MESSAGES
-- Immutable conversation turns. IDs generated client-side for idempotency.
-- ON CONFLICT (id) DO NOTHING means retried requests never duplicate messages.
-- ============================================================================
CREATE TABLE messages (
  id                          UUID PRIMARY KEY,
  session_id                  UUID NOT NULL REFERENCES sessions (id) ON DELETE CASCADE,
  business_id                 UUID NOT NULL REFERENCES businesses (id) ON DELETE CASCADE,
  role                        TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content                     TEXT NOT NULL,
  model_used                  TEXT,
  input_tokens                INT,
  output_tokens               INT,
  cost_cents                  INT NOT NULL DEFAULT 0,
  latency_ms                  INT,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_messages_session ON messages (session_id, created_at);
CREATE INDEX idx_messages_business ON messages (business_id, created_at DESC);

-- ============================================================================
-- COST LOG
-- Aggregate cost per business per month per model.
-- UNIQUE constraint enables safe upsert from every chat completion.
-- ============================================================================
CREATE TABLE cost_log (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id                 UUID NOT NULL REFERENCES businesses (id) ON DELETE CASCADE,
  month                       TEXT NOT NULL,
  model                       TEXT NOT NULL,
  total_input_tokens          BIGINT NOT NULL DEFAULT 0,
  total_output_tokens         BIGINT NOT NULL DEFAULT 0,
  total_cost_cents            INT NOT NULL DEFAULT 0,
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (business_id, month, model)
);

CREATE INDEX idx_cost_log_business ON cost_log (business_id, month);

CREATE TRIGGER trg_cost_log_updated_at
  BEFORE UPDATE ON cost_log
  FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY
-- All tables enabled. Public API routes bypass RLS via service-role key.
-- Admin UI uses the service-role key server-side too.
-- Chat widget public routes don't use supabase-js at all (postgres.js only).
-- ============================================================================
ALTER TABLE businesses    ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_store ENABLE ROW LEVEL SECURITY;
ALTER TABLE faq_pairs     ENABLE ROW LEVEL SECURITY;
ALTER TABLE bot_personas  ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions      ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads         ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages      ENABLE ROW LEVEL SECURITY;
ALTER TABLE cost_log      ENABLE ROW LEVEL SECURITY;
ALTER TABLE model_config  ENABLE ROW LEVEL SECURITY;

-- model_config is readable by anyone (needed for Supabase Realtime checks)
CREATE POLICY "public_read_model_config"
  ON model_config FOR SELECT
  USING (is_active = TRUE);
