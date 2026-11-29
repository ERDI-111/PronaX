-- ============================================================
-- message_replies: Owner replies to contact messages
-- ============================================================
CREATE TABLE IF NOT EXISTS message_replies (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id    UUID NOT NULL,          -- references contact_messages.id
  reply_text    TEXT NOT NULL,
  sender_name   TEXT NOT NULL DEFAULT 'Ekipi PronaX',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_message_replies_message_id ON message_replies(message_id);

-- ============================================================
-- Add 'new_message' type to notifications (already in code)
-- and 'message_reply' type for user-facing reply notifications
-- ============================================================
-- (No schema change needed — notifications table uses TEXT for type)

-- Enable RLS
ALTER TABLE message_replies ENABLE ROW LEVEL SECURITY;

-- Service role can do anything
CREATE POLICY "service_role_all_replies" ON message_replies
  FOR ALL USING (true) WITH CHECK (true);
