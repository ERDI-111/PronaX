-- ============================================================
-- user_notifications: Persistent in-app notifications for all users
-- Uses TEXT for user_id so both UUIDs and email addresses work seamlessly
-- ============================================================
CREATE TABLE IF NOT EXISTS public.user_notifications (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL,
  property_id TEXT,
  type        TEXT NOT NULL,
  title       TEXT NOT NULL,
  message     TEXT NOT NULL,
  action_url  TEXT,
  is_read     BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_notifications_user_id ON public.user_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_user_notifications_unread ON public.user_notifications(user_id, is_read);

ALTER TABLE public.user_notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "service_role_all_user_notifications" ON public.user_notifications;
CREATE POLICY "service_role_all_user_notifications" ON public.user_notifications
  FOR ALL USING (true) WITH CHECK (true);
