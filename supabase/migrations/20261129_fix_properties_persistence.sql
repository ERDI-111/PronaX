-- =============================================================================
-- Migration: Fix properties persistence for Vercel serverless
-- Date: 2026-11-29
-- Purpose: Add missing columns used by PronaX app, relax FKs,
--          convert id/owner_id to TEXT, enable proper Supabase persistence
-- =============================================================================

-- 1. Drop dependent policies FIRST (so PostgreSQL allows altering id/owner_id types)
DROP POLICY IF EXISTS "Owners can manage their properties" ON public.properties;
DROP POLICY IF EXISTS "Admins can manage all properties" ON public.properties;
DROP POLICY IF EXISTS "Anyone can read published properties" ON public.properties;
DROP POLICY IF EXISTS "Service role bypass" ON public.properties;
DROP POLICY IF EXISTS "Anyone can view property images" ON public.property_images;
DROP POLICY IF EXISTS "Owners can manage their property images" ON public.property_images;
DROP POLICY IF EXISTS "Users can view renewals for their properties" ON public.listing_renewals;

-- 2. Drop the FK constraints so free-text / display names / string IDs work
ALTER TABLE public.properties
  DROP CONSTRAINT IF EXISTS properties_settlement_id_fkey,
  DROP CONSTRAINT IF EXISTS properties_municipality_id_fkey,
  DROP CONSTRAINT IF EXISTS properties_owner_id_fkey;

-- 3. Add missing columns (IF NOT EXISTS is safe to re-run)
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

-- 4. Make owner_id and id TEXT (our app uses 'prop-ks-XXXXXX' and email/string IDs)
ALTER TABLE public.properties ALTER COLUMN owner_id TYPE TEXT USING owner_id::TEXT;
ALTER TABLE public.properties DROP CONSTRAINT IF EXISTS properties_pkey CASCADE;
ALTER TABLE public.properties ALTER COLUMN id TYPE TEXT USING id::TEXT;
ALTER TABLE public.properties ADD PRIMARY KEY (id);

-- 5. Re-create RLS policies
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

CREATE POLICY "Anyone can view property images"
  ON public.property_images FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.properties p WHERE p.id = property_id::TEXT AND p.status = 'published')
  );

CREATE POLICY "Owners can manage their property images"
  ON public.property_images FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.properties p WHERE p.id = property_id::TEXT AND p.owner_id = auth.uid()::TEXT)
  );

CREATE POLICY "Users can view renewals for their properties"
  ON public.listing_renewals FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.properties p WHERE p.id = property_id::TEXT AND p.owner_id = auth.uid()::TEXT)
  );

-- 6. Grant service role full access
GRANT ALL ON public.properties TO service_role;

-- 7. Indexes for performance
CREATE INDEX IF NOT EXISTS idx_properties_owner_email ON public.properties(owner_email);
CREATE INDEX IF NOT EXISTS idx_properties_plan_id ON public.properties(plan_id);
