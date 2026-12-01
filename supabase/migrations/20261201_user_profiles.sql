-- ============================================================
-- user_profiles: Customizable public profiles for normal users & agencies
-- ============================================================
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id            TEXT PRIMARY KEY,
  user_id       TEXT,
  email         TEXT UNIQUE NOT NULL,
  full_name     TEXT NOT NULL,
  avatar_url    TEXT,
  cover_url     TEXT,
  bio           TEXT,
  phone         TEXT,
  whatsapp      TEXT,
  municipality  TEXT,
  address       TEXT,
  account_type  TEXT NOT NULL DEFAULT 'user', -- 'user' | 'agency'
  agency_name   TEXT,
  arbk_license  TEXT,
  website       TEXT,
  is_verified   BOOLEAN NOT NULL DEFAULT false,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON public.user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON public.user_profiles(email);

ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "service_role_all_user_profiles" ON public.user_profiles;
CREATE POLICY "service_role_all_user_profiles" ON public.user_profiles
  FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "public_read_user_profiles" ON public.user_profiles;
CREATE POLICY "public_read_user_profiles" ON public.user_profiles
  FOR SELECT USING (true);
