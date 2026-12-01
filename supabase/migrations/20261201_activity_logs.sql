-- ============================================================
-- activity_logs: Comprehensive platform audit & activity logs
-- ============================================================
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id           TEXT PRIMARY KEY,
  event_type   TEXT NOT NULL,
  category     TEXT NOT NULL, -- 'auth' | 'property' | 'profile' | 'message' | 'moderation' | 'system'
  actor_email  TEXT,
  actor_name   TEXT,
  actor_role   TEXT DEFAULT 'guest',
  target_id    TEXT,
  target_label TEXT,
  description  TEXT NOT NULL,
  ip_address   TEXT,
  user_agent   TEXT,
  status       TEXT NOT NULL DEFAULT 'success', -- 'success' | 'warning' | 'error'
  metadata     JSONB,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON public.activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_category ON public.activity_logs(category);
CREATE INDEX IF NOT EXISTS idx_activity_logs_actor_email ON public.activity_logs(actor_email);

ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "service_role_all_activity_logs" ON public.activity_logs;
CREATE POLICY "service_role_all_activity_logs" ON public.activity_logs
  FOR ALL USING (true) WITH CHECK (true);
