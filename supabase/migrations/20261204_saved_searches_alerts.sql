-- ============================================================================
-- saved_search_alerts: Persistent saved search subscriptions for PronaX
-- Uses TEXT for id and user_id so both authenticated users and guest email
-- alerts work seamlessly without UUID foreign-key errors.
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.saved_search_alerts (
  id                TEXT PRIMARY KEY,
  user_id           TEXT NOT NULL,
  email             TEXT NOT NULL,
  name              TEXT NOT NULL,
  filters           JSONB NOT NULL DEFAULT '{}'::jsonb,
  notify_email      BOOLEAN NOT NULL DEFAULT true,
  is_active         BOOLEAN NOT NULL DEFAULT true,
  match_count       INTEGER NOT NULL DEFAULT 0,
  last_notified_at  TIMESTAMPTZ,
  unsubscribe_token TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_saved_search_alerts_user_id ON public.saved_search_alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_search_alerts_email ON public.saved_search_alerts(email);
CREATE INDEX IF NOT EXISTS idx_saved_search_alerts_active ON public.saved_search_alerts(is_active);

ALTER TABLE public.saved_search_alerts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "service_role_all_saved_search_alerts" ON public.saved_search_alerts;
CREATE POLICY "service_role_all_saved_search_alerts" ON public.saved_search_alerts
  FOR ALL USING (true) WITH CHECK (true);
