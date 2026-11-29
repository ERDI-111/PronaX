-- =============================================================================
-- Migration: Fix properties persistence for Vercel serverless
-- Date: 2026-11-29
-- Purpose: Add missing columns used by PronaX app, relax settlement_id FK,
--          add images/plan_id/owner columns, enable proper Supabase persistence
-- =============================================================================

-- 1. Drop the FK constraints on settlement_id and municipality_id so free-text / display names work
ALTER TABLE public.properties
  DROP CONSTRAINT IF EXISTS properties_settlement_id_fkey,
  DROP CONSTRAINT IF EXISTS properties_municipality_id_fkey;

-- 2. Add missing columns (IF NOT EXISTS is safe to re-run)
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS plan_id         TEXT DEFAULT 'free',
  ADD COLUMN IF NOT EXISTS duration_days   INTEGER DEFAULT 3,
  ADD COLUMN IF NOT EXISTS renewal_count   INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS images          TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS video_file_url  TEXT,
  ADD COLUMN IF NOT EXISTS owner_name      TEXT,
  ADD COLUMN IF NOT EXISTS owner_phone     TEXT,
  ADD COLUMN IF NOT EXISTS owner_email     TEXT,
  ADD COLUMN IF NOT EXISTS owner_type      TEXT DEFAULT 'privat',
  ADD COLUMN IF NOT EXISTS expiration_warning_3d_sent_at   TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS expiration_warning_1d_sent_at   TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS expired_notification_sent_at    TIMESTAMPTZ;

-- 3. Make owner_id TEXT (our app uses string IDs like email or prop-ks-xxx)
--    Only run if column is currently UUID type
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'properties'
      AND column_name  = 'owner_id'
      AND udt_name     = 'uuid'
  ) THEN
    -- Drop FK and change type
    ALTER TABLE public.properties DROP CONSTRAINT IF EXISTS properties_owner_id_fkey;
    ALTER TABLE public.properties ALTER COLUMN owner_id TYPE TEXT USING owner_id::TEXT;
  END IF;
END $$;

-- 4. Make id TEXT (our app uses 'prop-ks-XXXXXX' string IDs)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'properties'
      AND column_name  = 'id'
      AND udt_name     = 'uuid'
  ) THEN
    -- Remove PK, change type, re-add PK
    ALTER TABLE public.properties DROP CONSTRAINT IF EXISTS properties_pkey CASCADE;
    ALTER TABLE public.properties ALTER COLUMN id TYPE TEXT USING id::TEXT;
    ALTER TABLE public.properties ADD PRIMARY KEY (id);
  END IF;
END $$;

-- 5. Update RLS policies to work with TEXT owner_id (use owner_email as fallback)
-- Drop old policies first
DROP POLICY IF EXISTS "Owners can manage their properties" ON public.properties;
DROP POLICY IF EXISTS "Admins can manage all properties" ON public.properties;
DROP POLICY IF EXISTS "Anyone can read published properties" ON public.properties;

-- Re-create policies
CREATE POLICY "Anyone can read published properties"
  ON public.properties FOR SELECT
  USING (status = 'published');

CREATE POLICY "Owners can manage their properties"
  ON public.properties FOR ALL
  USING (
    owner_id = auth.uid()::TEXT
    OR owner_email = auth.email()
  );

CREATE POLICY "Service role bypass"
  ON public.properties FOR ALL
  USING (true)
  WITH CHECK (true);

-- 6. Grant service role full access (needed for server-side writes)
GRANT ALL ON public.properties TO service_role;

-- 7. Indexes for performance
CREATE INDEX IF NOT EXISTS idx_properties_owner_email ON public.properties(owner_email);
CREATE INDEX IF NOT EXISTS idx_properties_plan_id ON public.properties(plan_id);
